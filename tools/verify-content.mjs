import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import { PROJECT_ORDER } from '../src/models/schema.ts';
import {
  scanForbiddenPatterns,
  validateEditorialPack,
  validatePublicCvAllowlist,
} from '../src/models/validate.ts';

const videoSha256 = 'D2BA8BA33DBBE62CDDF1B14F94EF42A058E0791D87015A54089E575A32A385D8';
const cueSessions = new Set(['01', '02', '3.1', '3.2', '3.3', '3.4', '04', '05']);
const transcriptSessions = ['01', '02', '3.1–3.4', '04', '05', '06'];
const nonBlank = value => typeof value === 'string' && /[^\s\p{Cf}]/u.test(value);

function readJson(name) {
  try {
    return JSON.parse(readFileSync(new URL(`../docs/${name}`, import.meta.url), 'utf8'));
  } catch (error) {
    const reason = error instanceof SyntaxError ? 'invalid JSON' : error.code ?? error.name;
    throw new Error(`${name}: ${reason}`);
  }
}

function timestamp(value, field) {
  const parts = typeof value === 'string' && /^(\d{2}):([0-5]\d):([0-5]\d)\.(\d{3})$/.exec(value);
  if (!parts) throw new Error(`${field}: expected HH:MM:SS.mmm`);
  const [, hours, minutes, seconds, milliseconds] = parts.map(Number);
  return ((hours * 60 + minutes) * 60 + seconds) * 1000 + milliseconds;
}

function validateVtt(source) {
  if (source?.videoSha256 !== videoSha256) throw new Error('VTT: unexpected V3 SHA-256');
  if (!nonBlank(source.sourceReference)) throw new Error('VTT: missing sourceReference');
  if (!Array.isArray(source.cues) || source.cues.length !== 17) {
    throw new Error('VTT: expected exactly 17 cues');
  }
  let previousEnd = 0;
  for (const [index, cue] of source.cues.entries()) {
    const label = `VTT cue ${index + 1}`;
    if (!cueSessions.has(cue?.session)) throw new Error(`${label}: unknown session`);
    const start = timestamp(cue.start, `${label} start`);
    const end = timestamp(cue.end, `${label} end`);
    if (start < previousEnd || end <= start || end > 90_000) {
      throw new Error(`${label}: timing must increase, avoid overlap and end within 90 seconds`);
    }
    if (!nonBlank(cue.viText) || !nonBlank(cue.enText)) {
      throw new Error(`${label}: missing VI or EN text`);
    }
    previousEnd = end;
  }
  for (const locale of ['en', 'vi']) {
    const transcript = source.transcript?.[locale];
    const label = `VTT transcript ${locale}`;
    if (!Array.isArray(transcript) || transcript.length !== transcriptSessions.length
      || transcript.some((session, index) => session?.session !== transcriptSessions[index])) {
      throw new Error(`${label}: unexpected session order or count`);
    }
    const last = transcript.at(-1);
    if (!Array.isArray(last.paragraphs) || last.paragraphs.length !== 0 || !nonBlank(last.note)) {
      throw new Error(`${label} session 06: expected empty paragraphs and a non-empty note`);
    }
    if (transcript.slice(0, -1).some(({ paragraphs }) =>
      !Array.isArray(paragraphs) || !paragraphs.length || !paragraphs.every(nonBlank))) {
      throw new Error(`${label}: spoken sessions must include non-empty paragraphs`);
    }
  }
}

function verifyEditorialFacts(pack, cv) {
  for (const field of ['name', 'role', 'email', 'linkedinUrl', 'githubUrl', 'githubLabel']) {
    if (pack.person?.[field] !== cv.header[field]) {
      throw new Error(`editorial-pack.json person.${field}: does not match the approved CV`);
    }
  }
  for (const locale of ['en', 'vi']) {
    const copy = pack.locales[locale];
    if (['name', 'role', 'topics'].some(field => copy.hero?.[field] !== pack.person[field])) {
      throw new Error(`editorial-pack.json locales.${locale}.hero: does not match the approved identity`);
    }
    const home = locale === 'vi' ? '/vi/' : '/';
    for (const [index, slug] of PROJECT_ORDER.entries()) {
      const next = PROJECT_ORDER[index + 1];
      const href = next ? `${home}projects/${next}/` : `${home}#projects`;
      if (copy.projectPages?.[slug]?.nextProject?.href !== href) {
        throw new Error(`editorial-pack.json locales.${locale}.projectPages.${slug}: unexpected next project href`);
      }
    }
  }
}

function checkSchema(entries) {
  // Compile the JSON as literal expressions in memory so omissions shared across locales
  // are checked against schema.ts without casting values or creating generated files.
  const options = {
    strict: true,
    noEmit: true,
    skipLibCheck: true,
    types: [],
    target: ts.ScriptTarget.ESNext,
    module: ts.ModuleKind.NodeNext,
  };
  const host = ts.createCompilerHost(options);
  const inputs = new Map(entries.map(([name, type, data]) => {
    const path = fileURLToPath(new URL(`../tools/${name}.mts`, import.meta.url));
    const code = `import type { ${type} } from '../src/models/schema.js';\n`
      + `export const data = ${JSON.stringify(data, null, 2)} as const satisfies ${type};\n`;
    return [path, { name, code }];
  }));
  // Use the compiler's canonical filename form on both Windows and POSIX.
  const canonicalInputs = new Map([...inputs].map(([path, input]) =>
    [host.getCanonicalFileName(path.replaceAll('\\', '/')), input]));
  const originalGetSource = host.getSourceFile.bind(host);
  host.getSourceFile = (path, languageVersion, ...rest) => {
    const input = canonicalInputs.get(host.getCanonicalFileName(path.replaceAll('\\', '/')));
    return input ? ts.createSourceFile(path, input.code, languageVersion)
      : originalGetSource(path, languageVersion, ...rest);
  };
  const program = ts.createProgram([...inputs.keys()], options, host);
  const diagnostics = ts.getPreEmitDiagnostics(program);
  if (diagnostics.length) {
    const messages = diagnostics.map(({ file, start, code }) => {
      const input = file && canonicalInputs.get(host.getCanonicalFileName(file.fileName.replaceAll('\\', '/')));
      const location = input && start !== undefined
        ? `${input.name}:${file.getLineAndCharacterOfPosition(start).line}`
        : 'schema.ts';
      // TypeScript may embed literal input in its diagnostics.
      return `${location}: TS${code}`;
    });
    throw new Error([...new Set(messages)].join('\n'));
  }
}

try {
  const pack = readJson('editorial-pack.json');
  const cv = readJson('cv-public-source.json');
  const vtt = readJson('grit-vtt-source.json');
  validateEditorialPack(pack);
  validatePublicCvAllowlist(cv);
  scanForbiddenPatterns(vtt, 'grit-vtt-source.json');
  validateVtt(vtt);
  checkSchema([
    ['editorial-pack.json', 'EditorialPack', pack],
    ['cv-public-source.json', 'PublicCvData', cv],
    ['grit-vtt-source.json', 'GritVttSource', vtt],
  ]);
  verifyEditorialFacts(pack, cv);
  console.log('Content verification passed (editorial, public CV, V3 captions and transcripts).');
} catch (error) {
  console.error(`Content verification failed: ${error.message}`);
  process.exitCode = 1;
}

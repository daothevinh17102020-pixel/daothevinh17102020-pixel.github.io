import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { lstatSync, readFileSync, readdirSync } from 'node:fs';
import { extname, join, posix } from 'node:path';
import { fileURLToPath } from 'node:url';
import { inflateSync } from 'node:zlib';
import { PROJECT_ORDER, PUBLIC_CV_RULES } from '../src/models/schema.ts';
import { scanForbiddenPatterns } from '../src/models/validate.ts';

const root = fileURLToPath(new URL('../', import.meta.url));
const video = 'media/grit-ai-walkthrough.mp4';
const videoSha256 = 'D2BA8BA33DBBE62CDDF1B14F94EF42A058E0791D87015A54089E575A32A385D8';
const cv = 'cv/Dao-The-Vinh-Business-Analyst-CV.pdf';
const og = 'og/portfolio-og.png';
const fonts = ['normal', 'italic'].flatMap(style =>
  ['latin', 'latin-ext', 'vietnamese'].map(subset => `fonts/open-sans-${style}-${subset}.woff2`));
const assets = new Set([
  ...fonts, 'images/portrait.jpg', 'media/grit-ai-poster.jpg', video,
  'media/grit-ai-vi.vtt', 'media/grit-ai-en.vtt', cv, og,
]);
const pages = ['', 'vi/'].flatMap(prefix => [
  `${prefix}index.html`, `${prefix}404.html`,
  ...PROJECT_ORDER.map(slug => `${prefix}projects/${slug}/index.html`),
]);
const m3Pages = new Set(['index.html', 'vi/index.html',
  ...['', 'vi/'].map(prefix => `${prefix}projects/${PROJECT_ORDER[0]}/index.html`)]);
const textExtensions = new Set(['.html', '.css', '.js', '.mjs', '.svg', '.vtt']);
const generatedAsset = /^_astro\/[\w.-]+\.(?:css|m?js)$/;
const errors = [];

function reject(label, reason) {
  try {
    scanForbiddenPatterns(label);
  } catch {
    label = 'redacted path';
  }
  errors.push(`${label}: ${reason}`);
}

function inspect(label, check) {
  try {
    return check();
  } catch (error) {
    reject(label, error.code ?? error.message);
    return undefined;
  }
}

function verifyWindowsAttributes(entries) {
  if (process.platform !== 'win32') return;
  const paths = entries.map(([, file]) => file);
  const command = `
    $ErrorActionPreference = 'Stop'
    $entries = (ConvertFrom-Json $env:PORTFOLIO_DIST_AUDIT_PATHS).paths
    for ($index = 0; $index -lt $entries.Count; $index++) {
      $attributes = [IO.File]::GetAttributes($entries[$index])
      if ($attributes -band ([IO.FileAttributes]::Hidden -bor [IO.FileAttributes]::ReparsePoint)) {
        $index
      }
    }
  `;
  for (let index = 0; index < paths.length; index += 50) {
    const batch = paths.slice(index, index + 50);
    const result = execFileSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', command], {
      encoding: 'utf8',
      env: { ...process.env, PORTFOLIO_DIST_AUDIT_PATHS: JSON.stringify({ paths: batch }) },
      stdio: ['ignore', 'pipe', 'pipe'],
      windowsHide: true,
    }).trim();
    for (const relativeIndex of result.split(/\s+/).filter(Boolean)) {
      reject(entries[index + Number(relativeIndex)][0], 'hidden entry or reparse point');
    }
  }
}

function inventory(name, allowed, allowGenerated = false) {
  const files = new Map();
  const directories = new Set([...allowed].flatMap(path => {
    const parts = path.split('/');
    return parts.slice(1).map((_, index) => parts.slice(0, index + 1).join('/'));
  }));
  if (allowGenerated) directories.add('_astro');
  const folder = join(root, name);
  const base = inspect(name, () => lstatSync(folder));
  if (!base) return files;
  if (base.isSymbolicLink() || !base.isDirectory()) {
    reject(name, 'expected a real directory');
    return files;
  }
  const entriesToCheck = [[name, folder]];

  function walk(relativePath) {
    const entries = inspect(name, () => readdirSync(join(folder, relativePath), { withFileTypes: true }));
    for (const entry of entries ?? []) {
      const path = posix.join(relativePath, entry.name);
      const label = `${name}/${path}`;
      if (entry.isSymbolicLink() || entry.name.startsWith('.')) {
        reject(label, 'hidden entries and symbolic links are forbidden');
        continue;
      }
      if (entry.isDirectory()) {
        if (directories.has(path)) {
          entriesToCheck.push([label, join(folder, path)]);
          walk(path);
        } else reject(label, 'directory outside the allowlist');
        continue;
      }
      if (!entry.isFile() || (!allowed.has(path) && !(allowGenerated && generatedAsset.test(path)))) {
        reject(label, 'file outside the allowlist');
        continue;
      }
      const file = join(folder, path);
      entriesToCheck.push([label, file]);
      files.set(path, file);
    }
  }
  walk('');
  try {
    verifyWindowsAttributes(entriesToCheck);
  } catch {
    reject(name, 'could not verify Windows file attributes');
  }
  return files;
}

function unicodeCharacter(value) {
  return value <= 0x10ffff ? String.fromCodePoint(value) : '\uFFFD';
}

function decodeEntities(text) {
  const named = { amp: '&', apos: "'", colon: ':', bsol: '\\', period: '.', quot: '"', sol: '/', nbsp: ' ' };
  return text.replace(/&#(?:x([\da-f]+)|(\d+));?|&([a-z]+);/gi, (match, hex, decimal, name) => {
    if (name) return Object.hasOwn(named, name.toLowerCase()) ? named[name.toLowerCase()] : match;
    return unicodeCharacter(hex ? Number.parseInt(hex, 16) : Number(decimal));
  });
}

function decodeEscapes(text) {
  return text
    .replace(/(?:%[\da-f]{2})+/gi, value => {
      try { return decodeURIComponent(value); } catch { return Buffer.from(value.replaceAll('%', ''), 'hex').toString('latin1'); }
    })
    .replace(/\\(?:u\{([\da-f]{1,6})\}|u([\da-f]{4})|x([\da-f]{2}))/gi,
      (_, braced, unicode, byte) => unicodeCharacter(Number.parseInt(braced ?? unicode ?? byte, 16)))
    .replace(/\\\\/g, '\\');
}

function scanText(text, label, isHtml) {
  const decoded = decodeEscapes(decodeEntities(text));
  const cssDecoded = decoded.replace(/\\([\da-f]{1,6})(?:\r\n|[\t\n\r\f ])?/gi,
    (_, code) => unicodeCharacter(Number.parseInt(code, 16)));
  // HTML text can be split across inline markup. Preserve spaces already present in the copy.
  const visibleText = isHtml ? decodeEntities(text.replace(/<[^>]*>/g, '')) : '';
  for (const value of new Set([text, decoded, cssDecoded, visibleText])) {
    if (!value) continue;
    if (/sourceMappingURL\s*=/i.test(value)) throw new Error('forbidden source map reference');
    if (/fonts\.(?:googleapis|gstatic)\.com|material[\s_-]*symbols/i.test(value)) {
      throw new Error('forbidden external or icon font');
    }
    scanForbiddenPatterns(value, label);
  }
}

const approvedUris = new Set([
  `mailto:${PUBLIC_CV_RULES.header.email}`,
  PUBLIC_CV_RULES.header.linkedinUrl,
  PUBLIC_CV_RULES.header.githubUrl,
]);
const pdfString = /\((?:\\[\s\S]|[^\\()])*\)|<(?:[\da-f\s]+)>/gi;

function decodePdfString(token) {
  if (token.startsWith('(')) {
    return token.slice(1, -1)
      .replace(/\\(?:([0-7]{1,3})|\r\n|[\r\n]|(.))/g, (_, octal, character) =>
        octal ? String.fromCharCode(Number.parseInt(octal, 8)) : character ?? '');
  }
  const hex = token.slice(1, -1).replace(/\s/g, '');
  return decodePdfBytes(Buffer.from(hex.length % 2 ? hex + '0' : hex, 'hex'));
}

function decodePdfBytes(bytes) {
  if (bytes[0] === 0xfe && bytes[1] === 0xff) {
    const body = bytes.subarray(2, bytes.length - (bytes.length % 2));
    return Buffer.from(body).swap16().toString('utf16le');
  }
  if (bytes[0] === 0xff && bytes[1] === 0xfe) return bytes.subarray(2).toString('utf16le');
  return bytes.toString('latin1');
}

function inspectPdfText(text) {
  const scan = value => {
    const decoded = decodeEscapes(decodeEntities(value)).replaceAll('\0', '');
    scanForbiddenPatterns(decoded, 'PDF');
    if (/grit|absensi|product[\s_-]*owner/i.test(decoded)) {
      throw new Error('PDF contains content outside the approved CV scope');
    }
  };
  scan(text.replaceAll('\0', ''));
  for (const match of text.matchAll(pdfString)) scan(decodePdfString(match[0]));
  for (const match of text.matchAll(/\[([^\[\]]*)\]\s*TJ\b/g)) {
    scan([...match[1].matchAll(pdfString)].map(([token]) => decodePdfString(token)).join(''));
  }
  const uriKeys = /\/URI\s*(?=[<(]|\d+\s+\d+\s+R\b)/g;
  for (const match of text.matchAll(uriKeys)) {
    const value = text.slice(match.index + match[0].length);
    const token = value.match(pdfString)?.[0];
    if (!token || !value.startsWith(token) || !approvedUris.has(decodePdfString(token))) {
      throw new Error('PDF contains an unapproved or unresolved URI');
    }
  }
}

function verifyPdf(bytes) {
  if (bytes.subarray(0, 5).toString() !== '%PDF-') throw new Error('invalid PDF header');
  const binary = bytes.toString('latin1');
  if (/\/Encrypt\b/.test(binary)) throw new Error('encrypted PDF cannot be checked');
  inspectPdfText(binary);
  for (const match of binary.matchAll(/\bstream(?:\r\n|\n|\r)/g)) {
    const dictionary = binary.slice(binary.lastIndexOf(' obj', match.index), match.index);
    if (!/\/Filter\s*(?:\[\s*)?\/FlateDecode\b/.test(dictionary)) continue;
    const start = match.index + match[0].length;
    const streamEnd = binary.indexOf('endstream', start);
    if (streamEnd === -1) throw new Error('missing PDF stream terminator');
    const length = /\/Length\s+(\d+)\b(?!\s+\d+\s+R\b)/.exec(dictionary);
    const end = length ? start + Number(length[1]) : streamEnd;
    const inflated = inflateSync(bytes.subarray(start, end), { maxOutputLength: 64 * 1024 * 1024 });
    inspectPdfText(decodePdfBytes(inflated));
  }
}

function verifyVtt(text) {
  if (!/^\uFEFF?WEBVTT(?:[ \t][^\r\n]*)?\r?\n/.test(text)) throw new Error('missing WEBVTT header');
  const timing = /^(?:\d{2,}:)?[0-5]\d:[0-5]\d\.\d{3}[ \t]+-->[ \t]+(?:\d{2,}:)?[0-5]\d:[0-5]\d\.\d{3}(?:[ \t].*)?$/;
  const cues = text.split(/\r?\n/).join('\n').split(/\n[ \t]*\n+/).slice(1).filter(block => {
    const lines = block.split('\n');
    if (!block.trim() || /^(?:NOTE(?:\s|$)|STYLE$|REGION$)/.test(lines[0])) return false;
    const timeIndex = lines.findIndex(line => timing.test(line));
    if (timeIndex < 0 || timeIndex > 1 || !lines.slice(timeIndex + 1).some(line => line.trim())) {
      throw new Error('invalid WebVTT cue timing or missing text');
    }
    return true;
  });
  if (cues.length !== 17) throw new Error('expected exactly 17 WebVTT cues');
}

function digest(bytes) {
  return createHash('sha256').update(bytes).digest('hex').toUpperCase();
}

function verifyAsset(path, bytes, hash) {
  if (path === video && hash !== videoSha256) throw new Error('unexpected V3 SHA-256');
  if (path.endsWith('.vtt')) verifyVtt(bytes.toString('utf8'));
  if (path === cv) verifyPdf(bytes);
  if (path === og && (bytes.length < 33
    || bytes.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a'
    || bytes.readUInt32BE(8) !== 13 || bytes.toString('ascii', 12, 16) !== 'IHDR'
    || bytes.readUInt32BE(16) !== 1200 || bytes.readUInt32BE(20) !== 630)) {
    throw new Error('expected a PNG with a 1200×630 IHDR');
  }
}

function findGeneratedReferences(path, source) {
  const origin = 'http://127.0.0.1:4321';
  const isHtml = path.endsWith('.html');
  const patterns = isHtml
    ? [/\b(?:href|src)\s*=\s*["']([^"']+)["']/gi,
      /\b(?:import|from)\s*\(?\s*["']([^"']+)["']/g]
    : [/\b(?:import|from)\s*\(?\s*["']([^"']+)["']/g,
      /(?:url\(\s*|@import\s+)["']?([^"'\s)]+)["']?/gi];
  const references = new Set();
  for (const pattern of patterns) {
    for (const [, target] of source.matchAll(pattern)) {
      if (isHtml && !target.includes('_astro')) continue;
      if (!isHtml && !/^(?:\.{1,2}\/|\/_astro\/)/.test(target)) continue;
      try {
        const url = new URL(decodeEntities(target), `${origin}/${path}`);
        const name = decodeURIComponent(url.pathname.slice(1));
        if (url.origin === origin && generatedAsset.test(name)) references.add(name);
      } catch { /* A malformed URL cannot authorize a generated asset. */ }
    }
  }
  return references;
}

function verify(m3) {
  const source = inventory('public', assets);
  const built = inventory('dist', new Set([...assets, ...pages]), true);
  for (const path of fonts) if (!source.has(path)) reject(`public/${path}`, 'required font missing');
  for (const page of (m3 ? m3Pages : pages)) {
    if (!built.has(page)) reject(`dist/${page}`, 'required page missing');
  }
  const sourceHashes = new Map();
  for (const [path, file] of source) {
    const label = `public/${path}`;
    inspect(label, () => {
      const bytes = readFileSync(file);
      const hash = digest(bytes);
      sourceHashes.set(path, hash);
      verifyAsset(path, bytes, hash);
      if (textExtensions.has(extname(path))) scanText(bytes.toString('utf8'), label, false);
    });
    if (!built.has(path)) reject(`dist/${path}`, 'missing copy of public asset');
  }
  const references = new Map();
  for (const [path, file] of built) {
    const label = `dist/${path}`;
    inspect(label, () => {
      const bytes = readFileSync(file);
      if (assets.has(path) && sourceHashes.get(path) !== digest(bytes)) {
        reject(label, 'does not match a verified public source');
      }
      if (!textExtensions.has(extname(path))) return;
      const text = bytes.toString('utf8');
      scanText(text, label, path.endsWith('.html'));
      references.set(path, findGeneratedReferences(path, text));
    });
  }
  // A stale bundle cannot be authorized by a link from another stale bundle.
  const reachable = new Set();
  const queue = pages.flatMap(page => [...(references.get(page) ?? [])]);
  for (const asset of queue) {
    if (reachable.has(asset)) continue;
    reachable.add(asset);
    if (!built.has(asset)) reject(`dist/${asset}`, 'referenced bundle missing');
    queue.push(...(references.get(asset) ?? []));
  }
  for (const path of built.keys()) {
    if (generatedAsset.test(path) && !reachable.has(path)) reject(`dist/${path}`, 'unreferenced generated bundle');
  }
  if (errors.length) throw new Error(errors.join('\n'));
  console.log(`Distribution verification passed (${m3 ? 'M3' : 'full'}, ${source.size} public files, ${built.size} dist files).`);
}

try {
  const args = process.argv.slice(2);
  if (args.length && (args.length !== 1 || args[0] !== '--m3')) throw new Error('usage: node tools/verify-dist.mjs [--m3]');
  verify(args[0] === '--m3');
} catch (error) {
  console.error(`Distribution verification failed:\n${error.message}`);
  process.exitCode = 1;
}

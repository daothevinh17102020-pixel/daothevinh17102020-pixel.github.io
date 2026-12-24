import { createHash } from 'node:crypto';
import { lstatSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { basename, extname, join, posix } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const outputs = ['docs/INDEX.md', 'docs/code-tree-index.md', 'docs/tree-viewer.html',
  'docs/kg/graph.json', 'docs/kg/kg-viewer.html'];
const outputNames = new Set(outputs.map(path => path.toLowerCase()));
const configs = new Set(['package.json', 'tsconfig.json', 'astro.config.mjs', 'playwright.config.ts', '.gitignore']);
const cvAsset = 'public/cv/Dao-The-Vinh-Business-Analyst-CV.pdf';
const codeExtensions = new Set(['.astro', '.css', '.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs', '.mts', '.cts']);
const idPattern = /^(?:R0[1-7]|C(?:0[1-9]|1[0-6])|G0[1-4]|D(?:0[1-9]|10)|QU(?:0[1-9]|10)|Q[0-9])$/;
const groups = [
  ['PLAN.md', 'decision', 'R', 7, 2], ['docs/content.md', 'fact', 'C', 16, 2],
  ['docs/content.md', 'fact', 'G', 4, 2], ['design.md', 'design', 'D', 10, 2],
  ['docs/qa.md', 'qa', 'QU', 10, 2], ['docs/qa.md', 'qa', 'Q', 10, 1, 0],
];
const expected = new Map(groups.flatMap(([path, type, prefix, count, width, first = 1]) =>
  Array.from({ length: count }, (_, i) => [prefix + String(i + first).padStart(width, '0'), { path, type }])));
const approvedScreenshots = new Map([
  ['docs/screenshots/m5_vi-grit_matrix_320x700.png', 'a3e3763dd2592f9ec6706370e39234e5f525618bf9a10c5284bb69d9c8ebf3d8'],
  ['docs/screenshots/m5_vi-badge02_320x700.png', '1e4d626f9bf8168958d8871a2e66aea7682923068a95d0702ae1fedad1d8a97b'],
]);
// Raw preview is approved against normalized bytes. Edits keep their line map
// and fall back to structural preview until the new text is reviewed.
const previewDigests = new Map([
  ['src/components/home/EducationSection.astro', 'f2c1a5593862da4afa3d22d08a0b0f4f5085169cb6e194344a1b0042e03d9ed2'],
  ['src/components/home/ExperienceSection.astro', 'd2da935976b42ee06e6fa1c75c58450780b62d6461fd7faa5dc0cd7ae3ff34d9'],
  ['src/components/home/HeroSection.astro', '2ed4b0c2c222b511d180463011db8e0f738ad4fc35e3accbdf9a0d91e39ce7ae'],
  ['src/components/home/ProjectsSection.astro', '39d648b5e3451214619b6660d52486dfaea125f9d94e75858e81e52e75038e88'],
  ['src/components/home/SkillsSection.astro', '8f09613eacfc1a439a62aff79aa08a923ff2a06e4646fede3fbb00fd61b17b4e'],
  ['src/components/home/WorkRows.astro', '7be32126af1f9375ed1fbba72ebd19d276c54201f215ea4bb9fccda84b872c95'],
  ['.gitignore', '286b8eb90bf88cbf2254b39dd0d59003fdcd352cf7109c72666bfb21a40cc6e9'],
  ['AGENTS.md', 'df3a03798f60ad3c1e9c8e958f75e020edafca9ee3a15cc98161bbadbd8da416'],
  ['PLAN.md', '9b91be073abd6b421e4df14c8e11c4dae7f51e726a9611368548812e3aee6e2e'],
  ['astro.config.mjs', 'a1634974fc4a87640dccb990de2af659c028efb7a78000e57d40e77f8850b49f'],
  ['design.md', '173462bacddd4248b0573bc1c7940337f049012ae889904572a31b07b2cbf621'],
  ['docs/architecture-spec.md', '2d3da20a8ad090d6a205316a6e0c2c47582f7c6bfe2c81b4811b7cab361fc1a4'],
  ['docs/content.md', 'bc99d9aaaad6e84d923bb53feec5ad2d129a3b58462e647d52f86d9267bb7e06'],
  ['docs/docs-architecture.md', 'eb8914b07bbcfdd8bf68cd753396276b385eb61570aa79af9998fd4505e1b8af'],
  ['docs/m0-inventory.md', '0bd95d05fd3046a6a11a4872e8661ca756388d53cb9db243e536c388e54dab1e'],
  ['docs/qa.md', 'a5d5e6381027c283d2fa990b91cf50dcbf3d25f7bfa940672ec81e546c5ea716'],
  ['playwright.config.ts', '7c93dbb440a08a97c15fae3191c118b4e8c5717f47e1c28aeb76fb3b057750ac'],
  ['src/components/contact/SiteFooter.astro', 'e7b7d88b5c28113fcdeeffe11dc972ce55f2e67f49e62baad9629fc643b75bcf'],
  ['src/components/contact/public-cv.ts', 'ef5ec2f6fee484620b907401a01cccca0d49512d24882a3acf5f91b3deddbf89'],
  ['src/components/evidence/BankCustomerDiagram.astro', 'cb386a24fdcedcb1c5490992dbfcfdc71a18f7ff018e1521646c6401ebd025f5'],
  ['src/components/evidence/BankFieldDiagram.astro', 'd7385575ba31e511fb64d0ba13bc5d38e5fe8da4d5b74c7d6cb76ba35da240e9'],
  ['src/components/navigation/SiteHeader.astro', '864ae1721eeba441f5f78100f5ad4fd05930eebe773217960b6ea811d374c9cc'],
  ['src/components/project/CaseStudyBody.astro', '87341ef4690c89783d5ef946af19b56caddeab50f41198898756220fd37517b3'],
  ['src/components/project/CaseStudyFooter.astro', 'd70d4bf6d54eba7934698d56445335149a5152d1a727727ff947446e0b2377de'],
  ['src/components/project/CaseStudyHeader.astro', '839d38a378e2bb78c2321bb71b4836ba0ee46689dbb2edc871c55b551c44d85e'],
  ['src/components/project/CaseStudyToc.astro', '2072ae3a4e2cb3465c91df69467a13a6f6159420a007942badc8beb9ff657c49'],
  ['src/components/project/GritDecisionMatrix.astro', 'bf8bb9788c51ebef34a68089d1730affb74bdc0e154cd6949e28eafade702ef5'],
  ['src/components/project/GritVideoPlayer.astro', 'd1eafd4e9fcf49452aeff9584f0fe4784f6770ccb347c2af80fb59773f56235a'],
  ['src/content/en.ts', 'b8cd444762fd6d604856b5a141acb8d6c08ff2887946b6c903e57fb3ddb12f4d'],
  ['src/content/facts.ts', 'ac7a2ea3c2c61e82bd3190b2376c86d8c8608163a594397e27505fdd60912b2e'],
  ['src/content/transcript.ts', 'f4aab2ac27c877e57e3bc098146ecfb1ae84639281eb121811ba5716756bbefc'],
  ['src/content/vi.ts', '92e3db6731facfa5fa128b68c0dbbcdfa58f147f038c05650136b3344b65f2b5'],
  ['src/i18n/routes.ts', '57ac510335450fafde8d58b52af754db067940917e73c2b74d4f672689767146'],
  ['src/layouts/BaseLayout.astro', 'b449e50b1f928a623d136b732700301b366a5200383396534abda35b4287ea0d'],
  ['src/layouts/ProjectLayout.astro', '93c7098fa9a2d51efce3f83a2d7135a77e90265d82bd40e51775fa4df4ed47f0'],
  ['src/models/schema.ts', '2b61e3f9f44a45942cd61a3855cedc69a70e47e26dad7981bb11d51a6bfae1a9'],
  ['src/models/validate.ts', 'bb8c07d01d602bc9f4d71e5099e5a31eca194dc383de47eeab76e733e2e21db7'],
  ['src/pages/404.astro', '36e14f3cd272842639c11cc50107f3196907c0a9b7190d26c75921062533e200'],
  ['src/pages/index.astro', '39aaef74a099d8d547a17d7f17b0e4e222f69a01e994d0695372276600348f41'],
  ['src/pages/projects/grit-ai.astro', 'b1722cbada40d76a57827c781e89fa0ef388f1af88c8146f1360a77a89cefdd5'],
  ['src/pages/projects/mobile-customer-app.astro', '2e0e66b05f2a2fc92a7bd2e5765cfaaa3e8057272f236e1bf891347d92949c4b'],
  ['src/pages/projects/mobile-field-system.astro', 'e6e447b151a683e611bd908ed3985f4f97c0742a219d84b672fc23f723752f7d'],
  ['src/pages/vi/404.astro', '3a76afcabb80e987c0bc9ddf489f36d4c443b747bb95670e2f609caf845c88dc'],
  ['src/pages/vi/index.astro', 'e23ed0d0693b074c910a7ad2b89823d28cc830d220be3cb76248dd5153ef17b9'],
  ['src/pages/vi/projects/grit-ai.astro', '124e48bd80c4c1e14142c13b8afdbee2ed5d86485cedecb5ab49b2bf63cd069d'],
  ['src/pages/vi/projects/mobile-customer-app.astro', '4dbaf7c4668525d33c745065ac73cf89813a58d30d88fdb609e5c2003f09a766'],
  ['src/pages/vi/projects/mobile-field-system.astro', 'bc68db860fca4ed4cb270b778a75f96d5b02ddeb40741e59e98cf21a05e6486a'],
  ['src/styles/base.css', '031ed90b9860a73be362434cc27bbf90fa558a434ab1f803a74ef1336e4c946e'],
  ['src/styles/fonts.css', 'c9000a1b8e3369589c1aecb657cc193d5e9bd7245fe34d1d883c3f2b2a952589'],
  ['src/styles/layout.css', '871bb591a3529256cb4373f6156018500d1fa6a0c263fccf442c80d611607113'],
  ['src/styles/motion.css', '7fe3f28381c81cdb590ea2a642c2514ced2d11f8fc104b464a3cbd1ecfd5ce34'],
  ['src/styles/tokens.css', '37fd3019a37194aa537c41cabb2565a7cd2a1bb3c60dfb0367581d0350166848'],
  ['tests/portfolio.spec.ts', '138d65c7f38a74d7d31191bfcf3b171b0bb9585f0c4447c8115045786fcbd1a5'],
  ['tools/check-design.mjs', '5292111fdd96dfe4b7a166c7691d8b6d867db4e33d51bb1a36884e731bd844de'],
  ['tools/generate-cv.mjs', '72a715e4ae9fa8cbd994ed0ca7838501b78e8f315bef6e37cc5434a80467ede9'],
  ['tools/generate-og.mjs', '7bf674829e860d1887d70fd325847afe5e9fd835eb7f26112f0dd3172f3978be'],
  ['tools/preview.mjs', '9bfa4b7ba8621a1fdac17c42129915480589660d25910feb00b9516224bc7326'],
  ['tools/serve-dist.mjs', '56e0153f26fded984f672f44bed6baa65b600836ee755b4f2cb4ee3844ee3b58'],
  ['tools/verify-content.mjs', 'e834700a9ef73ba228391d720271617b5b2124698dbef82cbdc29f42679b1bd4'],
  ['tools/verify-dist.mjs', 'c5944a1e329b33d25775cb2ae54c45158ca2d7ef38f6452e0345e3e17b264bb9'],
]);
const jsonKeys = new Set(('name version private type scripts dependencies devDependencies extends include exclude compilerOptions ' +
  'strictNullChecks paths person experience projects skills education activities certifications locales en vi meta hero nav brand ' +
  'langSwitch projectsSection projectPages experienceSection skillsSection educationSection contactSection footer ' +
  'mobile-customer-app mobile-field-system grit-ai session sessions cues speaker start end source sourceVersion schemaVersion ' +
  'profile highlights sections items label title description route viewport checks results ' +
  'dev build build:raw preview typecheck check:content check:dist check:design generate:cv generate:og test:e2e verify:all docs:index docs:check').split(' '));
const fold = value => value.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replaceAll('đ', 'd');
const order = (a, b) => a < b ? -1 : a > b ? 1 : 0;
const hash = value => createHash('sha256').update(value).digest('hex');
const normalized = value => new TextDecoder('utf-8', { fatal: true }).decode(value).replace(/\r\n?/g, '\n');
const safePath = /^(?!\/)(?!.*(?:^|\/)\.\.?(?:\/|$))(?!.*[. ](?:\/|$))[^\\:\p{Cc}\p{Cf}]+$/u;
const escapeHtml = value => value.replace(/[&<>"']/g, character =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
const packed = value => JSON.stringify(value).replaceAll('<', '\\u003c');
const hashFor = (path, start, end) => '#' + new URLSearchParams(start ? { p: path, s: start, e: end } : { p: path });
const hrefPath = path => path.split('/').map(encodeURIComponent).join('/');
const hiddenLine = '[Dòng đã ẩn]';
const markdownHeading = /^\s{0,3}(#{1,6})\s+(.+?)\s*#*\s*$/;
const cssFonts = 'src/styles/fonts.css';

class BuildError extends Error {
  constructor(message, status = 1) {
    super(message);
    this.status = status;
  }
}

function stat(path) {
  try {
    return lstatSync(path);
  } catch (error) {
    if (error.code === 'ENOENT') return null;
    throw error;
  }
}

function checkedPath(path) {
  if (!safePath.test(path)) throw new BuildError('Đường dẫn ngoài danh mục an toàn.', 2);
  let absolute = root;
  for (const segment of path.split('/')) {
    absolute = join(absolute, segment);
    if (stat(absolute)?.isSymbolicLink()) throw new BuildError('Phát hiện symlink hoặc junction trong phạm vi.', 2);
  }
  return absolute;
}

function sensitive(value) {
  const text = fold(value);
  return text.includes(fold(basename(cvAsset))) || /(?:[a-z]:[\\/]|file[:]\/\/|\\\\|https?:\/\/|mailto:|www\.|[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,})/i.test(text)
    || /(?:^|[\s"'=(])\/(?:users|home|mnt\/[a-z])\//i.test(text)
    || /(?:\+?\d[ .()-]*){9,}/.test(text)
    || /\b(?:dob|date[ _-]?of[ _-]?birth|ngay[ _-]?sinh|dia[ _-]?chi|address|phone|telephone|sdt|so dien thoai|cccd|passport|password|passwd|private[ _-]?key|api[ _-]?key|client[ _-]?secret|access[ _-]?token|bearer|cv[ _-]?(?:goc|original)|original[ _-]?cv)\b/i.test(text)
    || /\b(?:dob|dateOfBirth|phoneNumber|homeAddress|clientSecret|password|privateKey|accessToken|apiKey)\b/i.test(value)
    || /(?:^|[\s"'(])(?:\.\.[\\/]){2,}|\b(?:gh[pousr]_|sk-[a-z0-9]|AKIA[0-9A-Z])|(?:^|\W)\d{1,2}[/.-]\d{1,2}[/.-](?:19|20)\d{2}(?:$|\W)/i.test(text);
}

function inventory() {
  const files = new Map();
  const unknown = [];
  const approvedAsset = /^public\/(?:fonts\/open-sans-(?:normal|italic)-(?:latin(?:-ext)?|vietnamese)\.woff2|images\/portrait\.jpg|media\/grit-ai-(?:poster\.jpg|walkthrough\.mp4|(?:en|vi)\.vtt)|og\/portfolio-og\.png|cv\/Dao-The-Vinh-Business-Analyst-CV\.pdf)$/;
  const ignored = /^(?:node_modules|dist|test-results|playwright-report|coverage|cache|tmp|temp|archive|exports)$/i;
  function scan(dir = '') {
    const entries = readdirSync(dir ? checkedPath(dir) : root, { withFileTypes: true });
    for (const entry of entries.sort((a, b) => order(a.name, b.name))) {
      const path = posix.join(dir, entry.name);
      if (outputNames.has(path.toLowerCase()) || (entry.name.startsWith('.') && !configs.has(path)) || ignored.test(entry.name)
        || /(?:lock\.(?:json|yaml)|\.(?:log|bak|old|tmp|swp|env)|~)$/.test(entry.name)) continue;
      if (!dir && !/^(?:docs|src|tools|tests|public)$/.test(path) && !configs.has(path) && !/\.md$/i.test(path)) continue;
      if (dir === 'public' && !/^(?:fonts|images|media|cv|og)$/.test(entry.name)) continue;
      const absolute = checkedPath(path);
      const info = stat(absolute);
      if (info?.isDirectory()) {
        scan(path);
        continue;
      }
      if (!info?.isFile()) throw new BuildError('Tệp nguồn thay đổi hoặc có kiểu không hỗ trợ.', 2);
      const ext = extname(path).toLowerCase();
      const screenshot = /^docs\/screenshots\/.+\.(?:png|jpe?g|webp|avif)$/i.test(path);
      const include = configs.has(path) || ext === '.md' || (path.startsWith('docs/') && ext === '.json')
        || (/^(?:src|tools|tests)\//.test(path) && codeExtensions.has(ext)) || approvedAsset.test(path) || screenshot;
      const alias = sensitive(path) || /[^a-z0-9_./-]/i.test(path);
      const key = alias ? 'bi-danh/' + hash(path).slice(0, 16) + ext.replace(/[^.a-z]/g, '') : path;
      if (!include) {
        unknown.push(key);
        continue;
      }
      const binary = screenshot || approvedAsset.test(path);
      const bytes = readFileSync(absolute);
      const source = binary ? null : normalized(bytes);
      const lines = source === null || source === '' ? [] : source.replace(/\n$/, '').split('\n');
      const offsets = [];
      let offset = 0;
      for (const line of lines) {
        offsets.push(offset);
        offset += line.length + 1;
      }
      const type = binary ? 'asset' : path.startsWith('docs/') && /(?:editorial-pack|cv-public-source|grit-vtt-source)\.json$/.test(path) ? 'content'
        : path.startsWith('tests/') ? 'test' : path.startsWith('src/pages/') ? 'page'
        : path.startsWith('src/styles/') || ext === '.css' ? 'style'
        : /^src\/(?:layouts|components)\//.test(path) ? 'component'
        : /^src\/(?:models|i18n)\//.test(path) ? 'model' : path.startsWith('src/content/') ? 'content'
        : configs.has(path) || path.startsWith('tools/') ? 'tool' : 'doc';
      const sha256 = hash(source ?? bytes);
      const sourceReviewed = !alias && previewDigests.get(path) === sha256;
      files.set(path, { path, key, alias, ext, type, source, lines, offsets, sha256, sourceReviewed,
        symbols: [], imports: [], uses: [], renders: [], verifies: [], evidenceSpans: [] });
    }
  }
  scan();
  return { files, unknown: unknown.sort(order) };
}

function lineOf(file, offset) {
  let low = 0;
  let high = file.offsets.length;
  while (low < high) {
    const mid = (low + high) >>> 1;
    if (file.offsets[mid] <= offset) low = mid + 1;
    else high = mid;
  }
  return Math.max(1, low);
}

function addSymbol(file, kind, label, start, end = start) {
  if (!label || start < 1 || end < start || end > file.lines.length) {
    throw new BuildError('Dải dòng không hợp lệ tại ' + file.key + ':' + start);
  }
  const safeLabel = sensitive(label) || file.alias ? '[Nhãn đã ẩn]' : label;
  const symbol = { kind, label: safeLabel, start, end };
  file.symbols.push(symbol);
  return symbol;
}

function recordCode(file, tokens) {
  for (const token of tokens) {
    if (token.kind !== 'markup') file.evidenceSpans.push([token.start, token.end]);
  }
}

function evidenceSource(file) {
  let previous = 0;
  const parts = [];
  for (const [start, end] of file.evidenceSpans.sort(([a], [b]) => a - b)) {
    if (end <= previous) continue;
    if (start > previous) parts.push(file.source.slice(previous, start).replace(/[^\n]/g, ' '));
    parts.push(file.source.slice(Math.max(start, previous), end));
    previous = end;
  }
  return parts.join('');
}

function scanMarkdown(file, ids, violations) {
  const headings = [];
  const anchors = new Map();
  file.anchors = anchors;
  file.mdLinks = [];
  file.markdownLines = [];
  file.markupLines = new Set();
  let fence = null;
  let section = '';
  for (const [index, line] of file.lines.entries()) {
    const number = index + 1;
    const marker = /^\s{0,3}(\x60{3,}|~{3,})(.*)$/.exec(line);
    if (fence) {
      if (marker && marker[1][0] === fence[0] && marker[1].length >= fence.length && !marker[2].trim()) fence = null;
      continue;
    }
    if (marker) {
      fence = marker[1];
      continue;
    }
    file.markdownLines.push({ line, number });
    const heading = markdownHeading.exec(line);
    if (heading) {
      const level = heading[1].length;
      while (headings.length && headings.at(-1).level >= level) headings.pop().symbol.end = number - 1;
      const headingId = /^(?:C[0-6]|QD|QU|D(?:0[1-9]|10))(?=\s)/.exec(heading[2])?.[0];
      const title = file.sourceReviewed ? heading[2] : headingId ?? 'Tiêu đề dòng ' + number;
      const symbol = addSymbol(file, 'heading', title, number, file.lines.length);
      headings.push({ level, symbol });
      if (level === 2) section = heading[2];
      const anchor = heading[2].toLowerCase().replace(/[^\p{L}\p{N}_ -]/gu, '').replaceAll(' ', '-');
      anchors.set(anchor, symbol);
      if (headingId) anchors.set(headingId, symbol);
    }
    const cell = /^\s*\|\s*((?:R|C|G|QU|Q)\d+)\s*\|/.exec(line)?.[1];
    let id;
    if (file.path === 'PLAN.md' && /^1\s/.test(section)) id = cell;
    if (file.path === 'docs/content.md') {
      if (/^C1\s/.test(section) && cell?.startsWith('C')) id = cell;
      if (/^C4\s/.test(section)) id = cell?.startsWith('G') ? cell : /^\*\*(G01)\s/.exec(line)?.[1];
    }
    if (file.path === 'design.md' && heading?.[1] === '##') id = /^(D\d+)\b/.exec(heading[2])?.[1];
    if (file.path === 'docs/qa.md' && /^(?:QU\s|Q0–Q9\s)/.test(section)) id = cell;
    if (id && expected.get(id)?.path === file.path) {
      const symbol = heading ? headings.at(-1).symbol : addSymbol(file, 'requirement', id, number);
      if (ids.has(id)) violations.push('Mã trùng ' + id + ' tại ' + file.key + ':' + number);
      else ids.set(id, { ...expected.get(id), symbol });
    }
    if (/^\s*<(?:!--|\/?[a-z])/i.test(line)) file.markupLines.add(number);
    for (const match of line.matchAll(/(?<!!)\[([^\]\n]+)\]\(([^)\n]+)\)/g)) {
      file.mdLinks.push({ label: match[1], target: match[2], line: number });
    }
  }
}

const opening = new Map([['(', ')'], ['{', '}'], ['[', ']']]);
const closing = new Set(opening.values());
const identifier = /^[$_\p{ID_Start}][$_\p{ID_Continue}]*/u;
const operator = /^(?:\?\.|=>|===|!==|\.\.\.|\?\?|&&|\|\||\+\+|--|==|!=|<=|>=|\*\*|[+\-*/%]=)/;
const regexPrefix = new Set(['(', '[', '{', '}', '=', ':', ',', ';', '=>', '!', '~', '&&', '||', '??', '?',
  'return', 'throw', 'case', 'yield', 'void', 'typeof', 'delete', 'await', 'in', 'of', 'instanceof']);
const controlParens = new Set(['if', 'while', 'for', 'with', 'switch', 'catch']);

// A token carries source offsets. Literal contents never participate in delimiter matching.
function lex(source, start, limit, mode, fail, stopAfterGroup = false, markup = null) {
  const tokens = [];
  const stack = [];
  let i = start;
  function quoted(quote) {
    const begin = i++;
    let tail = i;
    const parts = [];
    while (i < limit) {
      const c = source[i++];
      if (c === '\\') i++;
      else if (c === quote) {
        if (quote === '\x60') return [...parts, source.slice(tail, i - 1)].join('…');
        return undefined;
      }
      else if (quote === '\x60' && c === '$' && source[i] === '{') {
        parts.push(source.slice(tail, i - 1));
        const interpolation = lex(source, i, limit, 'js', fail, true, markup);
        i = interpolation.at(-1).end;
        tail = i;
      }
      else if (quote !== '\x60' && c === '\n') break;
    }
    fail(begin);
  }

  while (i < limit) {
    const c = source[i];
    if (/\s/.test(c)) {
      i++;
      continue;
    }
    if (source.startsWith('/*', i) || (mode === 'js' && i === 0 && source.startsWith('#!', i))
      || (mode === 'js' && source.startsWith('//', i))) {
      const block = source.startsWith('/*', i);
      const end = source.indexOf(block ? '*/' : '\n', i + 2);
      if (block && (end < 0 || end >= limit)) fail(i);
      i = end < 0 ? limit : end + (block ? 2 : 0);
      continue;
    }
    const start = i;
    const previous = tokens.at(-1);
    const mayRegex = !previous || regexPrefix.has(previous.value) || previous.control;
    let kind = 'punctuation';
    let templateText;
    const markupEnd = c === '<' && mayRegex && markup ? markup(i) : null;
    if (markupEnd) {
      i = markupEnd;
      kind = 'markup';
    } else if (c === '"' || c === "'" || (c === '\x60' && mode === 'js')) {
      templateText = quoted(c);
      kind = c === '\x60' ? 'template' : 'string';
    } else if (mode === 'js' && c === '/' && mayRegex && source[i + 1] !== '=') {
      let regexEnd = i + 1;
      let inClass = false;
      while (regexEnd < limit && source[regexEnd] !== '\n') {
        const current = source[regexEnd++];
        if (current === '\\') regexEnd++;
        else if (current === '[') inClass = true;
        else if (current === ']') inClass = false;
        else if (current === '/' && !inClass) {
          while (/[a-z]/i.test(source[regexEnd] ?? '')) regexEnd++;
          i = regexEnd;
          kind = 'regex';
          break;
        }
      }
      if (i === start) i++;
    } else {
      const subject = source.slice(i, limit);
      const word = identifier.exec(subject)?.[0];
      const number = /^(?:\d[\w]*|\.\d+)(?:\.\d+)?/.exec(subject)?.[0];
      i += (word ?? number ?? (mode === 'js' ? operator.exec(subject)?.[0] : undefined) ?? c).length;
      if (word) kind = 'word';
      else if (number) kind = 'number';
    }
    const value = source.slice(start, i);
    const token = { value, kind, start, end: i, depth: stack.length, templateText };
    if (kind === 'punctuation' && opening.has(value)) {
      stack.push(tokens.length);
      token.control = value === '(' && controlParens.has(previous?.value);
    } else if (kind === 'punctuation' && closing.has(value)) {
      const open = stack.pop();
      if (open === undefined || opening.get(tokens[open].value) !== value) fail(start);
      tokens[open].pair = tokens.length;
      token.pair = open;
      token.control = tokens[open].control;
      token.depth--;
    }
    tokens.push(token);
    if (stopAfterGroup && !stack.length) return tokens;
  }
  if (stack.length) fail(tokens[stack.at(-1)].start);
  return tokens;
}

function literal(token) {
  return token && (token.kind === 'string' || token.kind === 'template') ? token.value.slice(1, -1) : null;
}

const continued = new Set(['=', '.', '?.', ',', ':', '?', '=>', '+', '-', '*', '/', '%', '|', '&', '&&', '||', '??',
  '<', '>', 'as', 'satisfies', 'extends', 'from', 'with', 'implements', 'return']);
const nextLineContinuation = new Set(['.', '?.', ',', '?', ':', '+', '-', '*', '/', '|', '&', '&&', '||', '??', 'as', 'satisfies',
  'extends', 'from', 'with', 'implements', '(', '[', '=', '>']);

function statementEnd(file, tokens, index, declaration, fail) {
  const depth = tokens[index].depth;
  let body = false;
  let parameters = false;
  const requiresBody = ['interface', 'function', 'class', 'enum'].includes(declaration);
  for (let i = index + 1; i < tokens.length; i++) {
    const t = tokens[i];
    const previous = tokens[i - 1];
    if (t.depth < depth || (t.depth === depth && closing.has(t.value))) {
      if (requiresBody && !body) fail(tokens[index].start);
      return i - 1;
    }
    if (t.depth !== depth) continue;
    if (t.value === ';') return i;
    if (!requiresBody && lineOf(file, previous.end - 1) < lineOf(file, t.start) && !continued.has(previous.value)
      && !nextLineContinuation.has(t.value) && !opening.has(previous.value)) return i - 1;
    if (t.value === '(') parameters = true;
    if (t.value === '{' && requiresBody && (declaration !== 'function' || parameters)) {
      const after = tokens[t.pair + 1]?.value;
      if (['{', '|', '&', '[', '>', '>=', ',', '?'].includes(after)) {
        i = t.pair;
        continue;
      }
      body = true;
      return t.pair;
    }
    if (t.pair > i) i = t.pair;
  }
  if (requiresBody && !body) fail(tokens[index].start);
  return tokens.length - 1;
}

function scanJs(file, start, end, fail, tokens = lex(file.source, start, end, 'js', fail)) {
  recordCode(file, tokens);
  const at = offset => lineOf(file, offset);
  const declarations = new Set(['const', 'let', 'var', 'type', 'interface', 'class', 'enum', 'function']);
  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    const previous = tokens[i - 1];
    const next = tokens[i + 1];
    const begin = at(token.start);
    if (token.value === 'import' || token.value === 'export') {
      if (next?.value === '(' && token.value === 'import') {
        const spec = literal(tokens[i + 2]);
        if (spec && !spec.includes('\x24{')) file.imports.push({ spec, start: begin, end: begin });
      } else if (token.value === 'import' && next?.value !== '.' || token.value === 'export' && ['{', '*'].includes(next?.value)) {
        const last = statementEnd(file, tokens, i, 'import', fail);
        const statement = tokens.slice(i, last + 1);
        const from = statement.findIndex(t => t.value === 'from');
        const spec = literal(from >= 0 ? statement[from + 1] : statement[1]);
        if (spec) {
          const name = next?.kind === 'word' && !['type', 'from'].includes(next.value) ? next.value : null;
          const label = name ?? (file.sourceReviewed && !sensitive(spec) ? spec : '[đã ẩn]');
          const symbol = addSymbol(file, 'import', 'import ' + label, begin, at(tokens[last].end - 1));
          const bindings = new Set();
          if (token.value === 'import' && next?.value !== 'type') {
            if (name) bindings.add(name);
            const clause = statement.slice(1, from);
            for (let index = 0; index < clause.length; index++) {
              const item = clause[index];
              const before = clause[index - 1]?.value;
              const after = clause[index + 1]?.value;
              if (before === 'as' || (item.depth > token.depth && item.kind === 'word'
                && ['{', ','].includes(before) && !['as', 'type'].includes(item.value) && after !== 'as')) bindings.add(item.value);
            }
          }
          file.imports.push({ spec, bindings: [...bindings], start: begin, end: symbol.end });
        }
      }
    }
    if (declarations.has(token.value) && previous?.value !== '.' && previous?.value !== 'as'
      && (next?.kind === 'word' || (['const', 'let', 'var'].includes(token.value) && ['{', '['].includes(next?.value)))) {
      if (token.value === 'type' && (['import', 'export', '{', ','].includes(previous?.value)
        && (previous?.value !== 'export' || tokens[i + 2]?.value === 'from'))) continue;
      if (token.value === 'function' && next.value === 'function') continue;
      const last = statementEnd(file, tokens, i, token.value, fail);
      const prefix = ['export', 'default', 'async', 'declare'];
      let first = i;
      while (prefix.includes(tokens[first - 1]?.value)) first--;
      const kind = token.value === 'function' && file.path.startsWith('src/models/') ? 'validator' : token.value;
      const name = next.kind === 'word' ? next.value : (next.value === '{' ? '{…}' : '[…]');
      addSymbol(file, kind, name, at(tokens[first].start), at(tokens[last].end - 1));
    }
    if (file.type === 'test' && token.value === 'test' && previous?.value !== '.' && next?.value === '(') {
      const name = literal(tokens[i + 2]);
      if (!name || /^(?:each|describe)$/.test(name)) continue;
      const start = begin;
      const end = at(tokens[next.pair].end - 1);
      const title = (tokens[i + 2].templateText ?? name).trim();
      const ids = [];
      for (const pattern of title.matchAll(/\b(QU|Q)(\d{1,2})\b((?:\/\d{1,2}\b)*)/g)) {
        for (const suffix of [pattern[2], ...pattern[3].split('/').filter(Boolean)]) {
          const id = pattern[1] + suffix;
          if (idPattern.test(id)) {
            ids.push(id);
            file.verifies.push({ id, start, end: at(tokens[i + 2].end - 1) });
          }
        }
      }
      addSymbol(file, 'test', file.sourceReviewed ? title : ['Ca kiểm thử', ...ids].join(' '), start, end);
    }
    if (['readFile', 'readFileSync'].includes(token.value) && next?.value === '(') {
      const argument = literal(tokens[i + 2]);
      const url = tokens[i + 2]?.value === 'new' && tokens[i + 3]?.value === 'URL' && tokens[i + 4]?.value === '('
        ? literal(tokens[i + 5]) : null;
      const target = url && /^\.{1,2}\//.test(url)
        ? posix.normalize(posix.join(posix.dirname(file.path), url)) : argument;
      if (target && safePath.test(target) && /^(?:docs|src|tools|public)\/[\w./-]+\.json$/.test(target)) {
        file.uses.push({ target, start: begin, end: at(tokens[next.pair].end - 1), rule: 'json-read' });
      }
    }
    const value = literal(token);
    if (value && /^\/(?:fonts|images|media|cv|og)\/[\w./-]+\.[a-z\d]+$/i.test(value)) {
      file.uses.push({ target: 'public' + value, start: begin, end: at(token.end - 1), rule: 'web-asset' });
    }
  }
}

function scanCss(file, start, end, fail) {
  const tokens = lex(file.source, start, end, 'css', fail);
  recordCode(file, tokens);
  const at = offset => lineOf(file, offset);
  let boundary = 0;
  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    const first = tokens[boundary];
    const selector = first ? file.source.slice(first.start, token.start).replace(/\/\*[\s\S]*?\*\//g, '').trim() : '';
    if (token.value === '{' && selector) {
      const kind = selector.startsWith('@layer ') ? 'layer' : selector === '@font-face' ? 'font' : 'selector';
      const label = file.sourceReviewed ? selector : selector.replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\[[^\]]*\]/g, '[…]');
      addSymbol(file, kind, label.replace(/\s+/g, ' '), at(first.start), at(tokens[token.pair].end - 1));
      boundary = i + 1;
    } else if (token.value === ';' || token.value === '}') {
      if (selector.startsWith('@layer ')) addSymbol(file, 'layer order', selector, at(first.start), at(token.start));
      boundary = i + 1;
    }
    if (token.kind === 'word' && ['var', 'url'].includes(token.value) && tokens[i + 1]?.value === '(') {
      const close = tokens[tokens[i + 1].pair];
      const argument = file.source.slice(tokens[i + 1].end, close.start).trim();
      const spelling = argument.replace(/^['"]|['"]$/g, '');
      if (token.value === 'url' && /^\/(?:fonts|images|media|cv|og)\//.test(spelling)) {
        file.uses.push({ target: 'public' + spelling, start: at(token.start), end: at(close.start), rule: 'css-url' });
      }
      const property = /^(--[\w-]+)/.exec(argument)?.[1];
      if (token.value === 'var' && property) addSymbol(file, 'var()', property, at(token.start), at(close.start));
    }
    if (token.value === '-' && first === token) {
      const property = /^(--[\w-]+)\s*:/.exec(file.source.slice(token.start))?.[1];
      if (property) {
        let last = i + 1;
        while (last + 1 < tokens.length && tokens[last + 1].depth >= token.depth && tokens[last + 1].value !== '}') {
          last++;
          if (tokens[last].depth === token.depth && tokens[last].value === ';') break;
        }
        addSymbol(file, 'token', property, at(token.start), at(tokens[last].end - 1));
      }
    }
  }
}

function scanAstro(file, fail) {
  const source = file.source;
  const at = offset => lineOf(file, offset);
  let offset = 0;
  if (file.lines[0]?.trim() === '---') {
    const last = file.lines.findIndex((line, index) => index && line.trim() === '---');
    if (last < 0) fail(0);
    addSymbol(file, 'frontmatter', 'Astro frontmatter', 1, last + 1);
    scanJs(file, file.offsets[1], file.offsets[last], fail);
    offset = file.offsets[last] + file.lines[last].length;
  }
  if (file.type === 'page') {
    const page = file.path.slice('src/pages/'.length, -'.astro'.length);
    file.route = '/' + (page.endsWith('404') ? page + '.html' : page.replace(/(?:^|\/)index$/, '') + '/').replace(/^\/|\/(?=\/$)/g, '');
    if (page === 'index') file.route = '/';
    addSymbol(file, 'route', file.route, 1, file.lines.length);
  }
  const components = new Set(file.imports.flatMap(item => item.bindings ?? []));
  const voidTags = new Set('area base br col embed hr img input link meta param source track wbr'.split(' '));
  function expression(start) {
    const tokens = lex(source, start, source.length, 'js', fail, true, tagAt);
    const end = tokens.at(-1).end;
    scanJs(file, start, end, fail, tokens);
    return end;
  }
  function tagAt(start) {
    const tag = /^<(?:(?<name>[A-Za-z][\w:.-]*)(?=[\s/>])|(?=>))/.exec(source.slice(start));
    if (!tag) return null;
    const name = tag.groups.name ?? '';
    let end = start + tag[0].length;
    while (end < source.length && source[end] !== '>') {
      const chr = source[end];
      if (chr === '"' || chr === "'") {
        const boundary = source.indexOf(chr, end + 1);
        if (boundary < 0) fail(end);
        end = boundary + 1;
      } else if (chr === '{') end = expression(end);
      else end++;
    }
    if (end >= source.length) fail(start);
    file.evidenceSpans.push([start, start + tag[0].length]);
    const attributes = source.slice(start + tag[0].length, end);
    for (const asset of attributes.matchAll(/\b(?:src|href|poster)\s*=\s*["'](\/(?:fonts|images|media|cv|og)\/[^"']+)["']/g)) {
      const line = at(start + tag[0].length + asset.index);
      file.uses.push({ target: 'public' + asset[1], start: line, end: line, rule: 'astro-asset' });
    }
    if (name === 'style' || name === 'script') {
      const close = new RegExp('</' + name + '\\s*>', 'gi');
      close.lastIndex = end + 1;
      const result = close.exec(source);
      if (!result) fail(start);
      addSymbol(file, name, '<' + name + '>', at(start), at(close.lastIndex - 1));
      if (name === 'style') scanCss(file, end + 1, result.index, fail);
      else scanJs(file, end + 1, result.index, fail);
      return close.lastIndex;
    }
    const after = attributes.endsWith('/') || voidTags.has(name) ? end + 1 : markupFrom(end + 1, name);
    if (/^[A-Z]/.test(name) || name === 'slot') {
      const slot = name === 'slot' && /\bname\s*=\s*["']([\w-]+)["']/.exec(attributes)?.[1];
      const symbol = addSymbol(file, name === 'slot' ? 'slot' : 'component',
        slot ? 'slot ' + slot : '<' + name + '>', at(start), at(after - 1));
      const binding = name.split('.')[0];
      if (components.has(binding)) file.renders.push({ name: binding, symbol });
    }
    return after;
  }
  function markupFrom(start, expectedClose) {
    const part = /<!--|<!doctype\b[^>]*>|<\/([A-Za-z][\w:.-]*)?\s*>|<(?=[A-Za-z>])|\{/gi;
    part.lastIndex = start;
    for (let match; (match = part.exec(source)); ) {
      if (match[0] === '<!--') {
        const end = source.indexOf('-->', part.lastIndex);
        if (end < 0) fail(match.index);
        part.lastIndex = end + 3;
      } else if (match[0].startsWith('</')) {
        if (expectedClose === undefined || (match[1] ?? '') !== expectedClose) fail(match.index);
        return part.lastIndex;
      } else if (match[0] === '{') part.lastIndex = expression(match.index);
      else if (match[0] === '<') part.lastIndex = tagAt(match.index) ?? part.lastIndex;
    }
    if (expectedClose !== undefined) fail(start);
    return source.length;
  }
  markupFrom(offset);
}

function scanJson(file, fail) {
  try {
    JSON.parse(file.source);
  } catch {
    fail(0);
  }
  const tokens = lex(file.source, 0, file.source.length, 'json', fail);
  recordCode(file, tokens);
  for (let i = 0; i < tokens.length - 2; i++) {
    const name = literal(tokens[i]);
    if (!name || tokens[i + 1].value !== ':' || !jsonKeys.has(name)) continue;
    const value = tokens[i + 2];
    const start = lineOf(file, tokens[i].start);
    const end = lineOf(file, (tokens[value.pair] ?? value).end - 1);
    addSymbol(file, 'JSON key', name, start, end);
  }
}

const tasks = [
  ['Đổi CV', 'Change CV update resume', 'docs/content.md', 'C6', ['C01', 'C16', 'R04', 'Q1', 'Q5', 'Q6', 'D09'],
    'Ghi nguồn, trang và phiên bản, rồi đối chiếu C01–C16 và C5. Tách G01–G04 theo R04. Sửa hai JSON CV và biên tập trong docs. Kiểm tra VI/EN, metadata, PDF, OG và dữ liệu đã bỏ.'],
  ['Đổi UI hoặc redesign', 'Redesign change user interface tokens', 'PLAN.md', 'R07', ['D10', 'Q8'],
    'Sửa D10 và D01–D09 liên quan trước UI, tăng phiên bản và ghi lịch sử. Đối chiếu token và mọi nơi dùng kể cả 404. So ảnh trước/sau VI/EN, chạy QU01–QU10 và QD với node tools/check-design.mjs <SHA-trước-đợt>. Báo nếu thiếu SHA.'],
  ['Đổi video', 'Change video captions subtitles', 'docs/content.md', 'G04', ['Q4', 'QU08'],
    'Xác minh bản video, quyền, hình và âm thanh. Đối chiếu public/media, hai VTT, grit-vtt-source.json, transcript.ts, GritVideoPlayer.astro và hai trang GRIT.AI. Thử lỗi tải.'],
  ['Sửa copy VI/EN', 'Edit copy translations locale parity', 'docs/content.md', 'C1', ['Q1', 'D10'],
    'Tra C1–C5, sửa editorial-pack.json và đối chiếu facts.ts, vi.ts, en.ts, schema, validateLocaleParity và metadata. Chạy npm run check:content. Nếu ảnh hưởng ngắt dòng, phân cấp hoặc nhãn nút, chạy D10/QD.'],
  ['Kiểm thử', 'Testing QA verify checks', 'docs/qa.md', 'QD', ['QU01', 'QU10', 'Q0', 'Q9'],
    "Tra QU, QD, Q0–Q9 và tests/portfolio.spec.ts. Đặt DB_NAME=khong_dung_db_test trước kiểm thử. Chạy npm run verify:all và npm run docs:check. Chạy QD theo SHA cùng self-test."],
  ['Khắc phục sự cố', 'Troubleshoot stale index errors 404', 'docs/docs-architecture.md', '6-tính-tái-lập-và-nghiệm-thu', ['Q2', 'Q1', 'Q6'],
    'Sai URL/404: tra route, Astro và serve-dist. Sai nội dung: chạy verify-content. Rò dữ liệu: chạy verify-dist. Chỉ mục cũ: đọc chẩn đoán §6, sửa nguồn và sinh lại.'],
];

function relativeTarget(from, target) {
  const [encoded, fragment] = target.split('#', 2);
  if (/^(?:[a-z][\w+.-]*:|\/)/i.test(encoded) || /^[\\]/.test(encoded)) return { outside: true };
  try {
    const decoded = decodeURIComponent(encoded);
    if (/[\\:\p{Cc}\p{Cf}]/u.test(decoded) || decoded.startsWith('/')) return { outside: true };
    const path = decoded ? posix.normalize(posix.join(posix.dirname(from), decoded)) : from;
    if (!safePath.test(path)) return { outside: true };
    return { path, fragment: fragment ? decodeURIComponent(fragment) : '' };
  } catch {
    return {};
  }
}

function buildGraph(files, ids, digest, unknown, violations) {
  const nodes = new Map();
  const edges = new Map();
  const unresolved = new Map();
  let outside = 0;
  const fileId = path => 'file:' + files.get(path)?.key;
  for (const file of files.values()) {
    const title = file.sourceReviewed ? file.symbols.find(symbol => symbol.kind === 'heading' && symbol.start === 1)?.label : undefined;
    nodes.set(fileId(file.path), {
      id: fileId(file.path), type: file.type, label: file.path === cvAsset ? 'CV công khai (PDF)' : title ?? basename(file.key), path: file.key,
      start: file.lines.length ? 1 : null, end: file.lines.length || null,
    });
  }
  for (const [id, { path, type, symbol }] of ids) {
    const label = symbol.label.startsWith(id) && symbol.label !== id ? symbol.label : id;
    nodes.set(id, { id, type, label, path: files.get(path).key, start: symbol.start, end: symbol.end });
  }
  function missing(file, start, rule, fatal = false) {
    const path = file.key;
    unresolved.set([path, start, rule].join(':'), { path, start, rule });
    if (fatal) violations.push('Đích nội bộ chưa giải được tại ' + path + ':' + start + ' (' + rule + ')');
  }
  function add(from, type, to, file, start, end, rule) {
    if (!nodes.has(from) || !nodes.has(to) || !start || start > end || end > file.lines.length) {
      missing(file, start, rule, true);
      return;
    }
    const key = [from, type, to].join('\0');
    if (!edges.has(key)) edges.set(key, { from, type, to, evidence: [] });
    const evidence = edges.get(key).evidence;
    if (!evidence.some(item => item.path === file.key && item.start === start && item.end === end && item.rule === rule)) {
      evidence.push({ path: file.key, start, end, rule });
    }
  }
  const aliasConfig = JSON.parse(files.get('tsconfig.json').source).compilerOptions?.paths ?? {};
  function resolve(from, spec) {
    const candidates = spec.startsWith('.') ? [posix.normalize(posix.join(posix.dirname(from), spec))] : [];
    for (const [alias, targets] of Object.entries(aliasConfig)) {
      const [prefix, suffix] = alias.split('*');
      if (suffix === undefined ? spec !== prefix : !spec.startsWith(prefix) || !spec.endsWith(suffix)) continue;
      const rest = suffix === undefined ? '' : spec.slice(prefix.length, spec.length - suffix.length);
      candidates.push(...targets.map(target => posix.normalize(target.replace('*', rest))));
    }
    for (const base of candidates) {
      if (!safePath.test(base)) continue;
      const formats = ['', '.ts', '.tsx', '.js', '.mjs', '.cjs', '.astro', '.css', '.json'];
      const options = [...formats.map(ext => base + ext), ...formats.slice(1).map(ext => base + '/index' + ext)];
      if (/\.[cm]?js$/.test(base)) options.push(base.replace(/\.[cm]?js$/, '.ts'));
      const found = options.find(path => files.has(path));
      if (found) return { internal: true, found };
    }
    return { internal: candidates.length > 0 };
  }
  for (const [id, { path, symbol }] of ids) add(fileId(path), 'documents', id, files.get(path), symbol.start, symbol.end, 'id-definition');
  for (const file of files.values()) {
    const from = fileId(file.path);
    const imports = new Map();
    for (const item of file.imports) {
      const { internal, found } = resolve(file.path, item.spec);
      if (found) {
        add(from, 'uses', fileId(found), file, item.start, item.end, 'import');
        for (const binding of item.bindings ?? []) imports.set(binding, found);
      } else if (internal) missing(file, item.start, 'import', true);
    }
    for (const { name, symbol } of file.renders) {
      if (imports.has(name)) add(from, 'renders', fileId(imports.get(name)), file, symbol.start, symbol.end, 'astro-component');
    }
    for (const item of file.uses) {
      if (files.has(item.target)) add(from, 'uses', fileId(item.target), file, item.start, item.end, item.rule);
      else missing(file, item.start, item.rule);
    }
    for (const item of file.verifies) {
      add(from, 'verifies', item.id, file, item.start, item.end, 'playwright-title');
    }
    for (const { label, target, line } of file.mdLinks ?? []) {
      const result = relativeTarget(file.path, target);
      if (result.outside) outside++;
      else if (result.path && outputNames.has(result.path.toLowerCase())) continue;
      else if (files.has(result.path)) {
        const targetId = [result.fragment, label].find(id => ids.get(id)?.path === result.path);
        const to = targetId ?? fileId(result.path);
        if (to !== from) add(from, 'references', to, file, line, line, 'markdown-link');
        if (result.fragment && !targetId && !files.get(result.path).anchors?.has(result.fragment)) missing(file, line, 'markdown-anchor');
      } else missing(file, line, 'markdown-link');
    }
    for (const { line, number } of file.markdownLines ?? []) {
      for (const { 0: id } of line.matchAll(/\b(?:QU|R|C|G|D|Q)\d+\b/g)) {
        if (ids.has(id) && ids.get(id).path !== file.path)
          add(from, 'references', id, file, number, number, 'markdown-id');
      }
    }
  }

  const markedCode = new Map();
  function declared(from, type, to, source, markers, rule) {
    const file = files.get(source);
    if (!file) {
      violations.push('Nguồn quy tắc bắt buộc bị thiếu (' + rule + ')');
      return;
    }
    if (!markedCode.has(source)) markedCode.set(source, evidenceSource(file));
    const code = markedCode.get(source);
    const found = markers.map(marker => marker.exec(code));
    if (found.some(match => !match)) {
      missing(file, 1, rule, true);
      return;
    }
    for (const match of found) {
      add(from, type, to, file, lineOf(file, match.index), lineOf(file, match.index + match[0].length - 1), rule);
    }
  }
  const governing = [
    ['R01', 'C01'], ['R02', 'D02'], ['R02', 'D03'], ['R03', 'C04'], ['R03', 'C06'],
    ['R04', 'G01'], ['R04', 'G04'], ['R05', 'C16'], ['R05', 'Q5'], ['R07', 'D10'],
    ['G04', 'Q4'], ['G04', 'QU08'], ['D10', 'QU10'], ['C01', 'Q1'], ['D03', 'QU10'],
  ];
  for (const [from, to] of governing) {
    const { path, symbol } = ids.get(from);
    add(from, 'governs', to, files.get(path), symbol.start, symbol.start, 'policy-mapping');
    const target = ids.get(to);
    add(from, 'governs', to, files.get(target.path), target.symbol.start, target.symbol.start, 'policy-mapping');
  }
  const mappings = [
    ['src/components/project/GritVideoPlayer.astro', 'implements', 'G04', /<video\b/, 'video-contract'],
    ['src/components/project/GritDecisionMatrix.astro', 'implements', 'G03', /=\s*decisionMatrix\b/, 'decision-matrix'],
    ['src/styles/tokens.css', 'implements', 'D02', /--accent\s*:/, 'color-tokens'],
    ['src/styles/fonts.css', 'implements', 'D03', /@font-face\b/, 'font-contract'],
    ['src/components/evidence/BankCustomerDiagram.astro', 'implements', 'D05', /const\s+\{\s*diagram\b/, 'project-diagram'],
    ['src/components/evidence/BankFieldDiagram.astro', 'implements', 'D05', /const\s+\{\s*diagram\b/, 'project-diagram'],
    ['src/components/contact/SiteFooter.astro', 'implements', 'D05', /\bcontactSection\s*:/, 'contact-layout'],
    ['src/components/contact/public-cv.ts', 'implements', 'D09', /const\s+pdf\s*=/, 'cv-link'],
    ['tools/check-design.mjs', 'implements', 'D10', /const\s+readDesign\s*=/, 'design-check'],
    ['docs/editorial-pack.json', 'implements', 'C01', /"person"\s*:/, 'editorial-identity'],
    ['docs/cv-public-source.json', 'implements', 'C01', /"name"\s*:/, 'cv-identity'],
    ['docs/grit-vtt-source.json', 'implements', 'G04', /"cues"\s*:/, 'caption-source'],
  ];
  for (const [path, type, id, marker, rule] of mappings) declared(fileId(path), type, id, path, [marker], rule);
  const reads = [
    ['tools/verify-content.mjs', 'docs/editorial-pack.json', [/readJson\(\s*['"]editorial-pack\.json['"]/]],
    ['tools/verify-content.mjs', 'docs/cv-public-source.json', [/readJson\(\s*['"]cv-public-source\.json['"]/]],
    ['tools/verify-content.mjs', 'docs/grit-vtt-source.json', [/readJson\(\s*['"]grit-vtt-source\.json['"]/]],
    ['tools/generate-cv.mjs', 'docs/cv-public-source.json', [/const\s+source\s*=\s*new URL\(['"][^'"]*cv-public-source\.json['"]/, /readFile\(\s*source\b/]],
    ['tools/generate-og.mjs', 'public/fonts/open-sans-normal-latin.woff2', [/readFile\(\s*new URL\(['"][^'"]*open-sans-normal-latin\.woff2['"]/]],
    ['playwright.config.ts', 'tools/serve-dist.mjs', [/command\s*:\s*['"]node tools\/serve-dist\.mjs['"]/]],
    ['tools/check-design.mjs', 'design.md', [/readFileSync\(\s*new URL\(['"][^'"]*design\.md['"]/]],
  ];
  for (const [path, target, markers] of reads) declared(fileId(path), 'uses', fileId(target), path, markers, 'declared-read');
  const generated = [
    ['tools/generate-cv.mjs', cvAsset],
    ['tools/generate-og.mjs', 'public/og/portfolio-og.png'],
  ];
  for (const [path, target] of generated) declared(fileId(path), 'generates', fileId(target), path, [
    new RegExp('const\\s+output\\s*=\\s*new URL\\([\'"]' + basename(target).replace('.', '\\.') + '[\'"]'),
    /writeFile\(\s*output\b/,
  ], 'declared-output');
  for (const file of files.values()) {
    if (file.path.startsWith('public/fonts/')) declared(fileId('tools/generate-cv.mjs'), 'uses', fileId(file.path),
      'tools/generate-cv.mjs', [/readFile\(\s*new URL\(.*open-sans-/], 'cv-font-loop');
  }
  const nodeList = [...nodes.values()].sort((a, b) => order(a.id, b.id));
  const edgeList = [...edges.values()].sort((a, b) => order(a.from, b.from) || order(a.type, b.type) || order(a.to, b.to));
  for (const edge of edgeList) edge.evidence.sort((a, b) => order(a.path, b.path) || a.start - b.start || a.end - b.end || order(a.rule, b.rule));
  const connected = new Set(edgeList.flatMap(edge => [edge.from, edge.to]));
  const counts = Object.fromEntries([...new Set(nodeList.map(node => node.type))].sort(order).map(type =>
    [type, [...files.values()].filter(file => file.type === type).length]));
  return {
    meta: {
      schema_version: 1, source_sha256: digest, node_count: nodeList.length, edge_count: edgeList.length,
      coverage: {
        files_by_type: Object.fromEntries(Object.entries(counts).filter(([, count]) => count)),
        missing_ids: [], duplicate_ids: [], unresolved_links: [...unresolved.values()].sort((a, b) =>
          order(a.path, b.path) || a.start - b.start || order(a.rule, b.rule)),
        outside_references: outside, unclassified_files: unknown,
        isolated_nodes: nodeList.filter(node => !connected.has(node.id)).map(node => node.id),
        manual_review: [
          'Quyền video, nội dung CV và QA cần xác minh với nguồn chuẩn.',
          'Ảnh và nội dung thô chỉ được xem trước khi dấu vân tay đúng bản đã kiểm tra.',
          'Liên kết ngoài phạm vi và đồ thị tác động cần được đối chiếu với nguồn.',
        ],
      },
    },
    nodes: nodeList, edges: edgeList,
  };
}

function makeCatalog(files, ids) {
  const list = [];
  for (const file of files.values()) {
    const { path, key, type, route, lines, ext, sha256, alias, symbols } = file;
    const fileIds = [...ids].filter(([, definition]) => definition.path === path).map(([id]) => id).sort(order);
    const approvedSource = file.sourceReviewed;
    const approvedPicture = !alias && approvedScreenshots.get(path) === sha256;
    const publicLines = approvedSource && ext !== '.json' ? lines.map((line, index) => {
      const restricted = path === 'docs/content.md'
        && ['C0', 'C5'].some(anchor => {
          const section = file.anchors.get(anchor);
          return section && index + 1 > section.start && index + 1 <= section.end;
        });
      const safeLinks = (file.mdLinks ?? []).filter(link => link.line === index + 1).every(link => {
        const destination = relativeTarget(path, link.target);
        return destination.path && (files.has(destination.path) || outputs.includes(destination.path));
      });
      return restricted || sensitive(line) || !safeLinks || file.markupLines?.has(index + 1) ? line ? hiddenLine : '' : line;
    }) : null;
    const resolved = new Map();
    if (publicLines && ext === '.md') {
      for (const { target, label, line } of file.mdLinks) {
        if (publicLines[line - 1] === hiddenLine) continue;
        const destination = relativeTarget(path, target);
        const to = files.get(destination.path);
        if (!to || to.alias || sensitive(label)) continue;
        const symbol = ids.get(destination.fragment)?.path === to.path ? ids.get(destination.fragment).symbol
          : to.anchors?.get(destination.fragment);
        resolved.set(target, hashFor(to.key, symbol?.start, symbol?.end));
      }
    }
    list.push({
      path: key, type, sha256, lineCount: lines.length, alias,
      label: path === cvAsset ? 'CV công khai (PDF)'
        : (approvedSource && symbols.find(symbol => symbol.kind === 'heading' && symbol.start === 1)?.label) || basename(key),
      route: alias ? undefined : route, ids: fileIds, symbols,
      mode: approvedPicture ? 'picture' : publicLines ? ext === '.md' ? 'markdown' : 'code' : 'structure',
      lines: publicLines,
      picture: approvedPicture ? '../' + hrefPath(key) : undefined,
      links: resolved.size ? Object.fromEntries(resolved) : undefined,
    });
  }
  return list.sort((a, b) => order(a.path, b.path));
}

function makeTasks(files, ids) {
  return tasks.map(([label, keywords, path, anchor, related, detail]) => {
    const file = files.get(path);
    const symbol = ids.get(anchor)?.symbol ?? file.anchors?.get(anchor);
    if (!symbol) throw new BuildError('Thiếu neo lối vào tại ' + path);
    return { label, keywords, path: file.key, anchor, start: symbol.start, end: symbol.end, related, detail };
  });
}

function markdownOutputs(files, catalog, ids, entries, digest) {
  const stamp = '<!-- PORT-002 · SHA-256 nguồn ' + digest + ' -->';
  const textLabel = value => value.replace(/[\\[\]<>|]/g, '\\$&');
  const inline = value => '\x60' + value.replaceAll('\x60', "'") + '\x60';
  const treeLink = (path, start, end) => '[Tree-Pane](tree-viewer.html' + hashFor(path, start, end) + ')';
  const versions = files.get('design.md').lines.find(line => /^\*\*Phiên bản\s/.test(line))?.match(/\b\d+\.\d+\.\d+\b/);
  if (!versions) throw new BuildError('Thiếu phiên bản tại design.md.');
  const master = [stamp, '# PORT-002 · Mục lục nội bộ', '',
    'Chuẩn thiết kế hiện hành [' + versions[0] + '](../design.md).',
    '', '[Tree-Pane Viewer](tree-viewer.html) · [Knowledge Graph](kg/kg-viewer.html) · [Bản đồ mã nguồn](code-tree-index.md)', '',
    '## Bắt đầu theo công việc', ''];
  for (const item of entries) {
    const refs = item.related.map(id => '[' + id + '](kg/kg-viewer.html#id=' + id + ')').join(', ');
    master.push('### ' + item.label, '', '[Nguồn](' + posix.relative('docs', item.path).split('/').map(encodeURIComponent).join('/')
      + ') · ' + treeLink(item.path, item.start, item.end) + ' · ' + refs, '', item.detail, '');
  }
  const sections = [
    ['Quản trị', ['PLAN.md', 'AGENTS.md', 'docs/m0-inventory.md', 'docs/docs-architecture.md', 'docs/maintenance.md']],
    ['Nội dung và thiết kế', ['docs/content.md', 'design.md', 'docs/editorial-pack.json', 'docs/cv-public-source.json', 'docs/grit-vtt-source.json']],
    ['Triển khai', ['docs/architecture-spec.md', 'package.json', 'tsconfig.json', 'astro.config.mjs', 'tools/build-docs-index.mjs']],
    ['QA và bằng chứng', ['docs/qa.md', 'docs/qa-report.md', 'playwright.config.ts', 'tests/portfolio.spec.ts', ...approvedScreenshots.keys()]],
  ];
  for (const [title, paths] of sections) {
    master.push('## ' + title, '');
    for (const path of paths) {
      if (files.has(path)) master.push('- [' + textLabel(posix.basename(path)) + ']('
        + posix.relative('docs', path).split('/').map(encodeURIComponent).join('/') + ')');
    }
    master.push('');
  }
  const tree = [stamp, '# PORT-002 · Cây mã nguồn', '', '[Mục lục](INDEX.md) · [Tree-Pane Viewer](tree-viewer.html) · [Knowledge Graph](kg/kg-viewer.html)', '',
    '## Mã nguồn chuẩn', '', '| ID | Vị trí |', '|---|---|'];
  function link(path, start, end) {
    const label = start ? path + ':' + start + '-' + end : path;
    return '[' + inline(label) + '](tree-viewer.html' + hashFor(path, start, end) + ')';
  }
  for (const [id, { path, symbol }] of [...ids].sort(([a], [b]) => order(a, b))) {
    tree.push('| ' + id + ' | ' + link(path, symbol.start, symbol.end) + ' |');
  }
  for (const [path, key] of [['docs/content.md', 'C6'], ['docs/qa.md', 'QD']]) {
    const symbol = files.get(path).anchors.get(key);
    tree.push('| ' + key + ' | ' + link(path, symbol.start, symbol.end) + ' |');
  }
  tree.push('', '## Cây tệp và ký hiệu', '');
  const directories = new Map();
  for (const file of catalog) {
    const dir = posix.dirname(file.path);
    if (!directories.has(dir)) directories.set(dir, []);
    directories.get(dir).push(file);
  }
  for (const [dir, list] of [...directories].sort(([a], [b]) => order(a, b))) {
    tree.push('### ' + (dir === '.' ? 'Gốc dự án' : textLabel(dir)), '');
    for (const file of list) {
      tree.push('- ' + link(file.path, file.lineCount ? 1 : null, file.lineCount)
        + ' · ' + file.type + (file.route ? ' · ' + inline(file.route) : '') + (file.alias ? ' · Bí danh' : ''));
      for (const symbol of file.symbols) {
        tree.push('  - ' + symbol.kind + ' · ' + textLabel(symbol.label) + ' · ' + link(file.path, symbol.start, symbol.end));
      }
    }
    tree.push('');
  }
  return [master.join('\n'), tree.join('\n')];
}

const commonCss = [
  ':root{color-scheme:light;--bg:#FFFFFF;--panel:#FAFAFA;--raised:#F5F5F5;--soft:#FFF3EC;--ink:#0A0A0A;--muted:#525252;--accent:#FB6A1A;--accent-hover:#FF853E;--accent-pressed:#EF6012;--accent-ink:#C2410C;--deep:#9A340A;--rule:#E5E5E5;--control:#737373;--focus:#005A89;--error:#B42318}',
  '*,*::before,*::after{box-sizing:border-box;font-family:"Open Sans";font-synthesis:none}body{margin:0;background:var(--bg);color:var(--ink);font-size:15px;line-height:1.6}a{color:var(--accent-ink);text-underline-offset:.18em}a:hover{color:var(--deep)}button,input,select{color:inherit;font:inherit;border:1px solid var(--control);border-radius:6px;background:var(--bg);padding:.45rem .7rem}button,select,summary{cursor:pointer}button:hover{background:var(--raised)}button:disabled{cursor:default;opacity:.62}button.primary{background:var(--accent);border-color:var(--accent-ink);font-weight:700}button.primary:hover{background:var(--accent-hover)}button.primary:active{background:var(--accent-pressed)}input[type=checkbox]{accent-color:var(--accent-ink)}:focus-visible{outline:2px solid var(--focus);outline-offset:3px}h1,h2,h3,p{margin-top:0}h1,h2,h3{line-height:1.3}h1{font-size:1.65rem;letter-spacing:-.025em}h2{font-size:1.19rem}h3{font-size:1.04rem}small,.muted{color:var(--muted)}[hidden]{display:none!important}',
  '.top{min-height:63px;border-bottom:1px solid var(--rule);display:flex;align-items:center;justify-content:space-between;gap:.75rem;padding:.65rem clamp(.8rem,3vw,2rem);background:var(--bg)}.top strong{display:inline-block;border-left:4px solid var(--accent);padding-left:.65rem}.top nav{display:flex;align-items:center;gap:.9rem;flex-wrap:wrap;font-size:.88rem}.stack{display:grid;gap:.65rem}.searchbar{display:flex;gap:.45rem}.searchbar input{width:100%;min-width:0}.empty{padding:.75rem 0;color:var(--muted)}.toolbar{display:flex;align-items:center;gap:.6rem;flex-wrap:wrap}.table-wrap{overflow:auto;margin-bottom:1rem}table{width:100%;border-collapse:collapse}th,td{border:1px solid var(--rule);padding:.55rem .65rem;vertical-align:top;text-align:left}th{background:var(--panel)}code,pre{font-family:"Open Sans";font-size:.92rem}pre{margin:0;white-space:pre-wrap;overflow-wrap:anywhere;tab-size:2}code{background:var(--raised)}dialog{color:var(--ink);background:var(--bg);border:1px solid var(--control);border-radius:10px;width:min(95vw,82rem);max-height:95dvh}dialog::backdrop{background:#0A0A0A99}',
].join('\n');

const treeCss = [
  'body{height:100dvh;display:grid;grid-template-rows:auto minmax(0,1fr)}.workspace{display:grid;grid-template-columns:minmax(250px,322px) minmax(0,1fr);min-height:0}.sidebar{display:flex;flex-direction:column;min-height:0;min-width:0;border-right:1px solid var(--rule);padding:1.1rem;background:var(--panel)}#tree{overflow:auto;flex:1;padding:.25rem .35rem 2rem 0}.sidebar label{font-weight:700}.sidebar p{margin:.35rem 0 .5rem}.branch{padding-left:.7rem;border-left:1px solid var(--rule);margin-left:.25rem}.branch>summary{padding:.25rem .1rem;font-weight:700}.leaf{display:block;width:100%;border:0;background:transparent;text-align:left;border-left:2px solid transparent;border-radius:0 6px 6px 0;overflow-wrap:anywhere;text-decoration:none;padding:.35rem .5rem;color:var(--ink)}.leaf small{display:block}.leaf:hover,.leaf[aria-current]{background:var(--soft);color:var(--deep);border-left-color:var(--accent-ink)}.matches{padding-left:.85rem;font-size:.86rem;list-style:none;margin:.1rem 0 .55rem}.matches a{display:block;padding:.25rem}.main{display:grid;min-height:0;min-width:0;grid-template-rows:auto minmax(0,1fr)}.sourcebar{border-bottom:1px solid var(--rule);padding:.65rem clamp(.75rem,3vw,2rem)}#breadcrumb{word-break:break-word;font-weight:600}#jump{max-width:min(100%,30rem)}#pane{overflow:auto;min-height:0}article{width:min(100%,68rem);margin:auto;padding:clamp(1rem,4vw,2.4rem);overflow-wrap:anywhere}article h2{margin-top:1.2rem}.line{display:block;min-height:1.6em}.number{display:inline-block;user-select:none;width:4em;padding-right:.7em;text-align:right;color:var(--muted);font-variant-numeric:tabular-nums}.source-code,.fragment{background:var(--panel);border:1px solid var(--rule);padding:.7rem;margin:.75rem 0}.selected-line{background:var(--soft)!important;color:var(--ink);outline:1px solid var(--accent-ink);outline-offset:-1px}.line,[data-line]{scroll-margin-top:12px}.overview{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr));gap:1rem;margin-top:1.2rem}.shortcut{border:1px solid var(--rule);border-top:3px solid var(--accent);border-radius:6px;padding:1rem;color:var(--ink);text-decoration:none}.shortcut:hover{background:var(--soft)}.shortcut strong,.shortcut span{display:block}.shortcut span{margin-top:.45rem;color:var(--muted)}#screenshot{max-width:100%;max-height:calc(95dvh - 4rem);display:block;margin:auto;object-fit:contain}article img{max-width:100%;height:auto;display:block;margin-top:.75rem}#menu{display:none}#manual-copy{width:min(100%,35rem)}',
  '@media(max-width:740px){.workspace{grid-template-columns:1fr;position:relative}.sidebar{display:none;position:absolute;inset:0 auto 0 0;width:min(100%,340px);z-index:2}.sidebar.open{display:flex}#menu{display:inline-block}.top{flex-wrap:wrap}.top nav{gap:.6rem}#jump{max-width:100%}}',
].join('\n');

const kgCss = [
  'body{height:100dvh;display:grid;grid-template-rows:auto minmax(0,1fr)}.kg-workspace{display:grid;grid-template-columns:minmax(220px,260px) minmax(0,1fr) minmax(300px,365px);min-height:0}.kg-index,.impact{min-width:0;min-height:0;padding:1rem;background:var(--panel);overflow:auto}.kg-index{border-right:1px solid var(--rule);display:flex;flex-direction:column;gap:.65rem}.impact{border-left:1px solid var(--rule)}#nodes{min-height:170px;overflow:auto;margin:0;padding:0;list-style:none;flex:1}.node-link{display:block;padding:.4rem .5rem;text-decoration:none;border-left:3px solid transparent;overflow-wrap:anywhere;color:var(--ink)}.node-link[aria-current],.node-link:hover{border-left-color:var(--accent-ink);background:var(--soft);color:var(--deep)}.node-link small{display:block}.filters{background:var(--bg);border:1px solid var(--rule);padding:.45rem .55rem;border-radius:6px}.filters summary{font-weight:600}#types{display:grid;grid-template-columns:1fr 1fr;gap:.2rem}.graph-stage{background:var(--bg);min-width:0;min-height:0;display:grid;grid-template-rows:auto minmax(0,1fr)}.graph-stage .toolbar{padding:.65rem .85rem;border-bottom:1px solid var(--rule);font-size:.85rem}#graph{width:100%;height:100%;touch-action:none;cursor:grab;min-height:0}#graph:active{cursor:grabbing}.relation{stroke:var(--control);stroke-width:1.2;fill:none}.relation.near{stroke:var(--accent-ink);stroke-width:2}.node{cursor:pointer}.node rect{fill:var(--bg);stroke:var(--control);stroke-width:1.1}.node.near rect{fill:var(--soft);stroke:var(--accent-ink)}.node.current rect{fill:var(--accent);stroke:var(--accent-ink);stroke-width:2}.node text{fill:var(--ink);font-size:12px;font-weight:600;pointer-events:none}.node text.tag{font-size:10px;font-weight:400}.dim{opacity:.4}.node:focus-visible rect{stroke:var(--focus);stroke-width:3}.impact section{border-top:1px solid var(--rule);margin-top:1rem;padding-top:1rem}.impact h1{font-size:1.35rem;overflow-wrap:anywhere}.impact h2{font-size:1.03rem}.impact td,.impact th{font-size:.86rem;overflow-wrap:anywhere}.impact td:first-child{min-width:95px}.chain{margin-top:.25rem;color:var(--muted);font-size:.8rem}.details-row{margin-top:.3rem}.trace{margin:.35rem 0;padding-left:1.15rem}.controls{display:flex;gap:.35rem}.controls button{min-width:2.35rem}.scope-select{width:100%;margin-top:.45rem}.impact details{overflow-wrap:anywhere}',
  '@media(max-width:1040px){body{height:auto}.kg-workspace{grid-template-columns:minmax(220px,260px) minmax(0,1fr)}.impact{grid-column:1/-1;border-top:1px solid var(--rule);border-left:0}.graph-stage,.kg-index{height:65dvh}}@media(max-width:600px){.kg-workspace{grid-template-columns:minmax(0,1fr)}.kg-index{height:300px;border-right:0;border-bottom:1px solid var(--rule)}.graph-stage{height:58dvh}.top{flex-wrap:wrap}}',
].join('\n');

function browserCommon() {
  const $ = id => document.getElementById(id);
  const data = JSON.parse($('data').textContent);
  const plain = value => value.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replaceAll('đ', 'd');
  // These symbols are absent from the shipped Open Sans subsets. Keep the source
  // and search data intact and use equivalent text only when rendering the viewer.
  const displaySymbols = { '→': '->', '≤': '<=', '≥': '>=' };
  const displayText = value => value.replace(/[→≤≥]/g, symbol => displaySymbols[symbol]);
  const textNode = value => document.createTextNode(displayText(value));
  function el(tag, text, className) {
    const node = document.createElement(tag);
    if (text) node.textContent = displayText(text);
    if (className) node.className = className;
    return node;
  }
  function anchor(label, href, className) {
    const link = el('a', label, className);
    link.href = href;
    return link;
  }
  function matches(query, fields) {
    const all = plain(fields.filter(Boolean).join(' '));
    return query.every(word => all.includes(word));
  }
  const words = value => plain(value.trim()).split(/\s+/).filter(Boolean);
  const loc = (path, start, end) => '#' + new URLSearchParams(start ? { p: path, s: start, e: end } : { p: path });
  const scope = () => new URLSearchParams(location.hash.slice(1));
  return { $, data, plain, displayText, textNode, el, anchor, matches, words, loc, scope };
}

function treeBrowser() {
  const { $, data, plain, displayText, textNode, el, anchor, matches, words, loc, scope } = browserCommon();
  const files = new Map(data.files.map(file => [file.path, file]));
  const navigation = $('tree');
  const branches = new Map();
  const leaves = new Map();
  const opened = new Set();
  let filtered = false;
  let view;
  let range;
  let active = null;
  let zoomSource = null;
  function directory(path) {
    if (branches.has(path)) return branches.get(path);
    const index = path.lastIndexOf('/');
    const parent = index < 0 ? navigation : directory(path.slice(0, index)).content;
    const item = el('details', '', 'branch');
    const title = el('summary', path.slice(index + 1) || 'Gốc dự án');
    const content = el('div');
    item.append(title, content);
    parent.append(item);
    const branch = { item, content };
    branches.set(path, branch);
    return branch;
  }
  for (const file of files.values()) {
    const folder = file.path.slice(0, Math.max(0, file.path.lastIndexOf('/')));
    const group = directory(folder);
    const item = el('div');
    const leaf = anchor(file.alias ? file.label : file.path.split('/').at(-1), loc(file.path), 'leaf');
    leaf.append(el('small', file.route ?? (file.alias ? 'Bí danh' : file.type)));
    const results = el('ul', '', 'matches');
    item.append(leaf, results);
    group.content.append(item);
    leaves.set(file.path, { item, leaf, results });
  }
  const shortcuts = el('div', '', 'stack');
  navigation.prepend(shortcuts);
  function search() {
    const query = words($('search').value);
    const searching = query.length > 0;
    if (searching && !filtered) {
      opened.clear();
      for (const [path, { item }] of branches) if (item.open) opened.add(path);
    }
    for (const [path, branch] of [...branches].reverse()) {
      branch.item.hidden = false;
      branch.item.open = searching || opened.has(path);
    }
    const orderResults = [...files.values()].sort((a, b) =>
      Number(b.ids.some(id => plain(id) === query.join(' '))) - Number(a.ids.some(id => plain(id) === query.join(' '))));
    const taskLinks = data.tasks.filter(task => searching && matches(query, [task.label, task.keywords, task.anchor, ...task.related]));
    shortcuts.replaceChildren(...taskLinks.map(task => anchor(task.label, loc(task.path, task.start, task.end), 'leaf')));
    let count = taskLinks.length;
    for (const file of orderResults) {
      const { item, results } = leaves.get(file.path);
      const related = [file.path, file.type, file.label, file.route];
      const direct = matches(query, related);
      const notes = searching ? file.symbols.filter(symbol => {
        const ids = file.ids.filter(id => data.ids[id]?.start === symbol.start && data.ids[id]?.end === symbol.end);
        return matches(query, [...related, symbol.label, symbol.kind, ...ids]);
      }) : [];
      notes.sort((a, b) => Number(plain(b.label).startsWith(query.join(' '))) - Number(plain(a.label).startsWith(query.join(' '))));
      results.replaceChildren(...notes.map(symbol => {
        const item = el('li');
        item.append(anchor(symbol.label + ' · ' + symbol.start + '–' + symbol.end, loc(file.path, symbol.start, symbol.end)));
        return item;
      }));
      item.hidden = !direct && !notes.length;
      if (!item.hidden) count++;
      if (searching && file.ids.some(id => plain(id) === query.join(' '))) {
        const id = file.ids.find(id => plain(id) === query.join(' '));
        shortcuts.prepend(anchor(id + ' · ' + file.path, loc(file.path, data.ids[id].start, data.ids[id].end), 'leaf'));
      }
    }
    for (const { item, content } of [...branches.values()].reverse()) {
      item.hidden = ![...content.children].some(child => !child.hidden);
    }
    $('tree-status').textContent = count ? count + ' kết quả' : 'Không tìm thấy tệp hoặc ký hiệu.';
    if (!searching && !filtered && !opened.size) branches.get('docs')?.item.setAttribute('open', '');
    filtered = searching;
  }
  function setMenu(open) {
    $('sidebar').classList.toggle('open', open);
    $('menu').setAttribute('aria-expanded', String(open));
    if (open) $('search').focus();
  }
  function inline(parent, text, file) {
    let last = 0;
    const pattern = /\[([^\]\n]+)\]\(([^)\n]+)\)|\x60([^\x60]+)\x60|\*\*([^*]+)\*\*|(?<!\*)\*([^*]+)\*(?!\*)/g;
    for (const match of text.matchAll(pattern)) {
      parent.append(textNode(text.slice(last, match.index)));
      if (match[1]) {
        const url = Object.hasOwn(file.links ?? {}, match[2]) ? file.links[match[2]] : null;
        parent.append(url ? anchor(match[1], url) : textNode(match[1]));
      } else if (match[3]) parent.append(el('code', match[3]));
      else if (match[4]) parent.append(el('strong', match[4]));
      else parent.append(el('em', match[5]));
      last = match.index + match[0].length;
    }
    parent.append(textNode(text.slice(last)));
  }
  function lineNode(tag, index, value, className) {
    const node = el(tag, value, className);
    node.dataset.line = String(index + 1);
    return node;
  }
  function codeLine(text, index) {
    const row = lineNode('span', index, '', 'line');
    const number = el('span', String(index + 1), 'number');
    number.setAttribute('aria-hidden', 'true');
    row.append(number, textNode(text || ' '));
    return row;
  }
  function markdown(article, file) {
    const lines = file.lines;
    for (let index = 0; index < lines.length; index++) {
      const text = lines[index];
      if (!text.trim()) {
        const blank = lineNode('span', index, '', 'blank');
        blank.setAttribute('aria-hidden', 'true');
        article.append(blank);
        continue;
      }
      const fence = /^\s{0,3}(\x60{3,}|~{3,})/.exec(text)?.[1];
      if (fence) {
        const code = lineNode('pre', index, '', 'fragment');
        while (++index < lines.length) {
          const end = /^\s{0,3}(\x60{3,}|~{3,})\s*$/.exec(lines[index])?.[1];
          if (end?.[0] === fence[0] && end.length >= fence.length) {
            code.append(lineNode('span', index));
            break;
          }
          code.append(codeLine(lines[index], index));
        }
        article.append(code);
        continue;
      }
      if (/^\s*\|/.test(text) && /^\s*\|[-|: ]+\|\s*$/.test(lines[index + 1] ?? '')) {
        const wrap = el('div', '', 'table-wrap');
        const table = el('table');
        const head = el('thead');
        const body = el('tbody');
        function row(place, at, cell) {
          const tr = lineNode('tr', at);
          for (const value of lines[at].trim().slice(1, -1).split(/(?<!\\)\|/)) {
            const td = el(cell);
            inline(td, value.trim().replaceAll('\\|', '|'), file);
            tr.append(td);
          }
          place.append(tr);
        }
        row(head, index, 'th');
        const divider = lineNode('span', ++index);
        while (/^\s*\|/.test(lines[index + 1] ?? '')) row(body, ++index, 'td');
        table.append(head, body);
        wrap.append(divider, table);
        article.append(wrap);
        continue;
      }
      const item = /^\s*(?:([-+*])|(\d+)\.)\s+(.+)/.exec(text);
      if (item) {
        const sequence = el(item[2] ? 'ol' : 'ul');
        const pattern = item[2] ? /^\s*\d+\.\s+(.+)/ : /^\s*[-+*]\s+(.+)/;
        do {
          const li = lineNode('li', index);
          inline(li, pattern.exec(lines[index])[1], file);
          sequence.append(li);
        } while (pattern.test(lines[index + 1] ?? '') && ++index);
        article.append(sequence);
        continue;
      }
      const heading = /^\s{0,3}(#{1,6})\s+(.+?)\s*#*\s*$/.exec(text);
      const quote = /^\s*>\s?(.*)/.exec(text);
      const paragraph = lineNode(heading ? 'h' + Math.min(6, heading[1].length + 1) : quote ? 'blockquote' : 'p', index);
      inline(paragraph, heading?.[2] ?? quote?.[1] ?? text, file);
      article.append(paragraph);
    }
  }

  function overview(article) {
    article.append(el('h1', 'Tra cứu tài liệu PORT-002'),
      el('p', 'Chọn một công việc hoặc tìm theo tên tệp, mã yêu cầu, route và ký hiệu.', 'muted'));
    const grid = el('div', '', 'overview');
    for (const task of data.tasks) {
      const item = anchor('', loc(task.path, task.start, task.end), 'shortcut');
      item.append(el('strong', task.label), el('span', task.detail));
      grid.append(item);
    }
    article.append(grid);
  }
  function display() {
    const state = scope();
    view = files.get(state.get('p'));
    const start = Number(state.get('s'));
    const end = Number(state.get('e') ?? start);
    range = view && Number.isSafeInteger(start) && start > 0 && Number.isSafeInteger(end) && end >= start && end <= view.lineCount
      ? { start, end } : null;
    active?.removeAttribute('aria-current');
    active = view ? leaves.get(view.path).leaf : null;
    active?.setAttribute('aria-current', 'page');
    for (let detail = active?.closest('details'); detail; detail = detail.parentElement.closest('details')) detail.open = true;
    $('breadcrumb').textContent = view ? 'POFOLIO / ' + view.path : 'POFOLIO / Tổng quan';
    $('copy-status').textContent = '';
    $('manual-copy').hidden = true;
    $('copy').disabled = !view || !view.lineCount || view.alias;
    $('jump').replaceChildren(new Option('Nhảy đến ký hiệu', ''));
    $('jump').hidden = !view?.symbols.length;
    const article = el('article');
    if (!view) overview(article);
    else {
      article.append(el('h1', view.label));
      if (view.alias) article.append(el('p', 'Tệp dùng bí danh. Đường dẫn gốc đã ẩn.', 'muted'));
      if (view.route) article.append(el('p', view.route, 'muted'));
      for (const symbol of view.symbols) {
        $('jump').add(new Option(displayText(symbol.label) + ' · ' + symbol.start + '–' + symbol.end, loc(view.path, symbol.start, symbol.end)));
      }
      if (view.mode === 'markdown') markdown(article, view);
      else if (view.mode === 'code') {
        const pre = el('pre', '', 'source-code');
        view.lines.forEach((text, index) => pre.append(codeLine(text, index)));
        article.append(pre);
      } else if (view.mode === 'picture') {
        const button = el('button', 'Phóng to ảnh');
        const image = el('img');
        image.alt = view.path.split('/').at(-1);
        image.src = view.picture;
        const path = view.picture;
        button.onclick = () => {
          $('screenshot').src = path;
          $('screenshot').alt = image.alt;
          $('zoom').showModal();
          zoomSource = button;
        };
        article.append(button, image);
      } else {
        article.append(el('p', 'Chỉ hiển thị cấu trúc đã cho phép.', 'muted'));
        if (view.lineCount) {
          const byLine = new Map();
          for (const symbol of view.symbols) {
            if (!byLine.has(symbol.start)) byLine.set(symbol.start, []);
            byLine.get(symbol.start).push(symbol.label);
          }
          const pre = el('pre', '', 'source-code');
          for (let index = 0; index < view.lineCount; index++) pre.append(codeLine(byLine.get(index + 1)?.join(' · ') ?? '', index));
          article.append(pre);
        }
      }
    }
    $('pane').replaceChildren(article);
    $('pane').scrollTop = 0;
    if (range) {
      let first;
      for (const line of article.querySelectorAll('[data-line]')) {
        const number = Number(line.dataset.line);
        if (number >= range.start && number <= range.end) {
          line.classList.add('selected-line');
          if (!first && line.getClientRects().length) first = line;
        }
      }
      requestAnimationFrame(() => first?.scrollIntoView({ block: 'start' }));
    }
  }
  $('copy').onclick = async () => {
    if (!view?.lineCount || view.alias) return;
    const value = view.path + ':' + (range?.start ?? 1) + '-' + (range?.end ?? view.lineCount);
    try {
      await navigator.clipboard.writeText(value);
      $('copy-status').textContent = 'Đã sao chép.';
    } catch {
      const input = $('manual-copy');
      input.value = value;
      input.hidden = false;
      input.focus();
      input.select();
      $('copy-status').textContent = 'Dùng Ctrl+C hoặc sao chép vùng đã chọn.';
    }
  };
  $('jump').onchange = event => { if (event.target.value) location.hash = event.target.value; };
  $('search').oninput = search;
  $('clear').onclick = () => { $('search').value = ''; search(); $('search').focus(); };
  $('menu').onclick = () => setMenu(!$('sidebar').classList.contains('open'));
  $('sidebar').onclick = event => { if (event.target.closest('a') && $('sidebar').classList.contains('open')) { setMenu(false); $('menu').focus(); } };
  $('close-image').onclick = () => $('zoom').close();
  $('zoom').onclose = () => zoomSource?.focus();
  addEventListener('keydown', event => {
    if (event.key === 'Escape' && $('sidebar').classList.contains('open')) { setMenu(false); $('menu').focus(); }
  });
  addEventListener('hashchange', display);
  search();
  display();
}

function kgBrowser() {
  const { $, data, plain, displayText, el, anchor, matches, words, loc, scope } = browserCommon();
  const graph = data.graph;
  const nodes = new Map(graph.nodes.map(node => [node.id, node]));
  const downstream = new Map(graph.nodes.map(node => [node.id, []]));
  const upstream = new Map(graph.nodes.map(node => [node.id, []]));
  const adjacency = new Map(graph.nodes.map(node => [node.id, new Set()]));
  const documentIds = new Map();
  const idSource = new Map();
  const directReferences = new Map();
  const policies = new Set(['decision', 'fact', 'design', 'qa']);
  const reverse = new Set(['implements', 'uses', 'renders', 'verifies']);
  for (const edge of graph.edges) {
    adjacency.get(edge.from).add(edge.to);
    adjacency.get(edge.to).add(edge.from);
    if (edge.type === 'documents') {
      if (!documentIds.has(edge.from)) documentIds.set(edge.from, []);
      documentIds.get(edge.from).push(edge.to);
      idSource.set(edge.to, edge.from);
    } else if (edge.type === 'references') {
      for (const [id, neighbor] of [[edge.from, edge.to], [edge.to, edge.from]]) {
        if (!directReferences.has(id)) directReferences.set(id, new Map());
        directReferences.get(id).set(neighbor, edge);
      }
    } else {
      const [from, to] = reverse.has(edge.type) ? [edge.to, edge.from] : [edge.from, edge.to];
      downstream.get(from).push({ id: to, edge });
      upstream.get(to).push({ id: from, edge });
    }
  }
  const selectedTypes = new Set();
  const aliases = data.aliases;
  const kinds = [...new Set(graph.nodes.map(node => node.type))].sort();
  for (const type of kinds) {
    const label = el('label');
    const input = el('input');
    input.type = 'checkbox';
    input.checked = true;
    selectedTypes.add(type);
    input.onchange = () => {
      if (input.checked) selectedTypes.add(type);
      else selectedTypes.delete(type);
      refresh(false);
    };
    label.append(input, document.createTextNode(' ' + type));
    $('types').append(label);
  }
  const svg = $('graph');
  const positions = new Map();
  const svgNodes = new Map();
  const svgEdges = [];
  let viewBox = { x: 0, y: 0, w: 1000, h: 760 };
  let scheduled = false;
  let drag = null;
  let active;
  let roots = [];
  let results;
  let expanded = { upstream: false, downstream: false };
  const firstNode = 'file:docs/docs-architecture.md';
  const nodeHash = id => '#' + new URLSearchParams({ id });
  const caption = id => nodes.get(id).label;
  function sourceLink(path, start, end) {
    const label = aliases.includes(path) ? path + ' · Bí danh' : path + (start ? ':' + start + '-' + end : '');
    return anchor(label, '../tree-viewer.html' + loc(path, start, end));
  }
  function steps(seeds, map) {
    const queue = seeds.map(id => ({ id, trail: [id], edges: [] }));
    const visited = new Set(queue.map(item => item.id));
    for (let i = 0; i < queue.length; i++) {
      const item = queue[i];
      for (const entry of map.get(item.id)) {
        if (visited.has(entry.id)) continue;
        visited.add(entry.id);
        queue.push({ id: entry.id, trail: [...item.trail, entry.id], edges: [...item.edges, entry.edge] });
      }
    }
    return queue.slice(seeds.length).filter(item => item.id !== active);
  }
  function visible(node, query) {
    const file = node.id.startsWith('file:') ? data.search[node.path] ?? [] : [];
    return selectedTypes.has(node.type) && matches(query, [node.id, node.label, node.path, node.type, ...file]);
  }
  function rootOptions() {
    const doc = documentIds.get(active) ?? [];
    const choices = $('scope');
    choices.replaceChildren(new Option('Tất cả mã do tài liệu định nghĩa', '*'));
    for (const id of doc) choices.add(new Option(displayText(id + ' · ' + caption(id)), id));
    choices.hidden = !doc.length;
    if (!doc.length) return [active];
    return doc;
  }
  function refresh(reset) {
    const requested = scope().get('id');
    const next = nodes.has(requested) ? requested : firstNode;
    if (next !== active || reset) {
      active = next;
      roots = rootOptions();
      expanded = { upstream: false, downstream: false };
    }
    results = {
      upstream: steps(roots, upstream).filter(item => policies.has(nodes.get(item.id).type)),
      downstream: steps(roots, downstream),
    };
    const query = words($('search').value);
    const list = graph.nodes.filter(node => visible(node, query)).sort((a, b) =>
      Number(plain(b.id) === query.join(' ')) - Number(plain(a.id) === query.join(' ')));
    const entries = list.map(node => {
      const li = el('li');
      const link = anchor(node.label, nodeHash(node.id), 'node-link');
      link.append(el('small', node.path + ' · ' + node.type));
      if (node.id === active) link.setAttribute('aria-current', 'true');
      li.append(link);
      return li;
    });
    if (!entries.length) entries.push(el('li', 'Không tìm thấy node.', 'empty'));
    $('nodes').replaceChildren(...entries);
    $('count').textContent = list.length + ' / ' + graph.nodes.length + ' node';
    details();
    draw(list.map(node => node.id), reset);
  }

  function trace(item) {
    const chain = el('div', item.trail.map(caption).join(' → '), 'chain');
    const details = el('details', '', 'details-row');
    details.append(el('summary', 'Đường đi và bằng chứng'));
    const list = el('ol', '', 'trace');
    for (const edge of item.edges) {
      const step = el('li');
      step.append(el('strong', edge.type + ' · ' + caption(edge.from) + ' → ' + caption(edge.to)));
      const evidence = el('ul');
      for (const source of edge.evidence) {
        const li = el('li');
        li.append(sourceLink(source.path, source.start, source.end), document.createTextNode(' · ' + source.rule));
        evidence.append(li);
      }
      step.append(evidence);
      list.append(step);
    }
    details.append(list);
    return [chain, details];
  }
  function impact(name) {
    const parent = $(name + '-rows');
    const entries = results[name];
    const filtered = entries.filter(item => selectedTypes.has(nodes.get(item.id).type));
    const shown = expanded[name] ? filtered : filtered.filter(item => item.edges.length === 1);
    parent.replaceChildren();
    $(name + '-status').textContent = shown.length + ' / ' + entries.length + ' kết quả'
      + (entries.length !== filtered.length ? ' · ' + (entries.length - filtered.length) + ' bị ẩn theo bộ lọc' : '');
    const more = $(name + '-more');
    more.hidden = expanded[name] || shown.length === filtered.length;
    more.textContent = 'Mở rộng · ' + (filtered.length - shown.length) + ' kết quả';
    if (!shown.length) {
      const row = el('tr');
      const cell = el('td', entries.length ? 'Mở rộng hoặc đổi bộ lọc để xem kết quả.' : 'Chưa có đường tác động được lập chỉ mục.');
      cell.colSpan = 2;
      row.append(cell);
      parent.append(row);
    }
    for (const item of shown) {
      const node = nodes.get(item.id);
      const row = el('tr');
      const entity = el('td');
      const context = el('td');
      entity.append(anchor(node.label, nodeHash(node.id)));
      if (idSource.has(node.id)) entity.append(el('small', ' · ' + nodes.get(idSource.get(node.id)).path));
      context.append(sourceLink(node.path, node.start, node.end), ...trace(item));
      row.append(entity, context);
      parent.append(row);
    }
  }
  function details() {
    const node = nodes.get(active);
    $('node-title').textContent = displayText(node.label);
    $('node-title').title = node.id;
    $('node-type').textContent = node.type + ' · ' + node.id;
    $('node-source').replaceChildren(sourceLink(node.path, node.start, node.end));
    impact('upstream');
    impact('downstream');
    const refs = directReferences.get(active) ?? new Map();
    const members = [...(documentIds.get(active) ?? []), ...(idSource.has(active) ? [idSource.get(active)] : [])];
    $('references').hidden = !refs.size && !members.length;
    const links = new Map([...members.map(id => [id, 'documents']), ...[...refs].map(([id]) => [id, 'references'])]);
    $('direct').replaceChildren(...[...links].sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0).map(([id, type]) => {
      const li = el('li');
      li.append(anchor(caption(id), nodeHash(id)), document.createTextNode(' · ' + type));
      return li;
    }));
  }

  function svgTag(tag, options = {}) {
    const element = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [key, value] of Object.entries(options)) element.setAttribute(key, value);
    return element;
  }
  function short(value) {
    const characters = [...value];
    return characters.length > 25 ? characters.slice(0, 24).join('') + '…' : value;
  }
  function frame() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      svg.setAttribute('viewBox', [viewBox.x, viewBox.y, viewBox.w, viewBox.h].join(' '));
      for (const [id, group] of svgNodes) {
        const point = positions.get(id);
        group.setAttribute('transform', 'translate(' + point.x + ' ' + point.y + ')');
      }
      for (const { edge, line } of svgEdges) {
        const a = positions.get(edge.from);
        const b = positions.get(edge.to);
        line.setAttribute('d', 'M' + a.x + ' ' + a.y + ' L' + b.x + ' ' + b.y);
      }
    });
  }
  function fit() {
    const points = [...svgNodes.keys()].map(id => positions.get(id));
    if (!points.length) return;
    const xs = points.map(point => point.x);
    const ys = points.map(point => point.y);
    const x = Math.min(...xs) - 113;
    const y = Math.min(...ys) - 60;
    viewBox = { x, y, w: Math.max(380, Math.max(...xs) - x + 113), h: Math.max(300, Math.max(...ys) - y + 60) };
    frame();
  }
  function draw(ids, reset) {
    const next = new Set(ids);
    const neighbors = adjacency.get(active);
    const depth = new Map([[active, 0]]);
    const queue = [active];
    for (let index = 0; index < queue.length; index++) {
      const current = queue[index];
      for (const id of adjacency.get(current)) {
        if (depth.has(id)) continue;
        depth.set(id, depth.get(current) + 1);
        queue.push(id);
      }
    }
    let needsLayout = reset || !positions.size;
    if (reset) positions.clear();
    const layers = new Map();
    for (const id of nodes.keys()) {
      const layer = depth.get(id) ?? 'other';
      if (!layers.has(layer)) layers.set(layer, []);
      layers.get(layer).push(id);
    }
    const place = (id, x, y) => {
      if (!positions.has(id)) {
        positions.set(id, { x, y });
        needsLayout = true;
      }
    };
    let radius = 0;
    for (const [layer, members] of [...layers].filter(([layer]) => layer !== 'other').sort(([a], [b]) => a - b)) {
      if (layer === 0) place(members[0], 0, 0);
      else {
        const clearance = members.length > 1 ? 106 / Math.sin(Math.PI / members.length) : 0;
        radius = Math.max(radius + 218, clearance);
        members.forEach((id, index) => {
          const angle = index / members.length * 2 * Math.PI;
          place(id, Math.cos(angle) * radius, Math.sin(angle) * radius);
        });
      }
    }
    (layers.get('other') ?? []).forEach((id, index) => place(id, (index % 7 - 3) * 211, radius + 110 + Math.floor(index / 7) * 60));
    const connections = svgTag('g', { 'aria-hidden': 'true' });
    svgEdges.length = 0;
    for (const edge of graph.edges) {
      if (!next.has(edge.from) || !next.has(edge.to)) continue;
      const near = edge.from === active || edge.to === active;
      const line = svgTag('path', { class: 'relation ' + (near ? 'near' : 'dim') });
      connections.append(line);
      svgEdges.push({ edge, line });
    }
    const entities = svgTag('g');
    svgNodes.clear();
    for (const id of ids) {
      const group = svgTag('g', {
        class: 'node ' + (id === active ? 'current' : neighbors.has(id) ? 'near' : 'dim'),
        tabindex: 0, role: 'button', 'aria-label': caption(id), 'data-id': id,
      });
      const title = svgTag('title');
      title.textContent = displayText(caption(id));
      const label = svgTag('text', { x: -84, y: 0 });
      label.textContent = short(displayText(caption(id)));
      const type = svgTag('text', { x: -84, y: 15, class: 'tag' });
      type.textContent = nodes.get(id).type;
      group.append(title, svgTag('rect', { x: -92, y: -23, width: 184, height: 46, rx: 7 }), label, type);
      group.addEventListener('keydown', event => {
        if (['Enter', ' '].includes(event.key)) {
          event.preventDefault();
          location.hash = nodeHash(id);
        }
      });
      svgNodes.set(id, group);
      entities.append(group);
    }
    svg.replaceChildren(connections, entities);
    if (needsLayout && neighbors.size) {
      const focus = ids.filter(id => id === active || neighbors.has(id)).map(id => positions.get(id));
      if (focus.length) {
        const xs = focus.map(point => point.x);
        const ys = focus.map(point => point.y);
        const x = Math.min(...xs) - 113;
        const y = Math.min(...ys) - 75;
        viewBox = { x, y, w: Math.max(440, Math.max(...xs) - x + 113), h: Math.max(360, Math.max(...ys) - y + 75) };
      } else fit();
    } else if (needsLayout || words($('search').value).length) fit();
    frame();
  }
  function svgPoint(x, y) {
    return new DOMPoint(x, y).matrixTransform(svg.getScreenCTM().inverse());
  }
  function zoom(factor, point) {
    const multiplier = Math.max(135 / viewBox.w, Math.min(32000 / viewBox.w, factor));
    viewBox = { x: point.x - (point.x - viewBox.x) * multiplier, y: point.y - (point.y - viewBox.y) * multiplier,
      w: viewBox.w * multiplier, h: viewBox.h * multiplier };
    frame();
  }
  svg.addEventListener('wheel', event => {
    event.preventDefault();
    zoom(Math.exp(Math.max(-1, Math.min(1, event.deltaY * .0018))), svgPoint(event.clientX, event.clientY));
  }, { passive: false });
  svg.onpointerdown = event => {
    if (event.button !== 0) return;
    const node = event.target.closest('[data-id]');
    drag = { id: node?.dataset.id, x: event.clientX, y: event.clientY, moved: false };
    svg.setPointerCapture(event.pointerId);
  };
  svg.onpointermove = event => {
    if (!drag || !drag.moved && Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 4) return;
    drag.moved = true;
    const a = svgPoint(drag.x, drag.y);
    const b = svgPoint(event.clientX, event.clientY);
    const target = drag.id ? positions.get(drag.id) : viewBox;
    const direction = drag.id ? 1 : -1;
    target.x += (b.x - a.x) * direction;
    target.y += (b.y - a.y) * direction;
    drag.x = event.clientX;
    drag.y = event.clientY;
    frame();
  };
  svg.onpointerup = () => {
    if (drag?.id && !drag.moved) location.hash = nodeHash(drag.id);
    drag = null;
  };
  svg.onpointercancel = () => { drag = null; };
  const center = () => ({ x: viewBox.x + viewBox.w / 2, y: viewBox.y + viewBox.h / 2 });
  $('zoom-in').onclick = () => zoom(.8, center());
  $('zoom-out').onclick = () => zoom(1.25, center());
  $('fit').onclick = fit;
  $('search').oninput = () => refresh(false);
  $('clear').onclick = () => {
    $('search').value = '';
    for (const input of $('types').querySelectorAll('input')) input.checked = true;
    for (const type of kinds) selectedTypes.add(type);
    refresh(true);
    $('search').focus();
  };
  $('scope').onchange = event => {
    roots = event.target.value === '*' ? documentIds.get(active) : [event.target.value];
    expanded = { upstream: false, downstream: false };
    refresh(false);
  };
  for (const name of ['upstream', 'downstream']) {
    $(name + '-more').onclick = () => {
      expanded[name] = true;
      impact(name);
      $(name + '-status').focus();
    };
  }
  addEventListener('hashchange', () => refresh(true));
  refresh(true);
}

function viewer(title, css, fonts, data, script, digest, markup, tree) {
  const prefix = tree ? '../' : '../../';
  const styles = fonts.replaceAll('/fonts/', prefix + 'public/fonts/');
  const nav = tree ? '<a href="INDEX.md">Mục lục</a><a href="kg/kg-viewer.html">Knowledge Graph</a>'
    : '<a href="../INDEX.md">Mục lục</a><a href="../tree-viewer.html">Tree-Pane</a>';
  const menu = tree ? '<button id="menu" aria-controls="sidebar" aria-expanded="false">Cây tệp</button>' : '';
  return [
    '<!doctype html>', '<html lang="vi"><head><meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width,initial-scale=1">',
    '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; script-src \'unsafe-inline\'; font-src file:; img-src file:; base-uri \'none\'; form-action \'none\'">',
    '<meta name="source-sha256" content="' + digest + '">',
    '<title>' + escapeHtml(title) + ' · PORT-002</title><style>', styles, commonCss, css, '</style></head><body>',
    '<header class="top"><strong>' + escapeHtml(title) + ' · PORT-002</strong><nav aria-label="Tra cứu">' + menu + nav + '</nav></header>',
    markup, '<script id="data" type="application/json">' + packed(data) + '</script>',
    '<script>', browserCommon.toString(), '(' + script.toString() + ')();', '</script></body></html>', '',
  ].join('\n');
}

const treeMarkup = '<div class="workspace"><aside class="sidebar" id="sidebar">' +
  '<div class="stack"><label for="search">Tìm tệp và ký hiệu</label><div class="searchbar"><input id="search" type="search" placeholder="G01, --accent, đổi CV"><button id="clear">Xóa lọc</button></div></div>' +
  '<p class="muted" id="tree-status" aria-live="polite"></p><nav id="tree" aria-label="Cây tệp"></nav></aside>' +
  '<main class="main"><div class="sourcebar stack"><div id="breadcrumb"></div><div class="toolbar"><select id="jump" aria-label="Nhảy đến ký hiệu"></select>' +
  '<button class="primary" id="copy">Sao chép vị trí</button><span id="copy-status" role="status"></span></div>' +
  '<input id="manual-copy" aria-label="Vị trí để sao chép" readonly hidden></div><div id="pane"></div></main></div>' +
  '<dialog id="zoom" aria-label="Ảnh phóng to"><button id="close-image">Đóng ảnh</button><img id="screenshot" alt=""></dialog>';

const impactMarkup = (id, label) => '<section aria-labelledby="' + id + '-title"><h2 id="' + id + '-title">' + label + '</h2>' +
  '<p class="muted" id="' + id + '-status" tabindex="-1" aria-live="polite"></p><div class="table-wrap"><table>' +
  '<thead><tr><th scope="col">Node</th><th scope="col">Nguồn và bằng chứng</th></tr></thead><tbody id="' + id + '-rows"></tbody></table></div>' +
  '<button id="' + id + '-more" hidden></button></section>';
const kgMarkup = '<main class="kg-workspace"><aside class="kg-index" aria-label="Danh sách node">' +
  '<label for="search"><strong>Tìm node</strong></label><div class="searchbar"><input id="search" type="search" placeholder="G04, video, đổi CV"><button id="clear">Xóa lọc</button></div>' +
  '<details class="filters"><summary>Lọc theo loại node</summary><div id="types"></div></details><div class="muted" id="count" aria-live="polite"></div>' +
  '<ul id="nodes"></ul></aside><div class="graph-stage"><div class="toolbar"><span>Kéo để di chuyển · Cuộn để zoom</span>' +
  '<div class="controls"><button id="zoom-out" aria-label="Thu nhỏ">−</button><button id="zoom-in" aria-label="Phóng to">+</button><button id="fit">Vừa khung</button></div></div>' +
  '<svg id="graph" aria-label="Đồ thị tác động" xmlns="http://www.w3.org/2000/svg"></svg></div>' +
  '<aside class="impact" aria-label="Chi tiết node"><p class="muted" id="node-type"></p><h1 id="node-title"></h1><div id="node-source"></div>' +
  '<select id="scope" class="scope-select" aria-label="Mã do tài liệu định nghĩa"></select>' +
  impactMarkup('upstream', 'Upstream Specs') + impactMarkup('downstream', 'Downstream Impact') +
  '<details id="references"><summary>Nguồn và tham chiếu trực tiếp</summary><ul id="direct"></ul></details></aside></main>';

function build() {
  const { files, unknown } = inventory();
  const ids = new Map();
  const violations = [];
  const required = ['PLAN.md', 'docs/content.md', 'design.md', 'docs/qa.md', 'docs/docs-architecture.md', cssFonts, 'tsconfig.json'];
  for (const path of required) if (!files.has(path)) violations.push('Thiếu nguồn ' + path);
  for (const file of files.values()) {
    const fail = offset => { throw new BuildError('Không xác định được biên tại ' + file.key + ':' + lineOf(file, offset)); };
    if (!file.source) continue;
    if (file.ext === '.md') scanMarkdown(file, ids, violations);
    else if (file.ext === '.astro') scanAstro(file, fail);
    else if (file.ext === '.css') scanCss(file, 0, file.source.length, fail);
    else if (file.ext === '.json') scanJson(file, fail);
    else if (codeExtensions.has(file.ext)) scanJs(file, 0, file.source.length, fail);
  }
  for (const [id, { path }] of expected) if (!ids.has(id)) violations.push('Thiếu mã ' + id + ' tại ' + path);
  for (const [path, anchor] of [['docs/content.md', 'C6'], ['docs/qa.md', 'QD']]) {
    if (!files.get(path)?.anchors?.has(anchor)) violations.push('Thiếu neo ' + anchor + ' tại ' + path);
  }
  if (violations.length) throw new BuildError(violations.join('\n'));
  for (const file of files.values()) {
    file.symbols.sort((a, b) => a.start - b.start || b.end - a.end || order(a.kind, b.kind) || order(a.label, b.label));
  }
  const fonts = files.get(cssFonts).source;
  const faces = fonts.match(/@font-face\s*\{[^{}]*\}/g) ?? [];
  const fontPaths = new Set();
  const invalidFonts = () => { throw new BuildError('Bộ Open Sans không đủ sáu mặt chữ hợp lệ.'); };
  if (faces.length !== 6) invalidFonts();
  const fontStyles = faces.map(face => {
    const font = /src[:]\s*url\(['"]\/fonts\/(open-sans-(normal|italic)-(?:vietnamese|latin-ext|latin)\.woff2)['"]\)\s*format\(['"]woff2['"]\);/.exec(face);
    const style = /font-style[:]\s*(normal|italic)\s*;/.exec(face)?.[1];
    const range = /unicode-range[:]\s*(U\+[\dA-F?]+(?:-[\dA-F]+)?(?:,\s*U\+[\dA-F?]+(?:-[\dA-F]+)?)*)\s*;/i.exec(face)?.[1];
    if (!font || !range || style !== font[2] || fontPaths.has(font[1]) || !files.has('public/fonts/' + font[1])
      || !/font-family:\s*['"]Open Sans['"]/.test(face) || !/font-weight:\s*300 800/.test(face)) invalidFonts();
    fontPaths.add(font[1]);
    return "@font-face{font-family:'Open Sans';font-style:" + style + ";font-weight:300 800;font-stretch:100%;font-display:swap;"
      + "src:url('/fonts/" + font[1] + "') format('woff2');unicode-range:" + range + ";}";
  }).join('\n');
  const digest = hash(JSON.stringify([...files.values()].sort((a, b) => order(a.path, b.path)).map(file => [file.path, file.sha256])));
  const graph = buildGraph(files, ids, digest, unknown, violations);
  if (violations.length) throw new BuildError([...new Set(violations)].join('\n'));
  const catalog = makeCatalog(files, ids);
  const entries = makeTasks(files, ids);
  const [master, treeIndex] = markdownOutputs(files, catalog, ids, entries, digest);
  const aliasPaths = catalog.filter(file => file.alias).map(file => file.path);
  const search = Object.fromEntries(catalog.map(file => [file.path, [
    file.route, ...file.symbols.map(symbol => symbol.label),
    ...entries.filter(task => task.path === file.path).flatMap(task => [task.label, task.keywords]),
  ].filter(Boolean)]));
  const treeData = { files: catalog, tasks: entries, ids: Object.fromEntries([...ids].sort(([a], [b]) => order(a, b))
    .map(([id, value]) => [id, { start: value.symbol.start, end: value.symbol.end }])) };
  return { graph, catalog, artifacts: [
    master, treeIndex, viewer('Tree-Pane Viewer', treeCss, fontStyles, treeData, treeBrowser, digest, treeMarkup, true),
    JSON.stringify(graph, null, 2) + '\n',
    viewer('Knowledge Graph', kgCss, fontStyles, { graph, search, aliases: aliasPaths }, kgBrowser, digest, kgMarkup, false),
  ] };
}

function firstDifference(current, expected) {
  const bytes = Math.min(current.length, expected.length);
  let line = 1;
  for (let i = 0; i < bytes; i++) {
    if (current[i] !== expected[i]) break;
    if (current[i] === 10) line++;
  }
  return line;
}

function main(args) {
  if (args.length > 1 || (args.length === 1 && args[0] !== '--check')) {
    throw new BuildError('Cách dùng: node tools/build-docs-index.mjs [--check]', 2);
  }
  const check = args.length === 1;
  const { graph, catalog, artifacts } = build();
  const pending = [];
  for (const [index, path] of outputs.entries()) {
    const destination = checkedPath(path);
    const info = stat(destination);
    if (info && (!info.isFile() || info.nlink !== 1)) throw new BuildError('Đích không phải tệp thường độc lập: ' + path, 2);
    const current = info ? readFileSync(destination) : null;
    const value = Buffer.from(artifacts[index].trimEnd() + '\n', 'utf8');
    if (!current?.equals(value)) pending.push({ path, destination, current, value });
  }
  if (check && pending.length) {
    for (const { path, current, value } of pending) {
      console.error(current ? 'Lệch ' + path + ' · dòng ' + firstDifference(current, value) : 'Thiếu ' + path);
    }
    return 1;
  }
  if (!check && pending.length) {
    const kgDirectory = checkedPath('docs/kg');
    if (!stat(kgDirectory)) mkdirSync(kgDirectory);
    for (const { path, value } of pending) writeFileSync(checkedPath(path), value);
  }
  const { unresolved_links, outside_references, unclassified_files } = graph.meta.coverage;
  console.log((check ? 'Khớp ' : 'Đã sinh ') + outputs.length + ' đầu ra · ' + catalog.length + ' tệp nguồn · '
    + graph.meta.node_count + ' node · ' + graph.meta.edge_count + ' cạnh');
  if (unresolved_links.length || outside_references || unclassified_files.length) {
    console.warn('Phạm vi cần đối chiếu: ' + unresolved_links.length + ' tham chiếu chưa giải được, ' + outside_references
      + ' tham chiếu ngoài, ' + unclassified_files.length + ' tệp chưa phân loại. Xem meta.coverage.');
  }
  return 0;
}

try {
  process.exitCode = main(process.argv.slice(2));
} catch (error) {
  console.error(error instanceof BuildError ? error.message : 'Không đọc hoặc ghi được snapshot an toàn (' + (error.code ?? error.name) + ').');
  process.exitCode = error instanceof BuildError ? error.status : 2;
}





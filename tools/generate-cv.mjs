import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';
import { validatePublicCvAllowlist } from '../src/models/validate.ts';

const source = new URL('../docs/cv-public-source.json', import.meta.url);
const outputDirectory = new URL('../public/cv/', import.meta.url);
const output = new URL('Dao-The-Vinh-Business-Analyst-CV.pdf', outputDirectory);
const cv = JSON.parse(await readFile(source, 'utf8'));
validatePublicCvAllowlist(cv);

const unicodeRanges = {
  vietnamese: 'U+0102-0103, U+0110-0111, U+0128-0129, U+0168-0169, U+01A0-01A1, U+01AF-01B0, U+0300-0301, U+0303-0304, U+0308-0309, U+0323, U+0329, U+1EA0-1EF9, U+20AB',
  'latin-ext': 'U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF',
  latin: 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD',
};

const fontFaces = await Promise.all(['normal', 'italic'].flatMap(style =>
  Object.entries(unicodeRanges).map(async ([subset, range]) => {
    const font = await readFile(new URL(`../public/fonts/open-sans-${style}-${subset}.woff2`, import.meta.url));
    return `@font-face {
      font-family: 'Open Sans';
      src: url('data:font/woff2;base64,${font.toString('base64')}') format('woff2');
      font-style: ${style};
      font-weight: 300 800;
      font-display: swap;
      unicode-range: ${range};
    }`;
  }),
));

const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const escape = text => text.replace(/[&<>"']/g, character => entities[character]);
const list = items => `<ul>${items.map(item => `<li>${escape(item)}</li>`).join('')}</ul>`;
const joined = (items, separator = ', ') => items.map(escape).join(separator);
const datedTitle = (title, period) => `<h3>${escape(title)} <span class="period">${escape(period)}</span></h3>`;
const { header, education } = cv;
const { university } = education;
const title = `${header.name} — ${header.role} CV`;

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${escape(title)}</title>
<style>
${fontFaces.join('\n')}
@page {
  size: A4;
  margin: 16mm;
  @bottom-right {
    content: counter(page);
    font: 400 10.5pt/15pt 'Open Sans', system-ui, sans-serif;
    font-variant-numeric: tabular-nums;
    color: #525252;
  }
}
:root { font: 400 11pt/16pt 'Open Sans', system-ui, sans-serif; color: #0A0A0A; }
body { margin: 0; background: white; }
h1, h2, h3, h4, p, ul { margin: 0; }
h1, h2, h3, h4 { break-after: avoid; }
p, li { orphans: 2; widows: 2; }
h1 { font: 700 25pt/30pt 'Open Sans', system-ui, sans-serif; }
.role { font-size: 14pt; line-height: 19pt; font-weight: 600; }
.contact { margin-top: 1mm; font-size: 10.5pt; line-height: 15pt; }
.contact a { color: #9A340A; text-underline-offset: 2px; }
.separator { color: #525252; padding-inline: 2mm; }
section { margin-top: 6mm; }
main > section:first-child { margin-top: 2mm; }
.keep-together {
  break-inside: avoid;
  page-break-inside: avoid;
}
h2 {
  border-top: 1px solid #E5E5E5;
  padding-top: 2mm;
  margin-bottom: 2mm;
  color: #9A340A;
  font-size: 14pt;
  line-height: 19pt;
}
h3, h4 { font-size: 11pt; line-height: 16pt; font-weight: 700; }
.subsection + .subsection { margin-top: 2mm; }
.project + .project { margin-top: 1mm; }
.period {
  margin-left: 2mm;
  white-space: nowrap;
  color: #525252;
  font-size: 10.5pt;
  line-height: 15pt;
  font-weight: 400;
  font-variant-numeric: tabular-nums;
}
ul { padding-left: 4mm; }
li::marker { content: '•  '; }
li { break-inside: avoid; }
</style>
</head>
<body>
<header>
  <h1>${escape(header.name)}</h1>
  <p class="role">${escape(header.role)}</p>
  <p class="contact"><a href="mailto:${escape(header.email)}">${escape(header.email)}</a><span class="separator">·</span><a href="${escape(header.linkedinUrl)}">LinkedIn</a><span class="separator">·</span><a href="${escape(header.githubUrl)}">${escape(header.githubLabel)}</a></p>
</header>
<main>
  <section class="keep-together">
    <h2>Summary</h2>
    <p>${escape(cv.summary)}</p>
  </section>
  <section>
    <h2>Work Experience</h2>
    ${cv.workExperience.map(job => `
      <article class="subsection">
        ${datedTitle(job.company, job.period)}
        <p><strong>${escape(job.role)}</strong> · Team of ${job.teamSize} · ${joined(job.tools)}</p>
        ${job.projects.map(project => `
          <div class="project">
            <h4>${escape(project.title)}</h4>
            <p>${escape(project.description)}</p>
            ${list(project.responsibilities)}
          </div>`).join('')}
      </article>`).join('')}
  </section>
  <section class="keep-together">
    <h2>Technologies and Tools</h2>
    ${cv.technologiesAndTools.map(group => `<p><strong>${escape(group.title)}</strong> · ${joined(group.items, '; ')}</p>`).join('')}
  </section>
  <section>
    <h2>Education</h2>
    <article class="subsection">
      ${datedTitle(university.name.replace('University (TMU)', 'University\u00A0(TMU)'), university.period)}
      <p>${escape(university.major)} · GPA ${escape(university.gpa)}</p>
      <p>${escape(university.scholarship)}</p>
      <p><strong>Coursework</strong> · ${joined(university.coursework)}</p>
      ${list(university.highlights)}
    </article>
    ${education.training.map(training => `
      <article class="subsection">
        ${datedTitle(training.name, training.period)}
        ${training.program ? `<p><strong>${escape(training.program)}</strong></p>` : ''}
        ${list(training.highlights)}
      </article>`).join('')}
  </section>
  <section>
    <h2>Activities</h2>
    ${cv.activities.map(activity => `
      <article class="subsection">
        ${datedTitle(activity.name, activity.period)}
        ${activity.role ? `<p><strong>${escape(activity.role)}</strong></p>` : ''}
        ${list(activity.highlights)}
      </article>`).join('')}
  </section>
  <section class="keep-together">
    <h2>Certifications</h2>
    <p>${joined(cv.certifications, ' · ')}</p>
  </section>
</main>
</body>
</html>`;

const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  await page.emulateMedia({ media: 'print' });
  await page.setContent(html);
  const openSansLoaded = await page.evaluate(async () => {
    // Explicitly load the print margin's text and the list marker as well.
    await document.fonts.load('400 10.5pt "Open Sans"', '0123456789•');
    await document.fonts.ready;
    const loaded = [...document.fonts].filter(font => font.status === 'loaded');
    return loaded.length > 0 && loaded.every(font => font.family === 'Open Sans');
  });
  if (!openSansLoaded) throw new Error('Expected only Open Sans to load');

  const cdp = await page.context().newCDPSession(page);
  await cdp.send('DOM.enable');
  await cdp.send('CSS.enable');
  const { root } = await cdp.send('DOM.getDocument');
  const { nodeIds } = await cdp.send('DOM.querySelectorAll', {
    nodeId: root.nodeId,
    selector: 'h1, h2, h3, h4, p, li, a, strong, span',
  });
  const fontResponses = await Promise.all(nodeIds.map(nodeId =>
    cdp.send('CSS.getPlatformFontsForNode', { nodeId }),
  ));
  const usedFonts = fontResponses.flatMap(({ fonts }) => fonts).filter(font => font.glyphCount > 0);
  if (usedFonts.length === 0 || usedFonts.some(font => !font.isCustomFont || font.familyName !== 'Open Sans')) {
    throw new Error('CV text rendered with a missing font or fallback');
  }

  const pdf = await page.pdf({
    format: 'A4',
    printBackground: true,
    margin: { top: '16mm', right: '16mm', bottom: '16mm', left: '16mm' },
    tagged: true,
  });
  await mkdir(outputDirectory, { recursive: true });
  await writeFile(output, pdf);
} finally {
  await browser.close();
}
console.log(`Generated ${output.pathname.split('/').at(-1)}`);

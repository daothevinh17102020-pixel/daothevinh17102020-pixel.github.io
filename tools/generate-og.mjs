import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { PUBLIC_CV_RULES } from '../src/models/schema.ts';
import { chromium } from '@playwright/test';

const width = 1200;
const height = 630;
const font = await readFile(new URL('../public/fonts/open-sans-normal-latin.woff2', import.meta.url));
const outputDirectory = new URL('../public/og/', import.meta.url);
const output = new URL('portfolio-og.png', outputDirectory);

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<style>
@font-face {
  font-family: 'Open Sans';
  src: url('data:font/woff2;base64,${font.toString('base64')}') format('woff2');
  font-style: normal;
  font-weight: 300 800;
  font-display: swap;
}
body {
  box-sizing: border-box;
  width: ${width}px;
  height: ${height}px;
  margin: 0;
  padding: 72px;
  display: grid;
  align-items: center;
  background: #FFFFFF;
  color: #0A0A0A;
  font-family: 'Open Sans', system-ui, sans-serif;
}
main::before {
  display: block;
  width: 96px;
  height: 6px;
  margin-bottom: 24px;
  background: #FB6A1A;
  content: '';
}
h1, p { margin: 0; }
h1 { font-size: 72px; line-height: 84px; font-weight: 700; }
p { margin-top: 16px; }
.role { font-size: 40px; line-height: 52px; font-weight: 600; color: #9A340A; }
.topics { font-size: 28px; line-height: 40px; font-weight: 400; color: #525252; }
</style>
</head>
<body>
<main>
  <h1>${PUBLIC_CV_RULES.header.name}</h1>
  <p class="role">Business Analyst</p>
  <p class="topics">Digital Banking · AI · Data</p>
</main>
</body>
</html>`;

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
  await page.setContent(html);
  const openSansLoaded = await page.evaluate(async () => {
    await document.fonts.ready;
    const [font] = document.fonts;
    return font?.family === 'Open Sans' && font.status === 'loaded';
  });
  if (!openSansLoaded) throw new Error('Open Sans did not load');

  const cdp = await page.context().newCDPSession(page);
  await cdp.send('DOM.enable');
  await cdp.send('CSS.enable');
  const { root } = await cdp.send('DOM.getDocument');
  const { nodeIds } = await cdp.send('DOM.querySelectorAll', { nodeId: root.nodeId, selector: 'h1, p' });
  for (const nodeId of nodeIds) {
    const { fonts } = await cdp.send('CSS.getPlatformFontsForNode', { nodeId });
    const usedFonts = fonts.filter(font => font.glyphCount > 0);
    if (usedFonts.length === 0 || usedFonts.some(font => !font.isCustomFont || font.familyName !== 'Open Sans')) {
      throw new Error('OG text rendered with a missing font or fallback');
    }
  }

  const png = await page.screenshot({ type: 'png' });
  await mkdir(outputDirectory, { recursive: true });
  await writeFile(output, png);
} finally {
  await browser.close();
}
console.log(`Generated ${output.pathname.split('/').at(-1)} at ${width}×${height}`);

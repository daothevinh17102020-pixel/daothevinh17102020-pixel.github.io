import { expect, test, type Locator, type Page, type TestInfo } from '@playwright/test';
import editorial from '../docs/editorial-pack.json' with { type: 'json' };

const locales = ['vi', 'en'] as const;
const slugs = ['mobile-customer-app', 'mobile-field-system', 'grit-ai'] as const;
const customer = slugs[0];
const viewports = [
  { width: 320, height: 640 }, { width: 360, height: 800 },
  { width: 390, height: 844 }, { width: 768, height: 900 },
  { width: 1099, height: 800 }, { width: 1100, height: 800 },
  { width: 1366, height: 768 }, { width: 1440, height: 900 },
];
type Locale = typeof locales[number];
type Slug = typeof slugs[number];
type Point = { x: number; y: number };
type Artifacts = Pick<TestInfo, 'attach'>;

const homePath = (locale: Locale) => locale === 'vi' ? '/vi/' : '/';
const otherLocale = (locale: Locale) => locale === 'vi' ? 'en' : 'vi';
const articlePath = (locale: Locale, slug: Slug) => homePath(locale) + 'projects/' + slug + '/';
const alternateLink = (page: Page, locale: Locale) => page.locator('header a[hreflang="' + otherLocale(locale) + '"]');
const tocFor = (page: Page) => page.locator(page.viewportSize()!.width < 1100 ? '.case-toc-mobile' : '.case-toc-desktop');
const cardLink = (page: Page, slug: Slug) => page.locator('#projects a[data-card="' + slug + '"]');

// C02 v1.1 §4. Keep these expected destinations and sentences independent of the content pack.
const skillEvidence = {
  vi: [
    ['Xem hai bài ngân hàng', '#projects', '#projects', 'Hai dự án tại SmartSotek tập trung vào đăng ký vay và xác minh tại hiện trường, còn GRIT.AI là dự án cá nhân của tôi.'],
    ['Xem vai trò của tôi trong GRIT.AI', '/vi/projects/grit-ai/#contribution', '#contribution', 'Trong GRIT.AI, tôi viết đặc tả và điều phối các công cụ lập trình AI.'],
    ['Đọc về phần hỗ trợ ERD', '/vi/projects/mobile-customer-app/#contribution', '#contribution', 'Ở phần đăng ký vay, tôi hỗ trợ Senior BA phân tích lược đồ cơ sở dữ liệu và lập sơ đồ thực thể – liên kết (ERD).'],
  ],
  en: [
    ['See both banking case studies', '#projects', '#projects', 'My two projects at SmartSotek covered loan applications and field verification, while GRIT.AI is my personal project.'],
    ['See my role in GRIT.AI', '/projects/grit-ai/#contribution', '#contribution', 'On GRIT.AI, I wrote specifications and coordinated AI coding tools.'],
    ['My role in ERD modeling', '/projects/mobile-customer-app/#contribution', '#contribution', 'For loan applications, I assisted senior BAs with database schema analysis and entity relationship diagrams (ERDs).'],
  ],
} as const;

async function settle(page: Page, selector: string) {
  await page.waitForLoadState('load');
  await page.evaluate(async targetSelector => {
    await document.fonts.ready;
    await Promise.all([...document.images]
      .filter(image => image.loading !== 'lazy' || image.complete)
      .map(image => image.decode().catch(() => {})));
    const targets = [...document.querySelectorAll('header, ' + targetSelector)];
    let last = '';
    let stableFrames = 0;
    const deadline = performance.now() + 5000;
    while (stableFrames < 12) {
      await new Promise(requestAnimationFrame);
      const sample = JSON.stringify([
        scrollX, scrollY, innerHeight, document.documentElement.scrollHeight, document.fonts.status,
        ...targets.map(target => target.getBoundingClientRect().toJSON()),
      ]);
      stableFrames = sample === last ? stableFrames + 1 : 0;
      last = sample;
      if (performance.now() > deadline) throw new Error('Layout and scroll did not settle: ' + targetSelector);
    }
  }, selector);
}

async function geometry(locator: Locator) {
  return locator.evaluate(element => {
    const { top, bottom, left, right, width, height } = element.getBoundingClientRect();
    const grid = [0.1, 0.5, 0.9];
    const rect = { top, bottom, left, right, width, height };
    const point = { x: left + width / 2, y: top + height / 2 };
    return {
      rect, point, scrollY,
      headerBottom: document.querySelector('header[data-site-header], body > header')!.getBoundingClientRect().bottom,
      viewport: { width: document.documentElement.clientWidth, height: innerHeight },
      hits: grid.flatMap(x => grid.map(y =>
        element.contains(document.elementFromPoint(left + x * width, top + y * height)))),
    };
  });
}

async function pillGeometry(locator: Locator) {
  const measured = await locator.evaluate(element => {
    const { top, bottom, left, right, width, height } = element.getBoundingClientRect();
    const style = getComputedStyle(element);
    const borderRadii = [
      style.borderTopLeftRadius, style.borderTopRightRadius,
      style.borderBottomRightRadius, style.borderBottomLeftRadius,
    ];
    const pixels = (value: string, size: number) =>
      Number.parseFloat(value) * (value.endsWith('%') ? size / 100 : 1);
    const corners = borderRadii.map(value => {
      const [x, y = x] = value.split(/\s+/);
      return { x: pixels(x, width), y: pixels(y, height) };
    });
    const [tl, tr, br, bl] = corners;
    // CSS reduces all corner radii by the same factor when adjacent radii overlap.
    const scale = Math.min(1,
      width / (tl.x + tr.x), width / (bl.x + br.x),
      height / (tl.y + bl.y), height / (tr.y + br.y));
    const point = { x: left + width / 2, y: top + height / 2 };
    // D08 step 11. Sample the center and eight directions 45° apart.
    const points = [point, ...Array.from({ length: 8 }, (_, index) => {
      const angle = index * Math.PI / 4;
      return {
        x: point.x + 0.4 * width * Math.cos(angle),
        y: point.y + 0.4 * height * Math.sin(angle),
      };
    })];
    const samples = points.map(({ x, y }) => {
      const distance = [
        { x: x - left, y: y - top }, { x: right - x, y: y - top },
        { x: right - x, y: bottom - y }, { x: x - left, y: bottom - y },
      ];
      const inside = corners.every((corner, index) => {
        const rx = corner.x * scale;
        const ry = corner.y * scale;
        const edge = distance[index];
        if (edge.x >= rx || edge.y >= ry) return true;
        return ((edge.x - rx) / rx) ** 2 + ((edge.y - ry) / ry) ** 2 <= 1;
      });
      return { x, y, inside, hit: element.contains(document.elementFromPoint(x, y)) };
    });
    const header = document.querySelector('header[data-site-header], body > header')!.getBoundingClientRect();
    return {
      point, width, height, top, bottom, left, right, borderRadii, samples,
      header: { top: header.top, bottom: header.bottom, left: header.left, right: header.right },
      clientWidth: document.documentElement.clientWidth,
    };
  });
  expect(measured.width, 'H3 width').toBeGreaterThanOrEqual(44);
  expect(measured.height, 'H3 height').toBeGreaterThanOrEqual(44);
  expect(measured.top, 'H3 top in viewport').toBeGreaterThanOrEqual(0);
  expect(measured.top, 'H3 top within header').toBeGreaterThanOrEqual(measured.header.top);
  expect(measured.bottom, 'H3 bottom within header').toBeLessThanOrEqual(measured.header.bottom);
  expect(measured.left, 'H3 left within header').toBeGreaterThanOrEqual(measured.header.left);
  expect(measured.right, 'H3 right within header').toBeLessThanOrEqual(measured.header.right);
  expect(measured.left, 'H3 left in viewport').toBeGreaterThanOrEqual(0);
  expect(measured.right, 'H3 right in viewport').toBeLessThanOrEqual(measured.clientWidth);
  expect(measured.samples.filter(sample => sample.inside && sample.hit),
    'H3 hit testing inside computed radii ' + measured.borderRadii.join(', ')).toHaveLength(9);
  return measured;
}

function expectInside(measured: Awaited<ReturnType<typeof geometry>>, name: string, clearance = 0) {
  const { rect, headerBottom, viewport, hits } = measured;
  expect(rect.top - clearance, name + ' top below header').toBeGreaterThanOrEqual(headerBottom);
  expect(rect.bottom + clearance, name + ' bottom in viewport').toBeLessThanOrEqual(viewport.height);
  expect(rect.left - clearance, name + ' left in viewport').toBeGreaterThanOrEqual(0);
  expect(rect.right + clearance, name + ' right in viewport').toBeLessThanOrEqual(viewport.width);
  expect(hits, name + ' hit testing').toEqual(Array(9).fill(true));
}

async function activate(page: Page, point: Point, touch = false) {
  if (touch) await page.touchscreen.tap(point.x, point.y);
  else await page.mouse.click(point.x, point.y);
}

async function textPoint(locator: Locator) {
  return locator.evaluate(element => {
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    let node = walker.nextNode();
    while (node && !node.textContent?.trim()) node = walker.nextNode();
    if (!node) throw new Error('Missing visible label');
    const range = document.createRange();
    range.selectNodeContents(node);
    const rect = [...range.getClientRects()].find(line => line.width > 0 && line.height > 0);
    if (!rect) throw new Error('Missing label geometry');
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    if (!element.contains(document.elementFromPoint(x, y))) throw new Error('Label is covered');
    return { x, y };
  });
}

async function attach(info: Artifacts, name: string, data: unknown, page?: Page) {
  await info.attach(name + '.json', { body: JSON.stringify(data, null, 2), contentType: 'application/json' });
  if (page) await info.attach(name + '.png', { body: await page.screenshot(), contentType: 'image/png' });
}

async function tabTo(page: Page, target: Locator) {
  for (let i = 0; i < 32; i++) {
    const relation = await target.evaluate(element => {
      if (element === document.activeElement) return 'focused';
      return element.compareDocumentPosition(document.activeElement!) & Node.DOCUMENT_POSITION_FOLLOWING
        ? 'after' : 'before';
    });
    if (relation === 'focused') return;
    await page.keyboard.press(relation === 'after' ? 'Shift+Tab' : 'Tab');
  }
  await expect(target).toBeFocused();
}

async function expectFocusRing(control: Locator, label: string) {
  await expect(control).toBeFocused();
  const ring = await control.evaluate(element => {
    const style = getComputedStyle(element);
    return [element.matches(':focus-visible'), style.outlineStyle, style.outlineWidth, style.outlineOffset];
  });
  expect(ring, label).toEqual([true, 'solid', '3px', '3px']);
  const measured = await geometry(control);
  if (measured.rect.height + 12 <= measured.viewport.height - measured.headerBottom) {
    expectInside(measured, label, 6);
  }
}

async function focusTocLink(page: Page, hash: string) {
  const toc = tocFor(page);
  const summary = toc.locator('summary');
  if (await summary.count()) {
    await tabTo(page, summary);
    await settle(page, '.case-toc-mobile');
    await expectFocusRing(summary, 'P3 summary before Space');
    if (await toc.getAttribute('open') === null) await page.keyboard.press('Space');
    await expect(toc).toHaveAttribute('open', '');
    await settle(page, '.case-toc-mobile');
    await expectFocusRing(summary, 'P3 summary after Space');
  }
  const link = toc.locator('a[href="' + hash + '"]');
  await tabTo(page, link);
  await settle(page, '.case-toc-mobile, .case-toc-desktop');
  await expectFocusRing(link, 'P3 link ' + hash);
  return link;
}

async function expectArticle(page: Page, locale: Locale, slug: Slug, hash = '') {
  const article = editorial.locales[locale].projectPages[slug];
  await expect(page).toHaveURL(articlePath(locale, slug) + hash);
  await expect(page.locator('html')).toHaveAttribute('lang', locale);
  await expect(page.locator('main article[data-project]')).toHaveAttribute('data-project', slug);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(article.header.title);
  await expect(page).toHaveTitle(article.metaTitle);
}

async function cardPosition(link: Locator) {
  return link.evaluate(element => ({
    scrollY,
    articleTop: element.closest('article')!.getBoundingClientRect().top,
    linkTop: element.getBoundingClientRect().top,
  }));
}

async function restoreCard(page: Page, info: Artifacts, name: string, link: Locator, before: Awaited<ReturnType<typeof cardPosition>>) {
  await expect(link).toBeFocused();
  await settle(page, '#projects a[data-card]');
  const after = await cardPosition(link);
  const delta = {
    scrollY: Math.abs(after.scrollY - before.scrollY),
    articleTop: Math.abs(after.articleTop - before.articleTop),
    linkTop: Math.abs(after.linkTop - before.linkTop),
  };
  await attach(info, name, { before, after, delta, url: page.url() });
  for (const [key, value] of Object.entries(delta)) expect(value, name + ' ' + key).toBeLessThanOrEqual(8);
}

async function anchorState(page: Page, info: Artifacts, step: string, locale: Locale, slug: Slug, hash: string) {
  const heading = page.locator('h2' + hash);
  await expectArticle(page, locale, slug, hash);
  await settle(page, 'h2' + hash + ', .case-toc-mobile');
  const toc = tocFor(page);
  const state = {
    url: page.url(), locale, title: await page.title(),
    heading: await heading.innerText(), geometry: await geometry(heading),
    tocOpen: await page.locator('.case-toc-mobile').getAttribute('open') !== null,
    current: await toc.locator('a[aria-current]').evaluateAll(links =>
      links.map(link => [link.getAttribute('href'), link.getAttribute('aria-current')])),
    focus: await page.evaluate(() => {
      const active = document.activeElement!;
      return { tag: active.tagName, id: active.id, href: active.getAttribute('href') };
    }),
  };
  await attach(info, step, state, page);
  const expectedHeading = editorial.locales[locale].projectPages[slug].sections.find(section => '#' + section.id === hash);
  expect(state.heading).toBe(expectedHeading?.title);
  expectInside(state.geometry, step + ' ' + hash);
  expect(state.tocOpen).toBe(false);
  expect(state.current).toEqual([[hash, 'location']]);
  // History traversal may restore the document focus instead of the original native fragment focus.
  if (step === 'P3 Enter') expect(state.focus.id).toBe(hash.slice(1));
  else if (state.focus.tag !== 'BODY') expect(state.focus.id).toBe(hash.slice(1));
}

async function traverse(page: Page, check: (step: string, source: boolean) => Promise<void>) {
  await page.goBack();
  await check('Back 1', true);
  await page.goForward();
  await check('Forward', false);
  await page.goBack();
  await check('Back 2', true);
}

async function readingPoint(page: Page, info: TestInfo, step: string, marker: Locator, captureDetails = false) {
  await settle(page, 'main .case-section, .case-toc-mobile');
  const headings = await geometry(page.locator('h2#evidence'));
  const point = await marker.evaluate((element, captureDetails) => {
    const headerBottom = document.querySelector('header[data-site-header], body > header')!.getBoundingClientRect().bottom;
    function readableLines(root: Element) {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      const lines = [];
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const text = node.textContent?.trim().replace(/\s+/g, ' ');
        const parent = node.parentElement!;
        if (!text || !parent.checkVisibility()) continue;
        const range = document.createRange();
        range.selectNodeContents(node);
        for (const [index, rect] of [...range.getClientRects()].entries()) {
          if (rect.width <= 0 || rect.height <= 0) continue;
          const hit = parent.contains(document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2));
          lines.push({
            text, index, top: rect.top - headerBottom, bottom: rect.bottom - headerBottom, left: rect.left,
            readable: rect.top >= headerBottom && rect.bottom <= innerHeight && hit,
            covered: Math.max(0, Math.min(rect.height, headerBottom - rect.top)),
          });
        }
      }
      return lines.sort((a, b) => a.top - b.top || a.left - b.left);
    }
    const lines = readableLines(element);
    const first = [...document.querySelectorAll('main .case-section')]
      .flatMap(readableLines).sort((a, b) => a.top - b.top || a.left - b.left).find(line => line.readable);
    const historyDetails = captureDetails ? {
      title: document.title,
      heading: document.querySelector('h2#evidence')!.textContent,
      pageshowPersisted: (window as HistoryTestWindow).portfolioTestPageShowPersisted,
      transcriptOpen: document.querySelector<HTMLDetailsElement>('[data-grit-video] details')?.open ?? null,
      tocOpen: document.querySelector<HTMLDetailsElement>('.case-toc-mobile')!.open,
      current: [...document.querySelectorAll('.case-toc-mobile a[aria-current], .case-toc-desktop a[aria-current]')]
        .filter(link => link.checkVisibility())
        .map(link => [link.getAttribute('href'), link.getAttribute('aria-current')]),
    } : undefined;
    const active = document.activeElement!;
    return {
      url: location.href, lang: document.documentElement.lang, scrollY, headerBottom, lines, first, historyDetails,
      focus: { tag: active.tagName, id: active.id, href: active.getAttribute('href') },
    };
  }, captureDetails);
  await attach(info, step, { ...point, headings }, page);
  return { ...point, headings };
}

function expectSameReadingPoint(actual: Awaited<ReturnType<typeof readingPoint>>, before: Awaited<ReturnType<typeof readingPoint>>) {
  const roundLine = <T extends { top: number; bottom: number; left: number; covered: number }>(line: T) => ({
    ...line, top: Math.round(line.top), bottom: Math.round(line.bottom),
    left: Math.round(line.left), covered: Math.round(line.covered),
  });
  expect(actual.url).toBe(before.url);
  expect(actual.lang).toBe(before.lang);
  expect(Math.round(actual.scrollY)).toBe(Math.round(before.scrollY));
  expect(actual.lines.map(roundLine)).toEqual(before.lines.map(roundLine));
  expect(actual.first && roundLine(actual.first)).toEqual(before.first && roundLine(before.first));
  expect(Math.round(actual.headings.rect.top - actual.headerBottom))
    .toBe(Math.round(before.headings.rect.top - before.headerBottom));
  expect(Math.round(actual.headings.rect.bottom - actual.headerBottom))
    .toBe(Math.round(before.headings.rect.bottom - before.headerBottom));
}

async function scrollToReadingPoint(page: Page, marker: Locator, inset: number) {
  const { rect, headerBottom, viewport } = await geometry(marker);
  await page.mouse.move(viewport.width / 2, viewport.height / 2);
  await page.mouse.wheel(0, Math.round(rect.top - headerBottom - inset));
}

for (const locale of locales) {
  test.describe(locale, () => {
    const home = homePath(locale);
    const translated = otherLocale(locale);
    const copy = editorial.locales[locale];
    for (const viewport of viewports) {
      const { width, height } = viewport;
      const touch = width < 768;
      test.describe(width + '×' + height, () => {
        test.use({ viewport, hasTouch: touch });
        for (const part of ['title', 'invitation'] as const) {
          test('QU03 Hero to banking ' + part + ' without locator scrolling', async ({ page }, info) => {
            const targets = width >= 1100 ? slugs.slice(0, 2) : [customer];
            for (const slug of targets) {
              await page.goto(home);
              await settle(page, '.hero a, #projects h3');
              const hero = page.locator('main .hero');
              const cta = hero.getByRole('link', { name: copy.hero.primaryCta, exact: true });
              const headings = await Promise.all(slugs.slice(0, 2).map(bank => geometry(cardLink(page, bank).locator('h3'))));
              await attach(info, slug + '-before-Hero', { headings, cta: await geometry(cta) });
              if (width === 1440 || width === 390) {
                for (const item of [hero.locator('h1'), hero.locator('.role'), hero.locator('.topics'), cta,
                  hero.getByRole('link', { name: copy.hero.secondaryCta, exact: true })]) {
                  expectInside(await geometry(item), await item.innerText());
                }
              }
              if (width === 390 && part === 'title') {
                const before = locale === 'vi' ? 6902 : 6884;
                const current = await page.evaluate(() => document.documentElement.scrollHeight);
                await attach(info, 'closed-home-height', { before, current, reductionPercent: (before - current) / before * 100 });
              }
              if (width === 1440) headings.forEach((heading, index) => expectInside(heading, slugs[index]));
              let heroButton = await geometry(cta);
              if (width === 320 && heroButton.rect.bottom > height) {
                // The design allows a user scroll to reach H6 at 320px before either activation.
                await page.mouse.move(width / 2, height / 2);
                await page.mouse.wheel(0, Math.ceil(heroButton.rect.bottom - height + 16));
                await settle(page, '.hero a');
                heroButton = await geometry(cta);
                await attach(info, slug + '-320-Hero-after-user-scroll', heroButton);
              }
              expectInside(heroButton, 'Hero project CTA');
              await activate(page, heroButton.point, touch);
              await expect(page).toHaveURL(home + '#projects');
              await settle(page, '#projects a[data-card], #projects h3, #projects .cta');
              const links = await Promise.all(targets.map(async target => {
                const link = cardLink(page, target);
                return {
                  target, link: await geometry(link), title: await geometry(link.locator('h3')),
                  invitation: await geometry(link.locator('#c-' + target)),
                };
              }));
              await attach(info, slug + '-after-Hero', links, page);
              for (const item of links) {
                expectInside(item.link, item.target + ' entire link');
                for (const name of ['title', 'invitation'] as const) {
                  expectInside(item[name], item.target + ' ' + name);
                  expect(item[name].rect.width).toBeGreaterThanOrEqual(44);
                  expect(item[name].rect.height).toBeGreaterThanOrEqual(44);
                }
              }
              const selected = cardLink(page, slug).locator(part === 'title' ? 'h3' : '#c-' + slug);
              await activate(page, await textPoint(selected), touch);
              await expectArticle(page, locale, slug);
            }
          });
        }
      });
    }

    for (const motion of ['no-preference', 'reduce'] as const) {
      test('QU05 H7 single links, accessible names and keyboard focus ' + motion, async ({ page }, info) => {
        await page.setViewportSize(viewports[0]);
        await page.emulateMedia({ reducedMotion: motion });
        await page.goto(home);
        const cards = page.locator('#projects article');
        await expect(cards).toHaveCount(3);
        for (const [index, slug] of slugs.entries()) {
          const card = cards.nth(index);
          const item = copy.projectsSection.items[slug];
          const link = card.locator('a[data-card="' + slug + '"]');
          const name = [item.title, item.summary, slug === 'grit-ai' ? copy.projectsSection.items[slug].question : '', item.ctaLabel]
            .filter(Boolean).join(' ');
          await expect(card.locator('a[href], button, [role="button"], [tabindex="0"]')).toHaveCount(1);
          await expect(link).toHaveAttribute('href', articlePath(locale, slug));
          await expect(link).toHaveAccessibleName(name);
          expect(await link.getAttribute('aria-label')).toBeNull();
          expect(await link.getAttribute('aria-labelledby')).toBeNull();
        }
        await tabTo(page, page.locator('.hero a[href="#projects"]'));
        await page.keyboard.press('Enter');
        await expect(page).toHaveURL(home + '#projects');
        await expect(page.locator('#projects')).toBeFocused();
        const order = [...slugs, slugs[1], slugs[0]];
        for (const [index, slug] of order.entries()) {
          await page.keyboard.press(index < slugs.length ? 'Tab' : 'Shift+Tab');
          const link = cardLink(page, slug);
          await expect(link).toBeFocused();
          await settle(page, '#projects a[data-card]');
          const measured = await geometry(link);
          await attach(info, 'focus-' + index, measured, page);
          await expectFocusRing(link, 'Keyboard focus ' + slug);
        }
        await page.keyboard.press('Enter');
        await expectArticle(page, locale, customer);
        await page.goBack();
        await expect(page).toHaveURL(home + '#projects');
        await expect(cardLink(page, customer)).toBeFocused();
      });
    }

    for (const [label, href, anchor, sentence] of skillEvidence[locale]) {
      test('H9 follows contract evidence ' + label, async ({ page }, info) => {
        await page.setViewportSize(viewports[0]);
        await page.goto(home);
        const link = page.locator('#skills').getByRole('link', { name: label, exact: true });
        await expect(link).toHaveAttribute('href', href);
        await link.click();
        await expect(page).toHaveURL(href.startsWith('#') ? home + href : href);
        await expect(page.locator('html')).toHaveAttribute('lang', locale);
        const proof = anchor === '#projects'
          ? page.locator('#projects > .lead')
          : page.locator('main section:has(> h2' + anchor + ') > p').first();
        await expect(proof).toHaveText(sentence);
        await settle(page, anchor + ', main .case-section > p');
        const measured = await geometry(proof);
        await attach(info, 'H9-evidence', { url: page.url(), anchor, sentence, measured }, page);
        expectInside(measured, 'H9 evidence paragraph');
      });
    }

    for (const slug of slugs.slice(1)) {
      test('QU03 P1 and history restore ' + slug, async ({ page }, info) => {
        await page.setViewportSize(viewports[2]);
        await page.emulateMedia({ reducedMotion: 'reduce' });
        const link = cardLink(page, slug);
        for (const route of ['P1', 'browser Back'] as const) {
          await page.goto(home + '#projects');
          await link.scrollIntoViewIfNeeded();
          await settle(page, '#projects a[data-card]');
          const before = await cardPosition(link);
          await link.click();
          await expectArticle(page, locale, slug);
          if (route === 'P1') {
            // P1 must retain the originating card after an in-article hash navigation.
            await focusTocLink(page, '#evidence');
            await page.keyboard.press('Enter');
            await expectArticle(page, locale, slug, '#evidence');
            const p1 = page.locator('a[data-back-to-projects]');
            await expect(p1).toHaveAttribute('href', home + '#projects');
            await p1.click();
            await expect(page).toHaveURL(home + '#projects');
            await restoreCard(page, info, 'P1', link, before);
          } else {
            await page.goBack();
            await expect(page).toHaveURL(home + '#projects');
            await restoreCard(page, info, 'Back 1', link, before);
            await page.goForward();
            await expectArticle(page, locale, slug);
            await page.goBack();
            await expect(page).toHaveURL(home + '#projects');
            await restoreCard(page, info, 'Back 2', link, before);
          }
        }
      });
    }

    // Cover both independent fragment entry routes at each requested width.
    for (const viewport of viewports) {
      for (const entry of ['deep link', 'P3 Enter'] as const) {
        test('QU04 #evidence ' + entry + ' at ' + viewport.width, async ({ page }, info) => {
          await page.setViewportSize(viewport);
          await page.emulateMedia({ reducedMotion: entry === 'deep link' ? 'no-preference' : 'reduce' });
          const hash = '#evidence';
          await page.goto(articlePath(locale, customer) + (entry === 'deep link' ? hash : ''));
          if (entry === 'P3 Enter') {
            await focusTocLink(page, hash);
            await page.keyboard.press('Enter');
          }
          await anchorState(page, info, entry, locale, customer, hash);
          const alternate = await pillGeometry(alternateLink(page, locale));
          await activate(page, alternate.point);
          await anchorState(page, info, 'Switch', translated, customer, hash);
          await traverse(page, (step, source) => anchorState(page, info, step, source ? locale : translated, customer, hash));
        });
      }
    }

    for (const motion of ['no-preference', 'reduce'] as const) {
      for (const timing of ['immediate', 'settled'] as const) {
        test('QU04 language switch after P3 Enter ' + timing + ' ' + motion, async ({ page, context }, info) => {
          await page.setViewportSize({ width: 390, height: 844 });
          await page.emulateMedia({ reducedMotion: motion });
          const events: unknown[] = [];
          page.on('console', message => {
            if (message.text().startsWith('QU04 ')) events.push(JSON.parse(message.text().slice(5)));
          });
          await page.addInitScript(() => {
            for (const type of ['keydown', 'click', 'hashchange', 'popstate']) {
              window.addEventListener(type, event => {
                if (event instanceof KeyboardEvent && event.key !== 'Enter') return;
                const alternate = document.querySelector('header a[hreflang]:not([aria-current="page"])');
                const target = event.target instanceof Element ? event.target.closest('a') : null;
                console.debug('QU04 ' + JSON.stringify({
                  event: type, timeOrigin: performance.timeOrigin, time: performance.now(),
                  url: location.href, alternate: alternate?.getAttribute('href'), target: target?.getAttribute('href'),
                  trusted: event.isTrusted,
                }));
              }, { capture: true, passive: true });
            }
          });
          try {
            const from = articlePath(locale, customer);
            const hash = '#evidence';
            await page.goto(from);
            const link = await focusTocLink(page, hash);
            const newTabActions: Parameters<Locator['click']>[0][] = [{ modifiers: ['Control'] }, { button: 'middle' }];
            for (const action of newTabActions) {
              const [tab] = await Promise.all([
                context.waitForEvent('page'),
                link.click(action),
              ]);
              await expect(tab).toHaveURL(from + hash);
              await tab.close();
              await page.bringToFront();
              await expect(page).toHaveURL(from);
              await expect(tocFor(page)).toHaveAttribute('open', '');
            }
            await tabTo(page, link);
            await page.keyboard.press('Shift+Tab');
            await page.keyboard.press('Tab');
            await expect(link).toBeFocused();
            const alternate = await pillGeometry(alternateLink(page, locale));
            await page.keyboard.press('Enter');
            if (new URL(page.url()).hash !== hash) await page.waitForURL(from + hash);
            if (timing === 'settled') await anchorState(page, info, 'P3 Enter', locale, customer, hash);
            // Use the measured sticky control immediately after the source URL changes.
            // Reading href or capturing the source here would introduce time for hashchange.
            await activate(page, alternate.point);
            await anchorState(page, info, 'Switch', translated, customer, hash);
            await traverse(page, (step, source) => anchorState(page, info, step, source ? locale : translated, customer, hash));
          } finally {
            await attach(info, 'observed-navigation-events', { timing, events });
          }
        });
      }
    }

    for (const viewport of [viewports[3], viewports[5]]) {
      test('QU04 keyboard switches locale from reading position at ' + viewport.width, async ({ page }, info) => {
        await page.setViewportSize(viewport);
        const hash = viewport.width === 1100 ? '#evidence' : '';
        const paragraph = page.locator('section:has(> h2#evidence) > p').first();
        await page.goto(articlePath(locale, customer) + hash);
        await settle(page, 'h2#evidence');
        await scrollToReadingPoint(page, paragraph, 66);
        await readingPoint(page, info, 'Before keyboard navigation', paragraph);
        await tabTo(page, alternateLink(page, locale));
        const before = await readingPoint(page, info, 'Immediately before Enter', paragraph);
        await page.keyboard.press('Enter');
        await expectArticle(page, translated, customer, hash);
        const switched = await readingPoint(page, info, 'Switch', paragraph);
        await traverse(page, async (step, source) => {
          await expectArticle(page, source ? locale : translated, customer, hash);
          const returned = await readingPoint(page, info, step, paragraph);
          expectSameReadingPoint(returned, source ? before : switched);
        });
      });
    }

    for (const slug of slugs) {
      const hashes = slug === 'grit-ai' ? ['#context', '#walkthrough', '#contribution', '#evidence']
        : ['#context', '#contribution', '#evidence'];
      for (const hash of hashes) {
        if (slug === customer && hash === '#evidence') continue; // Covered at all widths above.
        test('QU04 shared anchors ' + slug + hash, async ({ page }, info) => {
          for (const entry of ['direct', 'P3'] as const) {
            await page.setViewportSize(entry === 'direct' ? viewports[7] : viewports[2]);
            await page.goto(articlePath(locale, slug) + (entry === 'direct' ? hash : ''));
            if (entry === 'P3') {
              await focusTocLink(page, hash);
              await page.keyboard.press('Enter');
            }
            const artifacts: Artifacts = { attach: (name, options) => info.attach(entry + '-' + name, options) };
            await anchorState(page, artifacts, entry === 'P3' ? 'P3 Enter' : 'Direct', locale, slug, hash);
            const alternate = await pillGeometry(alternateLink(page, locale));
            await activate(page, alternate.point);
            await anchorState(page, artifacts, 'Switch', translated, slug, hash);
            await traverse(page, (step, source) =>
              anchorState(page, artifacts, step, source ? locale : translated, slug, hash));
          }
        });
      }
    }
  });
}

test.describe('QU04 history reading position', () => {
  test.describe('VI 360×800 no hash', () => {
    test.use({ viewport: { width: 360, height: 800 }, hasTouch: true });
    for (const motion of ['no-preference', 'reduce'] as const) {
      test('touch and restore both Back entries ' + motion, async ({ page }, info) => {
        await page.emulateMedia({ reducedMotion: motion });
        await page.goto(articlePath('vi', customer));
        await settle(page, 'h2#evidence');
        const heading = page.locator('h2#evidence');
        const paragraph = page.locator('section:has(> h2#evidence) > p').first();
        await scrollToReadingPoint(page, heading, 66);
        const before = await readingPoint(page, info, 'Before switch VI', paragraph);
        expectInside(before.headings, 'VI no-hash evidence heading');
        expect(before.lines.some(line => line.readable)).toBe(true);
        const alternate = await pillGeometry(alternateLink(page, 'vi'));
        await activate(page, alternate.point, true);
        await expectArticle(page, 'en', customer);
        const switched = await readingPoint(page, info, 'Switch EN', paragraph);
        await traverse(page, async (step, source) => {
          await expectArticle(page, source ? 'vi' : 'en', customer);
          const returned = await readingPoint(page, info, step, paragraph);
          expectSameReadingPoint(returned, source ? before : switched);
        });
      });
    }
  });

  for (const entry of ['direct', 'P3'] as const) {
    for (const motion of ['no-preference', 'reduce'] as const) {
      test('EN 1440×900 inside diagram ' + entry + ' ' + motion, async ({ page }, info) => {
        await page.setViewportSize({ width: 1440, height: 900 });
        await page.emulateMedia({ reducedMotion: motion });
        const hash = '#evidence';
        await page.goto(articlePath('en', customer) + (entry === 'direct' ? hash : ''));
        if (entry === 'P3') {
          await focusTocLink(page, hash);
          await page.keyboard.press('Enter');
        }
        await anchorState(page, info, entry === 'P3' ? 'P3 Enter' : 'Direct', 'en', customer, hash);
        const diagramLabel = (locale: Locale) => page.locator('figure.customer .map')
          .getByText(locale === 'en' ? 'Loan registration' : 'Đăng ký vay', { exact: true });
        await scrollToReadingPoint(page, diagramLabel('en'), 56);
        const before = await readingPoint(page, info, 'Before switch EN', diagramLabel('en'));
        expect(before.headings.rect.top).toBeLessThan(before.headerBottom);
        expect(before.lines.some(line => line.readable && line.text === 'Loan registration')).toBe(true);
        expect(before.first).toBeDefined();
        const alternate = await pillGeometry(alternateLink(page, 'en'));
        await activate(page, alternate.point);
        await expectArticle(page, 'vi', customer, hash);
        const switched = await readingPoint(page, info, 'Switch VI', diagramLabel('vi'));
        await traverse(page, async (step, source) => {
          const locale = source ? 'en' : 'vi';
          await expectArticle(page, locale, customer, hash);
          const returned = await readingPoint(page, info, step, diagramLabel(locale));
          expectSameReadingPoint(returned, source ? before : switched);
        });
      });
    }
  }
});

type DetailsHistoryCase = {
  slug: Slug;
  viewport: typeof viewports[number];
  hash: string;
  summaryKey: 'touch' | 'Enter' | 'Space';
  state: 'open' | 'closed' | 'reclosed';
  session04?: boolean;
  freshEntry?: boolean;
};

const detailsHistoryCases: DetailsHistoryCase[] = [
  { slug: 'grit-ai', viewport: viewports[1], hash: '#walkthrough', summaryKey: 'touch', state: 'open', freshEntry: true },
  { slug: 'grit-ai', viewport: viewports[2], hash: '#evidence', summaryKey: 'Enter', state: 'open' },
  { slug: 'grit-ai', viewport: viewports[7], hash: '', summaryKey: 'Space', state: 'open' },
  { slug: 'grit-ai', viewport: viewports[2], hash: '#walkthrough', summaryKey: 'Space', state: 'open', session04: true },
  { slug: 'grit-ai', viewport: viewports[1], hash: '#evidence', summaryKey: 'Enter', state: 'reclosed' },
  { slug: 'grit-ai', viewport: viewports[2], hash: '#evidence', summaryKey: 'touch', state: 'closed' },
  { slug: customer, viewport: viewports[0], hash: '', summaryKey: 'touch', state: 'open' },
  { slug: customer, viewport: viewports[1], hash: '', summaryKey: 'Enter', state: 'open', freshEntry: true },
  { slug: customer, viewport: viewports[2], hash: '', summaryKey: 'Space', state: 'open' },
  { slug: customer, viewport: viewports[1], hash: '', summaryKey: 'touch', state: 'closed' },
];

type HistoryTestWindow = Window & { portfolioTestPageShowPersisted?: boolean };

test.describe('QU04 Q2 Q8 P1-SS09-01 details history', () => {
  for (const scenario of detailsHistoryCases) {
    const { slug, viewport, hash, summaryKey, state, session04, freshEntry } = scenario;
    const hasTranscript = slug === 'grit-ai';
    const touch = summaryKey === 'touch';
    const entry = hash || 'no hash';
    const target = session04 ? 'session 04' : 'evidence heading';

    test.describe([slug, viewport.width + '×' + viewport.height, entry, target, state, summaryKey,
      'bfcache disabled'].join(' · '), () => {
      test.use({ viewport, hasTouch: touch });

      for (const locale of locales) {
        for (const motion of ['no-preference', 'reduce'] as const) {
          test(locale + ' → ' + otherLocale(locale) + ' · ' + motion, async ({ page }, info) => {
            const translated = otherLocale(locale);
            const from = articlePath(locale, slug) + hash;
            const detailsSelector = hasTranscript ? '[data-grit-video] details' : '.case-toc-mobile';
            const details = page.locator(detailsSelector);
            const summary = details.locator('summary');
            const toggle = () => touch ? summary.tap() : summary.press(summaryKey);
            const heading = page.locator('h2#evidence');
            const evidenceParagraph = page.locator('section:has(> h2#evidence) > p').first();
            const section04 = (language: Locale) => page.locator('.transcript .session').filter({
              has: page.getByText(editorial.locales[language].projectPages['grit-ai'].walkthrough.sessionLabel + ' 04',
                { exact: true }),
            });
            const marker = (language: Locale) =>
              session04 ? section04(language).locator('p').first() : evidenceParagraph;

            await page.addInitScript(() => {
              window.addEventListener('pageshow', event => {
                (window as HistoryTestWindow).portfolioTestPageShowPersisted = event.persisted;
              });
            });
            await page.emulateMedia({ reducedMotion: motion });
            await page.goto(from);
            await expect(details).toHaveJSProperty('open', false);
            if (state !== 'closed') {
              await toggle();
              await expect(details).toHaveJSProperty('open', true);
            }
            if (state === 'reclosed') {
              await toggle();
              await expect(details).toHaveJSProperty('open', false);
            }

            const alternate = alternateLink(page, locale);
            // Put keyboard focus on the sticky link before the reader's final scroll.
            if (!touch) await tabTo(page, alternate);
            const scrollTarget = session04 ? section04(locale).locator('h3') : heading;
            await settle(page, detailsSelector + ', main .case-section');
            const targetY = session04 ? 120 : 130;
            const placement = await geometry(scrollTarget);
            await scrollToReadingPoint(page, scrollTarget, targetY - placement.headerBottom);

            const read = async (step: string, language: Locale, open: boolean) => {
              await expectArticle(page, language, slug, hash);
              const point = await readingPoint(page, info, step, marker(language), true);
              const history = point.historyDetails!;
              expect(history.transcriptOpen, step + ' transcript.open').toBe(hasTranscript ? open : null);
              expect(history.tocOpen, step + ' toc.open').toBe(!hasTranscript && open);
              expect(typeof history.pageshowPersisted, step + ' pageshow observed').toBe('boolean');
              expect(history.pageshowPersisted, step + ' without bfcache').toBe(false);
              return point;
            };

            const open = state === 'open';
            const before = await read('Before switch', locale, open);
            expect(before.lines[0]?.readable, 'first line below the header').toBe(true);
            if (!session04) {
              expectInside(before.headings, 'source evidence heading');
              expect(Math.abs(before.headings.rect.top - targetY)).toBeLessThanOrEqual(2);
            }
            if (touch) {
              await activate(page, (await pillGeometry(alternate)).point, true);
            } else {
              await expect(alternate).toBeFocused();
              await page.keyboard.press('Enter');
            }

            const switched = await read('Switch', translated, false);
            await traverse(page, async (step, source) => {
              const returned = await read(step, source ? locale : translated, source && open);
              // The H2 is the source reading target, or the destination of an #evidence link.
            if (!session04 && (source || hash === '#evidence')) {
              expectInside(returned.headings, step + ' evidence heading');
            }
            expectSameReadingPoint(returned, source ? before : switched);
            });

            if (freshEntry) {
              const shared = await page.context().newPage();
              try {
                await shared.goto(from);
                await expectArticle(shared, locale, slug, hash);
                await expect(shared.locator(detailsSelector)).toHaveJSProperty('open', false);
              } finally {
                await shared.close();
              }
              await page.reload();
              await expectArticle(page, locale, slug, hash);
              await expect(details).toHaveJSProperty('open', false);
            }
          });
        }
      }
    });
  }
});

test.describe('QU04 Q2 Q8 P1-SS09-03 GRIT.AI fragment history', () => {
  type ReplaceStateCall = {
    seq: number;
    phase: string;
    beforeHref: string;
    beforeHash: string;
    beforeEntryKey: string | null;
    urlArg: string | null;
    hasTranscriptKey: boolean;
    transcriptVal: boolean | undefined;
    inHashchange: boolean;
    inPopstate: boolean;
    afterHref: string;
    afterHash: string;
    afterEntryKey: string | null;
  };
  type HistoryWindow = typeof window & {
    __replaceStateLog: ReplaceStateCall[];
    __markReplaceState: (phase: string) => number;
  };

  for (const { viewport, hash } of [
    { viewport: { width: 1440, height: 900 }, hash: '#evidence' },
    { viewport: { width: 390, height: 844 }, hash: '' },
  ]) {
    const touch = viewport.width < 1100;
    test.describe([viewport.width + '×' + viewport.height, hash || 'no hash'].join(' · '), () => {
      test.use({ viewport, hasTouch: touch });

      for (const locale of locales) {
        for (const motion of ['no-preference', 'reduce'] as const) {
          test(locale + ' · ' + motion, async ({ page, browserName }, info) => {
            const slug = 'grit-ai';
            const transcript = page.locator('[data-grit-video] details[data-history-key="grit-transcript"]');
            const transcriptSummary = transcript.locator('summary');
            const toc = tocFor(page);
            const tocSummary = toc.locator('summary');
            const walkthrough = toc.locator('a[href="#walkthrough"]');
            const evidence = toc.locator('a[href="#evidence"]');
            const walkthroughHeading = page.locator('h2#walkthrough');
            const evidenceHeading = page.locator('h2#evidence');
            const sourceMarker = hash ? evidenceHeading : tocSummary;
            const activateControl = (control: Locator) => touch ? control.tap() : control.click();

            await page.addInitScript(() => {
              const historyWindow = window as HistoryWindow;
              const getEntryKey = () =>
                (window as unknown as { navigation?: { currentEntry?: { key?: string } } }).navigation?.currentEntry?.key ?? null;
              const log: ReplaceStateCall[] = [];
              let seq = 0;
              let phase = 'Entry';
              let hashchange: Event | undefined;
              let popstate: Event | undefined;
              historyWindow.__replaceStateLog = log;
              historyWindow.__markReplaceState = nextPhase => {
                phase = nextPhase;
                return seq;
              };
              window.addEventListener('hashchange', event => { hashchange = event; }, true);
              window.addEventListener('popstate', event => { popstate = event; }, true);

              const orig = history.replaceState;
              history.replaceState = function (this: History, ...args: Parameters<History['replaceState']>) {
                const panels = args[0]?.openDetails;
                const entry: ReplaceStateCall = {
                  seq: ++seq,
                  phase,
                  beforeHref: location.href,
                  beforeHash: location.hash,
                  beforeEntryKey: getEntryKey(),
                  urlArg: args[2] == null ? null : String(args[2]),
                  hasTranscriptKey: Object.hasOwn(panels ?? {}, 'grit-transcript'),
                  transcriptVal: panels?.['grit-transcript'],
                  // eventPhase resets after dispatch, including handlers registered after the spy.
                  inHashchange: !!hashchange && hashchange.eventPhase !== Event.NONE,
                  inPopstate: !!popstate && popstate.eventPhase !== Event.NONE,
                  afterHref: '',
                  afterHash: '',
                  afterEntryKey: null,
                };
                log.push(entry);
                const result = orig.apply(this, args);
                entry.afterHref = location.href;
                entry.afterHash = location.hash;
                entry.afterEntryKey = getEntryKey();
                return result;
              };
            });

            const markReplaceState = (phase: string) =>
              page.evaluate(phase => (window as HistoryWindow).__markReplaceState(phase), phase);
            const readReplaceStateSince = (cursor: number) => page.evaluate(cursor => {
              const log = (window as HistoryWindow).__replaceStateLog;
              return { calls: log.filter(call => call.seq > cursor), lastSeq: log.at(-1)?.seq ?? 0 };
            }, cursor);

            const read = async (step: string, fragment: string, marker: Locator) => {
              await expectArticle(page, locale, slug, fragment);
              await settle(page, 'main .case-section, .case-toc-mobile, [data-history-key="grit-transcript"]');
              const measured = await geometry(marker);
              const state = await transcript.evaluate((panel: HTMLDetailsElement) => {
                const panels = history.state?.openDetails;
                const focus = document.activeElement!;
                // A visible summary can still sit inside another closed details element.
                const summary = focus.closest('summary');
                const isDirectSummary = Boolean(
                  summary && summary === summary.parentElement?.querySelector(':scope > summary')
                );
                const focusContainer = isDirectSummary ? summary!.parentElement?.parentElement : focus;
                const focusInHiddenDetails = Boolean(focusContainer?.closest('details:not([open])'));
                return {
                  transcriptOpen: panel.open,
                  hasTranscriptKey: Object.hasOwn(panels ?? {}, 'grit-transcript'),
                  storedTranscript: panels?.['grit-transcript'] as boolean | undefined,
                  focus: { tag: focus.tagName, id: focus.id, text: focus.tagName === 'SUMMARY' ? focus.textContent : null },
                  focusInHiddenDetails,
                };
              });
              const point = { ...state, measured, text: await marker.innerText() };
              await attach(info, step, { url: page.url(), locale, ...point }, page);
              return point;
            };

            type ReadingPoint = Awaited<ReturnType<typeof read>>;
            const expectRestoredPoint = (returned: ReadingPoint, expected: ReadingPoint, step: string) => {
              expect(returned.text, step + ' reading target').toBe(expected.text);
              expect(Math.round(returned.measured.scrollY), step + ' scrollY')
                .toBe(Math.round(expected.measured.scrollY));
              for (const edge of ['top', 'bottom'] as const) {
                expect(Math.round(returned.measured.rect[edge] - returned.measured.headerBottom), step + ' ' + edge)
                  .toBe(Math.round(expected.measured.rect[edge] - expected.measured.headerBottom));
              }
              expect(returned.focusInHiddenDetails, step + ' focus not trapped in closed details').toBe(false);
            };

            await page.emulateMedia({ reducedMotion: motion });
            for (const explicitClosed of [false, true]) {
              await test.step(explicitClosed ? 'Stored false' : 'Missing transcript key', async () => {
                // Enter a fresh document for the control after both Back traversals in the first run.
                if (explicitClosed) await page.goto('about:blank');
                const label = explicitClosed ? 'Stored false' : 'Missing key';
                await page.goto(articlePath(locale, slug) + hash);
                await expect(transcriptSummary).toHaveText(
                  editorial.locales[locale].projectPages[slug].walkthrough.transcriptToggleLabel);
                const initial = await read(label + ' · Entry', hash, sourceMarker);
                expect(initial.transcriptOpen).toBe(false);
                expect(initial.hasTranscriptKey).toBe(false);

                if (explicitClosed) {
                  await activateControl(transcriptSummary);
                  await expect.poll(() => page.evaluate(() => history.state?.openDetails?.['grit-transcript'])).toBe(true);
                  await activateControl(transcriptSummary);
                  await expect.poll(() => page.evaluate(() => history.state?.openDetails?.['grit-transcript'])).toBe(false);
                  if (hash) {
                    await settle(page, 'h2#evidence');
                    await scrollToReadingPoint(page, sourceMarker, initial.measured.rect.top - initial.measured.headerBottom);
                  }
                }

                if (touch) {
                  await activateControl(tocSummary);
                  await expect(toc).toHaveJSProperty('open', true);
                }
                // Prepare the link for activation before taking the departing entry's reading position.
                await walkthrough.scrollIntoViewIfNeeded();
                const before = await read(label + ' · Before P3', hash, sourceMarker);
                const sourceEntryKey = await page.evaluate(() =>
                  (window as unknown as { navigation?: { currentEntry?: { key?: string } } }).navigation?.currentEntry?.key ?? null
                );
                if (browserName === 'chromium') {
                  expect(sourceEntryKey, label + ' source navigation entry key').toBeTruthy();
                }
                const isForbiddenSourceOpenWrite = (call: ReplaceStateCall) =>
                  call.transcriptVal === true && (
                    (sourceEntryKey !== null && (call.beforeEntryKey === sourceEntryKey || call.afterEntryKey === sourceEntryKey)) ||
                    call.phase.startsWith(label + ' · Back') ||
                    call.beforeHash === hash ||
                    call.afterHash === hash
                  );
                expect(before.transcriptOpen).toBe(false);
                expect(before.hasTranscriptKey).toBe(explicitClosed);
                expect(before.storedTranscript).toBe(explicitClosed ? false : undefined);
                if (hash) expectInside(before.measured, 'source evidence heading');

                await activateControl(walkthrough);
                await expectArticle(page, locale, slug, '#walkthrough');
                await expect(page.locator('.case-toc-mobile')).toHaveJSProperty('open', false);
                await expect(transcript).toHaveJSProperty('open', false);
                await settle(page, 'h2#walkthrough');
                expectInside(await geometry(walkthroughHeading), 'P3 walkthrough heading');

                await activateControl(transcriptSummary);
                const opened = await read(label + ' · Before Back', '#walkthrough', transcriptSummary);
                expect(opened.transcriptOpen).toBe(true);
                expect(opened.storedTranscript).toBe(true);

                let cursor = await markReplaceState(label + ' · Back 1');
                const traverseStartSeq = cursor;
                await traverse(page, async (step, source) => {
                  const fragment = source ? hash : '#walkthrough';
                  const expected = source ? before : opened;
                  const returned = await read(label + ' · ' + step, fragment, source ? sourceMarker : transcriptSummary);
                  const since = cursor;
                  const { calls, lastSeq } = await readReplaceStateSince(cursor);
                  cursor = lastSeq;
                  const openWrites = calls.filter(call => call.transcriptVal === true);
                  await attach(info, label + ' · ' + step + ' · replaceState', {
                    since, lastSeq, sourceHash: hash, calls, openWrites,
                  });
                  expect(returned.transcriptOpen, step + ' transcript.open').toBe(!source);
                  if (source) {
                    expect(openWrites, step + ' wrote an open transcript during Back').toHaveLength(0);
                    expect(returned.storedTranscript, step + ' stored transcript').not.toBe(true);
                    if (hash) expectInside(returned.measured, step + ' evidence heading');
                  } else {
                    expect(returned.storedTranscript, step + ' stored transcript').toBe(true);
                    const lateOpenWrites = calls.filter(isForbiddenSourceOpenWrite);
                    expect(lateOpenWrites, step + ' caught late open transcript write to source or during Back').toHaveLength(0);
                  }

                  expectRestoredPoint(returned, expected, step);

                  if (step !== 'Back 2') {
                    await markReplaceState(label + ' · ' + (source ? 'Forward' : 'Back 2'));
                  }
                });
                const { calls: allTraverseCalls } = await readReplaceStateSince(traverseStartSeq);
                const lateBackOpenWrites = allTraverseCalls.filter(isForbiddenSourceOpenWrite);
                await attach(info, label + ' · Traverse summary · replaceState', {
                  traverseStartSeq, sourceHash: hash, sourceEntryKey, totalCalls: allTraverseCalls.length, lateBackOpenWrites,
                });
                expect(lateBackOpenWrites, label + ' wrote an open transcript to source or during Back').toHaveLength(0);
              });
            }

            await test.step('New fragment keeps open transcript', async () => {
              const label = 'New fragment';
              const session04 = transcript.getByRole('heading', {
                level: 3,
                name: editorial.locales[locale].projectPages[slug].walkthrough.sessionLabel + ' 04',
                exact: true,
              });
              const sourceMarkerNew = touch ? tocSummary : session04;
              await page.goto('about:blank');
              await page.goto(articlePath(locale, slug) + '#walkthrough');
              await expect(transcript).toHaveJSProperty('open', false);

              await activateControl(transcriptSummary);
              await expect(transcript).toHaveJSProperty('open', true);
              await expect.poll(() => page.evaluate(() => history.state?.openDetails?.['grit-transcript'])).toBe(true);
              if (touch) {
                await activateControl(tocSummary);
                await expect(toc).toHaveJSProperty('open', true);
              } else {
                await settle(page, 'h2#walkthrough, [data-history-key="grit-transcript"]');
                await scrollToReadingPoint(page, session04, 48);
                await settle(page, 'h2#walkthrough, [data-history-key="grit-transcript"]');
                const heading = await geometry(walkthroughHeading);
                expect(heading.rect.bottom, 'walkthrough heading above the reading point')
                  .toBeLessThan(heading.headerBottom);
              }

              await evidence.scrollIntoViewIfNeeded();
              const before = await read(label + ' · Before P3', '#walkthrough', sourceMarkerNew);
              await activateControl(evidence);
              const arrived = await read(label + ' · Entry', '#evidence', evidenceHeading);
              expect(before.measured.rect.top, 'source marker below header')
                .toBeGreaterThanOrEqual(before.measured.headerBottom);
              expect(before.measured.rect.bottom, 'source marker in viewport')
                .toBeLessThanOrEqual(before.measured.viewport.height);
              expect(arrived.transcriptOpen).toBe(true);
              expect(arrived.storedTranscript).toBe(true);
              expect(arrived.focusInHiddenDetails, label + ' focus not trapped in closed details').toBe(false);
              if (touch) await expect(toc).toHaveJSProperty('open', false);
              expectInside(arrived.measured, 'new fragment evidence heading');

              await traverse(page, async (step, source) => {
                const fragment = source ? '#walkthrough' : '#evidence';
                const expected = source ? before : arrived;
                const returned = await read(label + ' · ' + step, fragment, source ? sourceMarkerNew : evidenceHeading);
                expect(returned.transcriptOpen, step + ' transcript.open').toBe(true);
                expect(returned.storedTranscript, step + ' stored transcript').toBe(true);
                expectRestoredPoint(returned, expected, step);
                if (!source) expectInside(returned.measured, step + ' evidence heading');
              });
            });

            if (!touch) {
              await test.step('Scrolled fragment Back restores reading point', async () => {
                const label = 'Scrolled fragment';
                await page.goto('about:blank');
                await page.goto(articlePath(locale, slug) + '#evidence');
                await settle(page, 'h2#evidence');
                const anchored = await geometry(evidenceHeading);
                expectInside(anchored, 'initial evidence heading');
                await page.evaluate(() => window.scrollBy({ top: -97, behavior: 'instant' }));
                await walkthrough.scrollIntoViewIfNeeded();
                const before = await read(label + ' · Before P3', '#evidence', evidenceHeading);
                await activateControl(walkthrough);
                const arrived = await read(label + ' · Entry', '#walkthrough', walkthroughHeading);
                expect(Math.round(anchored.scrollY - before.measured.scrollY), 'scroll above evidence anchor').toBe(97);
                expectInside(before.measured, 'scrolled source evidence heading');
                expect(before.transcriptOpen).toBe(false);
                expect(arrived.transcriptOpen).toBe(false);
                expect(arrived.focusInHiddenDetails).toBe(false);
                expectInside(arrived.measured, 'scrolled fragment walkthrough heading');

                await traverse(page, async (step, source) => {
                  const expected = source ? before : arrived;
                  const returned = await read(label + ' · ' + step, source ? '#evidence' : '#walkthrough',
                    source ? evidenceHeading : walkthroughHeading);
                  expect(returned.transcriptOpen, step + ' transcript.open').toBe(false);
                  expectRestoredPoint(returned, expected, step);
                  expectInside(returned.measured, step + (source ? ' evidence heading' : ' walkthrough heading'));
                });
              });
            }

            await test.step('Same hash keeps open transcript', async () => {
              await page.goto('about:blank');
              await page.goto(articlePath(locale, slug) + '#walkthrough');
              await activateControl(transcriptSummary);
              await expect(transcript).toHaveJSProperty('open', true);
              await expect.poll(() => page.evaluate(() => history.state?.openDetails?.['grit-transcript'])).toBe(true);
              if (touch) {
                await activateControl(tocSummary);
                await expect(toc).toHaveJSProperty('open', true);
              }

              await walkthrough.scrollIntoViewIfNeeded();
              await activateControl(walkthrough);
              const returned = await read('Same hash · Entry', '#walkthrough', walkthroughHeading);
              expect(returned.transcriptOpen).toBe(true);
              expect(returned.storedTranscript).toBe(true);
              if (touch) await expect(toc).toHaveJSProperty('open', false);
              expect(returned.focusInHiddenDetails).toBe(false);
              expectInside(returned.measured, 'same hash walkthrough heading');
            });
          });
        }
      }
    });
  }
});

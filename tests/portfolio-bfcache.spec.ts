import { expect, test, type Locator, type Page, type TestInfo } from '@playwright/test';
import editorial from '../docs/editorial-pack.json' with { type: 'json' };


test.use({ launchOptions: { ignoreDefaultArgs: ['--disable-back-forward-cache'] } });

const locales = ['vi', 'en'] as const;
const motions = ['no-preference', 'reduce'] as const;
const customer = 'mobile-customer-app';
type Locale = typeof locales[number];
type Slug = typeof customer | 'grit-ai';

const homePath = (locale: Locale) => locale === 'vi' ? '/vi/' : '/';
const otherLocale = (locale: Locale) => locale === 'vi' ? 'en' : 'vi';
const articlePath = (locale: Locale, slug: Slug) => homePath(locale) + 'projects/' + slug + '/';
const alternateLink = (page: Page, locale: Locale) => page.locator('header[data-site-header], body > header').locator('a[hreflang="' + otherLocale(locale) + '"]');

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


async function attach(info: TestInfo, name: string, data: unknown, page?: Page) {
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


async function expectArticle(page: Page, locale: Locale, slug: Slug, hash = '') {
  const article = editorial.locales[locale].projectPages[slug];
  await expect(page).toHaveURL(articlePath(locale, slug) + hash);
  await expect(page.locator('html')).toHaveAttribute('lang', locale);
  await expect(page.locator('main article[data-project]')).toHaveAttribute('data-project', slug);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(article.header.title);
  await expect(page).toHaveTitle(article.metaTitle);
}


async function traverse(page: Page, check: (step: string, source: boolean) => Promise<void>) {
  await page.goBack();
  await check('Back 1', true);
  await page.goForward();
  await check('Forward', false);
  await page.goBack();
  await check('Back 2', true);
}


async function readingPoint(page: Page, marker: Locator) {
  await settle(page, 'main .case-section, .case-toc-mobile');
  const headings = await geometry(page.locator('h2#evidence'));
  const point = await marker.evaluate(element => {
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
    const activeToc = matchMedia('(min-width: 1100px)').matches ? '.case-toc-desktop' : '.case-toc-mobile';
    const lines = readableLines(element);
    const first = [...document.querySelectorAll('main .case-section')]
      .flatMap(readableLines).sort((a, b) => a.top - b.top || a.left - b.left).find(line => line.readable);
    const historyDetails = {
      title: document.title,
      heading: document.querySelector('h2#evidence')!.textContent,
      pageshowPersisted: (window as HistoryTestWindow).portfolioTestPageShowPersisted,
      transcriptOpen: document.querySelector<HTMLDetailsElement>('[data-grit-video] details')?.open ?? null,
      tocOpen: document.querySelector<HTMLDetailsElement>('.case-toc-mobile')!.open,
      current: [...document.querySelectorAll(activeToc + ' a[aria-current]')]
        .map(link => [link.getAttribute('href'), link.getAttribute('aria-current')]),
    };
    const active = document.activeElement!;
    return {
      url: location.href, lang: document.documentElement.lang, scrollY, headerBottom, lines, first, ...historyDetails,
      focus: { tag: active.tagName, id: active.id, href: active.getAttribute('href') },
    };
  });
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


type HistoryTestWindow = Window & { portfolioTestPageShowPersisted?: boolean };
type PanelState = { transcriptOpen: boolean | null; tocOpen: boolean; session04?: boolean; headingIsTarget?: boolean };

async function observePageshow(page: Page) {
  await page.addInitScript(() => {
    window.addEventListener('pageshow', event => {
      (window as HistoryTestWindow).portfolioTestPageShowPersisted = event.persisted;
    });
  });
}

function session04Section(page: Page, locale: Locale) {
  const label = editorial.locales[locale].projectPages['grit-ai'].walkthrough.sessionLabel;
  return page.locator('.transcript .session').filter({
    has: page.getByText(label + ' 04', { exact: true }),
  });
}

function detailsReader(page: Page, info: TestInfo, slug: Slug, hash: string) {
  return async (step: string, locale: Locale, state: PanelState, capture = true) => {
    await expectArticle(page, locale, slug, hash);
    const marker = state.session04 ? session04Section(page, locale).locator('p').first()
      : page.locator('section:has(> h2#evidence) > p').first();
    const point = await readingPoint(page, marker);
    info.annotations.push({ type: 'pageshow.persisted', description: step + ' · ' + point.pageshowPersisted });
    if (capture) await attach(info, step, point, page);

    expect(typeof point.pageshowPersisted, step + ' pageshow observed').toBe('boolean');
    expect(point.transcriptOpen, step + ' transcript.open').toBe(state.transcriptOpen);
    expect(point.tocOpen, step + ' toc.open').toBe(state.tocOpen);
    if (state.session04) {
      expect(point.lines[0]?.readable, step + ' Session 04 first line below the header').toBe(true);
    } else if (state.headingIsTarget !== false) {
      expectInside(point.headings, step + ' evidence heading');
    }
    if ((state.session04 || state.headingIsTarget !== false) &&
        point.headings.rect.top + point.scrollY > point.headerBottom) {
      expect(point.scrollY, step + ' scrollY at reading point').toBeGreaterThan(0);
    }
    if (slug === customer && hash === '#evidence') {
      expect(point.current, step + ' P3 current section').toEqual([[hash, 'location']]);
    }
    return point;
  };
}

type TranscriptHistoryCase = {
  slug: Slug;
  viewport: { width: number; height: number };
  hash: string;
  summaryKey: 'touch' | 'Enter' | 'Space';
  open: boolean;
  session04?: boolean;
};

const mobile = { width: 390, height: 844 };
const desktop = { width: 1440, height: 900 };
const detailsHistoryCases: TranscriptHistoryCase[] = [
  { slug: 'grit-ai', viewport: { width: 360, height: 800 }, hash: '#walkthrough', summaryKey: 'touch', open: true },
  { slug: customer, viewport: { width: 360, height: 800 }, hash: '', summaryKey: 'Enter', open: true },
];
const mixedCacheCases: TranscriptHistoryCase[] = [mobile, desktop].flatMap(viewport => [
  ...(['touch', 'Enter'] as const).flatMap(summaryKey => [true, false].map(open => ({
    slug: 'grit-ai' as const, viewport, hash: '#evidence', summaryKey, open,
  }))),
  { slug: 'grit-ai', viewport, hash: '#evidence', summaryKey: 'Space', open: true, session04: true },
]);

for (const [group, cases] of [
  ['P1-SS09-01', detailsHistoryCases],
  ['P1-SS09-01 P1-SS09-02', mixedCacheCases],
] as const) {
  for (const { slug, viewport, hash, summaryKey, open, session04 } of cases) {
    const touch = summaryKey === 'touch';
    const size = viewport.width + '×' + viewport.height;
    const readingTarget = session04 ? 'Session 04' : 'evidence heading';
    const title = [group, slug, size, hash || 'no hash', readingTarget, open ? 'open' : 'closed', summaryKey];

    test.describe(title.join(' · '), () => {
      test.use({ viewport, hasTouch: touch });
      for (const locale of locales) {
        for (const motion of motions) {
          const translated = otherLocale(locale);
          test(locale + ' → ' + translated + ' · ' + motion, async ({ page }, info) => {
            const hasTranscript = slug === 'grit-ai';
            const details = page.locator(hasTranscript ? '[data-grit-video] details' : '.case-toc-mobile');
            const summary = details.locator('summary');
            const heading = page.locator('h2#evidence');
            const read = detailsReader(page, info, slug, hash);

            await observePageshow(page);
            await page.emulateMedia({ reducedMotion: motion });
            await page.goto(articlePath(locale, slug) + hash);
            await expect(details).toHaveJSProperty('open', false);
            if (open) {
              if (touch) await summary.tap();
              else await summary.press(summaryKey);
              await expect(details).toHaveJSProperty('open', true);
            }

            const alternate = alternateLink(page, locale);
            if (!touch) await tabTo(page, alternate);
            const scrollTarget = session04 ? session04Section(page, locale).locator('h3') : heading;
            await settle(page, 'main .case-section, .case-toc-mobile');
            const targetY = session04 ? 120 : 130;
            const placement = await geometry(scrollTarget);
            await scrollToReadingPoint(page, scrollTarget, targetY - placement.headerBottom);

            const sourceState = { transcriptOpen: hasTranscript ? open : null, tocOpen: !hasTranscript && open, session04 };
            // The legacy destinations are the article top or the walkthrough in the translation.
            const translatedState = {
              transcriptOpen: hasTranscript ? false : null, tocOpen: false, headingIsTarget: hash === '#evidence',
            };
            const before = await read('Before switch', locale, sourceState);
            expect(before.lines[0]?.readable, 'first line below the header').toBe(true);
            if (!session04) expect(Math.abs(before.headings.rect.top - targetY)).toBeLessThanOrEqual(2);

            if (touch) {
              const { point } = await pillGeometry(alternate);
              await page.touchscreen.tap(point.x, point.y);
            } else {
              await expect(alternate).toBeFocused();
              await page.keyboard.press('Enter');
            }

            const legacy = group === 'P1-SS09-01';
            const switched = await read('Switch', translated, translatedState, legacy);
            try {
              await traverse(page, async (step, source) => {
                const returned = await read(step, source ? locale : translated, source ? sourceState : translatedState);
                expectSameReadingPoint(returned, source ? before : switched);
              });
            } finally {
              if (!legacy) await attach(info, 'Switch', switched);
            }
          });
        }
      }
    });
  }
}

type P3Departure = {
  url: string;
  lang: string;
  scrollY: number;
  headingTop: number;
  headingBottom: number;
  tocOpen: boolean;
  focus: string;
  alternateHref: string;
  hashChangeObserved: boolean;
  pageshowPersisted?: boolean;
};

async function observeP3Departure(page: Page) {
  const prefix = 'P3 departure ';
  let departure: P3Departure | undefined;
  page.on('console', message => {
    const text = message.text();
    if (text.startsWith(prefix)) departure = JSON.parse(text.slice(prefix.length)) as P3Departure;
  });
  await page.evaluate(prefix => {
    let hashChangeObserved = false;
    window.addEventListener('hashchange', () => { hashChangeObserved = true; }, { once: true });
    document.querySelector('header[data-site-header], body > header')!.addEventListener('click', event => {
      if (!event.isTrusted || !(event.target instanceof Element)) return;
      const alternate = event.target.closest<HTMLAnchorElement>('a[hreflang]');
      if (!alternate) return;
      const header = (event.currentTarget as Element).getBoundingClientRect();
      const heading = document.querySelector('h2#evidence')!.getBoundingClientRect();
      const point: P3Departure = {
        url: location.href,
        lang: document.documentElement.lang,
        scrollY,
        headingTop: heading.top - header.bottom,
        headingBottom: heading.bottom - header.bottom,
        tocOpen: document.querySelector<HTMLDetailsElement>('.case-toc-mobile')!.open,
        focus: document.activeElement!.id || document.activeElement!.tagName,
        alternateHref: alternate.href,
        hashChangeObserved,
        pageshowPersisted: (window as HistoryTestWindow).portfolioTestPageShowPersisted,
      };
      console.debug(prefix + JSON.stringify(point));
    }, { capture: true });
  }, prefix);
  return () => departure;
}

for (const input of ['touch', 'keyboard'] as const) {
  const touch = input === 'touch';
  test.describe('P1-SS09-01 P1-SS09-02 · ' + customer + ' · 390×844 · P3 #evidence · ' + input, () => {
    test.use({ viewport: mobile, hasTouch: touch });
    for (const timing of ['immediate', 'settled'] as const) {
      for (const locale of locales) {
        for (const motion of motions) {
          const translated = otherLocale(locale);
          test(timing + ' · ' + locale + ' → ' + translated + ' · ' + motion, async ({ page }, info) => {
            const hash = '#evidence';
            const from = articlePath(locale, customer);
            const toc = page.locator('.case-toc-mobile');
            const summary = toc.locator('summary');
            const link = toc.locator('a[href="' + hash + '"]');
            const alternate = alternateLink(page, locale);
            const closed = { transcriptOpen: null, tocOpen: false };
            const read = detailsReader(page, info, customer, hash);

            await observePageshow(page);
            await page.emulateMedia({ reducedMotion: motion });
            await page.goto(from);
            await expectArticle(page, locale, customer);
            await expect(toc).toHaveJSProperty('open', false);
            if (touch) {
              await summary.tap();
            } else {
              await tabTo(page, summary);
              await page.keyboard.press('Space');
            }
            await expect(toc).toHaveJSProperty('open', true);
            if (!touch) await tabTo(page, link);
            await settle(page, 'main .case-section, .case-toc-mobile');
            const { point } = await pillGeometry(alternate);
            const readDeparture = timing === 'immediate' ? await observeP3Departure(page) : undefined;

            if (touch) await link.tap();
            else await page.keyboard.press('Enter');
            if (new URL(page.url()).hash !== hash) await page.waitForURL(from + hash);
            const before = timing === 'settled' ? await read('Before switch', locale, closed) : undefined;
            // In the immediate case, the click listener records the source during activation.
            if (touch) await page.touchscreen.tap(point.x, point.y);
            else await page.mouse.click(point.x, point.y);

            const switched = await read('Switch', translated, closed, false);
            try {
              await traverse(page, async (step, source) => {
                const returned = await read(step, source ? locale : translated, closed);
                if (!source) {
                  expectSameReadingPoint(returned, switched);
                } else if (before) {
                  expectSameReadingPoint(returned, before);
                } else {
                  const departure = readDeparture?.();
                  if (!departure) throw new Error(step + ' missing P3 departure at language activation');
                  expect(returned.url, step + ' source URL').toBe(departure.url);
                  expect(returned.lang, step + ' source locale').toBe(departure.lang);
                  expect(returned.tocOpen, step + ' departing P3 state').toBe(departure.tocOpen);
                  expect(Math.round(returned.scrollY)).toBe(Math.round(departure.scrollY));
                  expect(Math.round(returned.headings.rect.top - returned.headerBottom)).toBe(Math.round(departure.headingTop));
                  expect(Math.round(returned.headings.rect.bottom - returned.headerBottom)).toBe(Math.round(departure.headingBottom));
                }
              });
            } finally {
              await attach(info, 'Switch', switched);
              if (readDeparture) await attach(info, 'Before switch', readDeparture());
            }
          });
        }
      }
    }
  });
}

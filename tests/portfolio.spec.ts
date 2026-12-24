// @ts-ignore The project omits @types/node. Node 24 provides this builtin at runtime.
import { existsSync } from 'node:fs';
// @ts-ignore The project omits @types/node. Node 24 provides this builtin at runtime.
import { gzipSync } from 'node:zlib';
import AxeBuilder from '@axe-core/playwright';
import { devices, expect, test, type APIResponse, type Locator, type Page } from '@playwright/test';
import editorial from '../docs/editorial-pack.json' with { type: 'json' };
import { PROJECT_ORDER } from '../src/models/schema.ts';

const locales = ['en', 'vi'] as const;
const portraitPath = '/images/portrait.jpg';
const videoPath = '/media/grit-ai-walkthrough.mp4';
const posterPath = '/media/grit-ai-poster.jpg';
const cvPath = '/cv/Dao-The-Vinh-Business-Analyst-CV.pdf';
const cvExists = existsSync(new URL(`../public${cvPath}`, import.meta.url))
  || existsSync(new URL(`../dist${cvPath}`, import.meta.url));
const viewports = [
  { width: 1440, height: 900 }, { width: 1366, height: 768 }, { width: 1280, height: 800 },
  { width: 1100, height: 800 }, { width: 1099, height: 800 },
  { width: 768, height: 900 }, { width: 390, height: 844 },
  { width: 360, height: 800 }, { width: 320, height: 700 }, { width: 320, height: 640 },
  { width: 640, height: 400, zoom: '200%' }, { width: 320, height: 450, zoom: '400%' },
];

function escapeRegex(text: string) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function expectViewport(locator: Locator, width: number, height: number) {
  await expect(locator).toBeVisible();
  const box = await locator.boundingBox();
  expect(box).not.toBeNull();
  expect(box!.x).toBeGreaterThanOrEqual(-0.5);
  expect(box!.y).toBeGreaterThanOrEqual(-0.5);
  expect(box!.x + box!.width).toBeLessThanOrEqual(width + 0.5);
  expect(box!.y + box!.height).toBeLessThanOrEqual(height + 0.5);
  // Hit-test the midpoint so an overlapping header or media layer cannot hide the item.
  expect(await locator.evaluate(element => {
    const rect = element.getBoundingClientRect();
    const hit = document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2);
    return element.contains(hit);
  })).toBe(true);
}

async function targetSizes(page: Page) {
  return page.locator('a[href], button, summary, [role="button"], [role="link"]').evaluateAll(elements =>
    elements.filter(element => element.checkVisibility({ visibilityProperty: true, opacityProperty: true })
      && !element.matches('.skip-link:not(:focus)')).flatMap(element => {
      const { width, height } = element.getBoundingClientRect();
      if (width >= 44 && height >= 44) return [];
      const inline = element.matches('a') && getComputedStyle(element).display === 'inline'
        && !!element.closest('p, li, dd, figcaption') && !element.closest('nav, header');
      return [{
        label: element.getAttribute('aria-label') || (element as HTMLElement).innerText.trim(),
        href: element.getAttribute('href'),
        width, height, inline,
      }];
    }));
}

function badgeDimensions(badge: Locator) {
  return badge.evaluate(element => {
    const range = document.createRange();
    range.selectNodeContents(element);
    const { width, height } = element.getBoundingClientRect();
    return { width, height, lines: new Set([...range.getClientRects()].map(rect => rect.top)).size };
  });
}

for (const locale of locales) {
  const home = locale === 'vi' ? '/vi/' : '/';
  const other = locale === 'vi' ? 'en' : 'vi';
  const otherHome = other === 'vi' ? '/vi/' : '/';
  const copy = editorial.locales[locale];
  const missing = `${home}khong-ton-tai/`;
  const projectPath = (slug: typeof PROJECT_ORDER[number]) => `${home}projects/${slug}/`;
  const customer = projectPath(PROJECT_ORDER[0]);
  const grit = projectPath('grit-ai');
  const pages = [home, ...PROJECT_ORDER.map(projectPath), missing];
  const contactRegion = 'footer[data-contact], footer#contact';

  test.describe(locale, () => {
    for (const path of pages) {
      const notFound = path === missing;
      const slug = PROJECT_ORDER.find(project => projectPath(project) === path);
      const heading = notFound ? copy.notFound.title : slug ? copy.projectPages[slug].header.title : copy.hero.name;

      test(`Q1/Q2 status, content and Open Sans ${path}`, async ({ page, request }) => {
        const response = await page.goto(path);
        expect(response?.status()).toBe(notFound ? 404 : 200);
        expect(new URL(page.url()).pathname).toBe(path);
        expect(response?.headers()).toMatchObject({
          'x-content-type-options': 'nosniff',
          'cache-control': 'no-store',
          'referrer-policy': 'strict-origin-when-cross-origin',
        });
        await expect(page.locator('html')).toHaveAttribute('lang', locale);
        await expect(page.locator('h1')).toHaveCount(1);
        await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading);
        if (notFound) {
          const body = await response!.text();
          expect(body).not.toContain('khong-ton-tai');
          const template = await request.get(`${home}404.html`);
          expect(template.status()).toBe(200);
          expect(body).toBe(await template.text());
          await expect(page).toHaveTitle(copy.notFound.metaTitle);
        } else {
          expect((await page.reload())?.status()).toBe(200);
        }

        const html = await page.content();
        const approvedProfiles = [editorial.person.githubUrl, editorial.person.linkedinUrl];
        for (const link of await page.locator('a[href^="http"]').all()) {
          expect(approvedProfiles).toContain(await link.getAttribute('href'));
        }
        if (path === grit) {
          await expect(page.locator('main')).toContainText('Product Owner');
        } else if (path === home) {
          const gritCard = page.locator('#projects article').filter({
            has: page.getByRole('heading', { name: copy.projectsSection.items['grit-ai'].title, exact: true }),
          });
          expect(await gritCard.evaluate(card => {
            const outside = document.documentElement.cloneNode(true) as HTMLElement;
            const position = [...document.querySelectorAll('#projects article')].indexOf(card);
            outside.querySelectorAll('#projects article')[position].remove();
            return outside.outerHTML;
          })).not.toMatch(/Product\s+Owner/i);
        } else {
          expect(html).not.toMatch(/Product\s+Owner/i);
        }
        const fontAudit = await page.evaluate(async () => {
          await document.fonts.ready;
          const firstFamily = (value: string) => value.split(',')[0].trim().replace(/['"]/g, '');
          const faces = [...document.fonts].map(font => ({ family: firstFamily(font.family), status: font.status }));
          const offenders = [...document.body.querySelectorAll('*')].flatMap(element => {
            if (!element.checkVisibility()) return [];
            const style = getComputedStyle(element);
            return firstFamily(style.fontFamily) === 'Open Sans' ? [] :
              [{ element: element.tagName, family: style.fontFamily }];
          });
          return { faces, offenders, body: firstFamily(getComputedStyle(document.body).fontFamily) };
        });
        expect(fontAudit.faces.filter(face => face.status === 'loaded').length).toBeGreaterThan(0);
        expect([...new Set(fontAudit.faces.map(face => face.family))]).toEqual(['Open Sans']);
        expect(fontAudit.body).toBe('Open Sans');
        expect(fontAudit.offenders).toEqual([]);
      });

      for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
        test(`Q8 axe ${path} at ${viewport.width}px`, async ({ page }, info) => {
          await page.setViewportSize(viewport);
          expect((await page.goto(path))?.status()).toBe(notFound ? 404 : 200);
          await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading);
          await page.evaluate(() => document.fonts.ready.then(() => undefined));
          const { violations } = await new AxeBuilder({ page }).analyze();
          await info.attach('axe.json', { body: JSON.stringify(violations, null, 2), contentType: 'application/json' });
          expect(violations.filter(issue => issue.impact === 'critical' || issue.impact === 'serious')
            .map(({ id, impact, nodes }) => ({ id, impact, targets: nodes.map(node => node.target) }))).toEqual([]);
        });
      }
    }

    test('Q2 locale, valid and unknown anchors, Back/Forward and new tab', async ({ page, context }) => {
      await page.goto(`${customer}#evidence`);
      const alternate = page.locator(`header a[hreflang="${other}"]`);
      const translated = `${otherHome}projects/${PROJECT_ORDER[0]}/#evidence`;
      await expect(alternate).toHaveAttribute('href', translated);
      await alternate.click();
      await expect(page).toHaveURL(translated);
      await expect(page.locator('html')).toHaveAttribute('lang', other);
      await expect(page.locator('#evidence')).toBeVisible();
      await page.goBack();
      await expect(page).toHaveURL(`${customer}#evidence`);
      await page.goForward();
      await expect(page).toHaveURL(translated);
      await page.locator(`header a[hreflang="${locale}"]`).click();
      await expect(page).toHaveURL(`${customer}#evidence`);
      const tabPromise = context.waitForEvent('page');
      await alternate.click({ modifiers: ['ControlOrMeta'] });
      const tab = await tabPromise;
      await expect(tab).toHaveURL(translated);
      await tab.close();
      await page.goto(`${customer}#unknown-portfolio-anchor`);
      await expect(alternate).toHaveAttribute('href', translated.split('#')[0]);
      await page.goto(`${customer}#walkthrough`);
      await expect(alternate).toHaveAttribute('href', translated.split('#')[0]);
      await page.goto(`${grit}#walkthrough`);
      await expect(alternate).toHaveAttribute('href', `${otherHome}projects/grit-ai/#walkthrough`);
      for (const route of [missing, `${home}404.html`]) {
        await page.goto(route);
        await expect(alternate).toHaveAttribute('href', `${otherHome}404.html`);
        await alternate.click();
        await expect(page).toHaveURL(`${otherHome}404.html`);
        await expect(page.locator('html')).toHaveAttribute('lang', other);
      }
    });

    test('Q2 / QU03 P1 restores card focus and reading position', async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(`${home}#projects`);
      const cardLink = `a[data-card="${PROJECT_ORDER[0]}"]`;
      const card = page.locator('#projects article').filter({ has: page.locator(cardLink) });
      const link = card.locator(cardLink);
      await page.evaluate(() => document.fonts.ready.then(() => undefined));
      await link.evaluate(element => element.scrollIntoView({ block: 'center' }));
      const position = () => link.evaluate(element => ({
        scrollY: window.scrollY,
        articleTop: element.closest('article')!.getBoundingClientRect().top,
        linkTop: element.getBoundingClientRect().top,
      }));
      const initial = await position();
      const expectRestored = async () => {
        await expect(page).toHaveURL(`${home}#projects`);
        await expect(link).toBeFocused();
        await expect.poll(async () => {
          const actual = await position();
          return {
            scrollY: Math.abs(actual.scrollY - initial.scrollY) <= 8,
            articleTop: Math.abs(actual.articleTop - initial.articleTop) <= 8,
            linkTop: Math.abs(actual.linkTop - initial.linkTop) <= 8,
          };
        }).toEqual({ scrollY: true, articleTop: true, linkTop: true });
      };
      await link.click();
      await expect(page).toHaveURL(customer);
      await page.getByRole('link', { name: copy.projectPages[PROJECT_ORDER[0]].backToProjects, exact: true })
        .and(page.locator('main a')).click();
      await expectRestored();
      await link.click();
      await expect(page).toHaveURL(customer);
      await page.goBack();
      await expectRestored();
      await page.goForward();
      await expect(page).toHaveURL(customer);
      await page.goBack();
      await expectRestored();
    });

    test('Q2 P6 follows the complete project sequence', async ({ page }) => {
      await page.goto(customer);
      for (const [index, slug] of PROJECT_ORDER.entries()) {
        await expect(page).toHaveURL(projectPath(slug));
        const next = copy.projectPages[slug].nextProject;
        const destination = PROJECT_ORDER[index + 1] ? projectPath(PROJECT_ORDER[index + 1]) : `${home}#projects`;
        const link = page.locator(`main .next a[href="${destination}"]`)
          .filter({ hasText: new RegExp(escapeRegex(next.title)) });
        await link.click();
        await expect(page).toHaveURL(destination);
      }
      await expect(page.locator('#projects')).toBeVisible();
    });

    for (const viewport of viewports) {
      const { width, height, zoom } = viewport;
      test(`QU01/02/05 layout ${width}×${height}${zoom ? ` (zoom ${zoom} reflow simulation)` : ''}`,
        async ({ page }, info) => {
          await page.setViewportSize({ width, height });
          const measurements = { badges: [] as unknown[], reflow: [] as unknown[], inlineExceptions: [] as unknown[] };
          const failures: unknown[] = [];
          for (const path of pages) {
            expect((await page.goto(path))?.status()).toBe(path === missing ? 404 : 200);
            await page.evaluate(() => document.fonts.ready.then(() => undefined));
            const reflow = await page.evaluate(() => ({
              scrollWidth: document.documentElement.scrollWidth,
              clientWidth: document.documentElement.clientWidth,
              bodyScrollWidth: document.body.scrollWidth,
            }));
            measurements.reflow.push({ path, ...reflow });
            expect.soft(Math.max(reflow.scrollWidth, reflow.bodyScrollWidth), path).toBeLessThanOrEqual(reflow.clientWidth);
            if (path === home) {
              for (const [index, id] of ['projects', 'experience', 'skills', 'education', 'contact'].entries()) {
                const number = String(index + 1).padStart(2, '0');
                const badge = page.locator(`#${id} h2, h2#${id}`).getByText(number, { exact: true });
                await expect(badge).toBeVisible();
                const dimensions = await badgeDimensions(badge);
                measurements.badges.push({ number, ...dimensions });
                expect.soft(dimensions.lines, `badge ${number} ${JSON.stringify(dimensions)}`).toBe(1);
              }
              if (width === 1440 || width === 390) {
                for (const locator of [
                  page.getByRole('heading', { level: 1, name: copy.hero.name }),
                  page.locator('main').getByText(copy.hero.role, { exact: true }),
                  page.locator('main').getByText(copy.hero.topics, { exact: true }),
                  page.getByRole('link', { name: copy.hero.primaryCta, exact: true }).and(page.locator('main a')),
                ]) await expectViewport(locator, width, height);
                await info.attach('hero.png', { body: await page.screenshot(), contentType: 'image/png' });
              }
            }
            const states = [{ name: 'initial', sizes: await targetSizes(page) }];
            for (const details of [page.locator('header details'), page.locator('main .case-toc-mobile')]) {
              if (await details.count() !== 1 || !await details.isVisible()) continue;
              const summary = details.locator('summary');
              await summary.click();
              await expect(details).toHaveAttribute('open', '');
              const name = await summary.innerText();
              states.push({ name, sizes: await targetSizes(page) });
              await summary.click();
            }
            for (const { name, sizes } of states) {
              for (const item of sizes) {
                (item.inline ? measurements.inlineExceptions : failures).push({ path, state: name, ...item });
              }
            }
          }
          const report = { locale, width, height, zoom, ...measurements, undersizedTargets: failures };
          console.log(`QU02/QU05 ${JSON.stringify(report)}`);
          await info.attach('layout.json', { body: JSON.stringify(report, null, 2), contentType: 'application/json' });
          expect(failures, 'Navigation targets smaller than 44×44 CSS pixels').toEqual([]);
        });
    }

    test.describe('QU02 CR-D04 CR-M01 automated zoom 200% and 400%', () => {
      test.use({ reducedMotion: 'reduce' });

      for (const { zoom, width, height } of [
        { zoom: '200%', width: 640, height: 400 },
        { zoom: '400%', width: 320, height: 200 },
      ]) {
        test(`${zoom} reflow at ${width}×${height}`, async ({ page }, info) => {
          await page.setViewportSize({ width, height });
          await page.goto(home);
          await page.evaluate(() => document.fonts.ready.then(() => undefined));

          const measureReflow = () => page.evaluate(() => ({
            width: window.innerWidth, height: window.innerHeight,
            scrollWidth: document.documentElement.scrollWidth,
          }));
          const closed = await measureReflow();
          expect(closed).toMatchObject({ width, height });
          expect(closed.scrollWidth, 'Home with closed menu').toBeLessThanOrEqual(closed.width + 1);

          const numbers = ['01', '02', '03', '04', '05'];
          const badges = page.locator('h2 .section-number');
          await expect(badges).toHaveText(numbers);
          for (const [index, number] of numbers.entries()) {
            const badge = badges.nth(index);
            await expect(badge).toBeVisible();
            expect((await badgeDimensions(badge)).lines, `badge ${number}`).toBe(1);
          }

          const header = page.locator('header');
          const skip = page.getByRole('link', { name: copy.skipLink, exact: true });
          await page.keyboard.press('Tab');
          await expect(skip).toBeFocused();
          await expectViewport(skip, width, height);
          await page.keyboard.press('Enter');
          await expect(page.locator('#main')).toBeFocused();

          const menu = header.locator('details');
          const toggle = menu.locator('summary');
          await toggle.press('Enter');
          await expect(toggle).toHaveAttribute('aria-expanded', 'true');
          const open = await measureReflow();
          expect(open.scrollWidth, 'Home with open menu').toBeLessThanOrEqual(open.width + 1);
          await page.keyboard.press('Escape');
          await expect(toggle).toHaveAttribute('aria-expanded', 'false');
          await expect(toggle).toBeFocused();

          const cta = page.locator('main').getByRole('link', { name: copy.hero.primaryCta, exact: true });
          await cta.click();
          await expect(page).toHaveURL(`${home}#projects`);
          await expect(header.locator(`a[hreflang="${locale}"]`)).toHaveAttribute('aria-current', 'page');

          const menuContact = menu.locator('a[href="#contact"]');
          await toggle.click();
          await menuContact.click();
          await expect(page).toHaveURL(`${home}#contact`);
          await expect(toggle).toHaveAttribute('aria-expanded', 'false');
          await expect(menuContact).toHaveAttribute('aria-current', 'location');

          const email = page.locator(contactRegion).locator('a[href^="mailto:"]');
          const mailto = `mailto:${editorial.person.email}`;
          await expect(email).toHaveAttribute('href', mailto);
          await email.scrollIntoViewIfNeeded();
          await expectViewport(email, width, height);
          // Observe keyboard activation without handing off to the system mail client.
          await email.evaluate((anchor: HTMLAnchorElement) => anchor.addEventListener('click', event => {
            event.preventDefault();
            anchor.dataset.activatedHref = anchor.getAttribute('href') ?? '';
          }, { once: true }));
          await email.press('Enter');
          await expect(email).toHaveAttribute('data-activated-href', mailto);

          await info.attach('zoom.json', {
            body: JSON.stringify({ locale, zoom, desktop: { width: 1280, height: 800 }, closed, open }),
            contentType: 'application/json',
          });
        });
      }
    });

    if (locale === 'en') {
      for (const { width, height } of [{ width: 320, height: 640 }, { width: 360, height: 800 }]) {
        test(`P2-03 BANK-01 “Four features” at ${width}×${height}`, async ({ page }) => {
          await page.setViewportSize({ width, height });
          await page.goto(`${customer}#evidence`);
          await page.evaluate(() => document.fonts.ready.then(() => undefined));
          const heading = page.locator('h2#evidence');
          await expect(heading).toHaveText('Four features');
          await heading.scrollIntoViewIfNeeded();
          await expectViewport(heading, width, height);
          const { scrollWidth, clientWidth, textVisible } = await heading.evaluate(element => {
            const range = document.createRange();
            range.selectNodeContents(element);
            const { scrollWidth, clientWidth } = document.documentElement;
            const lines = [...range.getClientRects()];
            return {
              scrollWidth, clientWidth,
              textVisible: lines.length > 0 && lines.every(rect =>
                [rect.left + 1, rect.right - 1].every(x =>
                  element.contains(document.elementFromPoint(x, rect.top + rect.height / 2)))),
            };
          });
          expect(scrollWidth).toBeLessThanOrEqual(clientWidth);
          expect(textVisible, 'Both ends of every title line must be visible').toBe(true);
        });
      }
    }

    test('QU05 keyboard skip, mobile menu and native TOC', async ({ page }, info) => {
      await page.setViewportSize({ width: 320, height: 700 });
      await page.goto(home);
      const skip = page.getByRole('link', { name: copy.skipLink, exact: true });
      await page.keyboard.press('Tab');
      await expect(skip).toBeFocused();
      const skipBox = await skip.boundingBox();
      expect(skipBox?.width).toBeGreaterThanOrEqual(44);
      expect(skipBox?.height).toBeGreaterThanOrEqual(44);
      const brand = page.locator('header').getByRole('link', { name: copy.brand, exact: true });
      const covered = await brand.evaluate(link => {
        const overlay = document.activeElement;
        if (!overlay) return false;
        const { backgroundColor } = getComputedStyle(overlay);
        if (backgroundColor === 'transparent' || backgroundColor.startsWith('rgba(')) return false;
        const range = document.createRange();
        range.selectNodeContents(link);
        return [...range.getClientRects()].every(rect =>
          [rect.left + 1, rect.right - 1].every(x =>
            [rect.top + 1, rect.bottom - 1].every(y => overlay.contains(document.elementFromPoint(x, y)))));
      });
      expect(covered, 'Skip strip must fully cover the brand text while focused').toBe(true);
      await info.attach('skip-link.png', { body: await page.screenshot(), contentType: 'image/png' });
      await page.keyboard.press('Enter');
      await expect(page).toHaveURL(`${home}#main`);
      await expect(page.locator('#main')).toBeFocused();

      const menu = page.locator('header details');
      const toggle = menu.locator('summary');
      await toggle.focus();
      await page.keyboard.press('Space');
      await expect(toggle).toHaveAttribute('aria-expanded', 'true');
      await page.keyboard.press('Tab');
      await expect(menu.getByRole('link').first()).toBeFocused();
      await page.keyboard.press('Shift+Tab');
      await expect(toggle).toBeFocused();
      await page.keyboard.press('Tab');
      await page.keyboard.press('Escape');
      await expect(toggle).toHaveAttribute('aria-expanded', 'false');
      await expect(toggle).toBeFocused();
      await expect(menu.locator('nav')).toBeHidden();

      await page.goto(customer);
      const toc = page.locator('details.case-toc-mobile');
      const summary = toc.locator('summary');
      await summary.focus();
      await page.keyboard.press('Enter');
      await expect(toc).toHaveAttribute('open', '');
      await expect(toc.locator('a[href="#evidence"]')).toBeVisible();
      await page.keyboard.press('Space');
      await expect(toc).not.toHaveAttribute('open', '');
    });

    test('QU06 reduced motion and broken portrait preserve the layout', async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(home);
      const portrait = page.locator('.portrait');
      await expect.poll(() => portrait.locator('img').evaluate((image: HTMLImageElement) => image.naturalWidth))
        .toBeGreaterThan(0);
      await page.evaluate(() => document.fonts.ready.then(() => undefined));
      const original = await portrait.boundingBox();
      expect(original).not.toBeNull();
      expect(original!.width / original!.height).toBeCloseTo(4 / 5, 2);
      expect(await page.evaluate(() => ({
        reduced: matchMedia('(prefers-reduced-motion: reduce)').matches,
        scroll: getComputedStyle(document.documentElement).scrollBehavior,
        motion: document.getAnimations().filter(animation =>
          Number(animation.effect?.getComputedTiming().activeDuration ?? 0) > 10).length,
      }))).toEqual({ reduced: true, scroll: 'auto', motion: 0 });

      await page.route(`**${portraitPath}`, route => route.abort());
      await page.reload();
      await page.evaluate(() => document.fonts.ready.then(() => undefined));
      await expect(portrait.getByText(copy.hero.portraitFallback, { exact: true })).toBeVisible();
      const fallback = await portrait.boundingBox();
      expect(fallback).not.toBeNull();
      for (const key of ['x', 'y', 'width', 'height'] as const) {
        expect(Math.abs(original![key] - fallback![key]), key).toBeLessThanOrEqual(1);
      }
    });

    test('QU06 static content, menu and links work without JavaScript or portrait', async ({ browser }) => {
      const context = await browser.newContext({
        baseURL: test.info().project.use.baseURL,
        viewport: { width: 390, height: 844 }, javaScriptEnabled: false, reducedMotion: 'reduce',
      });
      try {
        await context.route(`**${portraitPath}`, route => route.abort());
        const page = await context.newPage();
        await page.goto(home);
        await expect(page.getByRole('heading', { level: 1, name: copy.hero.name })).toBeVisible();
        await expect(page.getByText(copy.hero.role, { exact: true })).toBeVisible();
        await expect(page.locator('.portrait').getByText(copy.hero.portraitFallback, { exact: true })).toBeVisible();
        await page.locator('header summary:visible').click();
        await page.locator('header details a[href="#contact"]').click();
        await expect(page).toHaveURL(`${home}#contact`);
        await expect(page.locator(contactRegion).locator('a[href^="mailto:"]')).toBeVisible();
      await expect(page.locator(contactRegion).getByRole('button', { name: copy.contactSection.copyButton })).toHaveCount(0);
      const project = page.locator(`#projects a[data-card="mobile-customer-app"][href="${customer}"]`);
      await expect(project).toHaveCount(1);
        await project.click();
      await expect(page).toHaveURL(customer);
        await expect(page.getByRole('heading', { level: 1 })).toHaveText(copy.projectPages[PROJECT_ORDER[0]].header.title);
      const toc = page.locator('.case-toc-mobile');
      await toc.locator('summary').click();
      await toc.locator('a[href="#evidence"]').click();
      await expect(page).toHaveURL(`${customer}#evidence`);
      await page.locator('a[data-back-to-projects]').click();
      await expect(page).toHaveURL(`${home}#projects`);
      await page.goBack();
      await expect(page).toHaveURL(`${customer}#evidence`);
      await page.locator(`header a[hreflang="${other}"]`).click();
      await expect(page).toHaveURL(`${otherHome}projects/mobile-customer-app/`);
      await expect(page.locator('html')).toHaveAttribute('lang', other);
      await page.goto(home);
      await page.locator('#projects a[data-card="grit-ai"]').click();
      await expect(page).toHaveURL(grit);
      const player = page.locator('[data-grit-video]');
      await player.locator('summary').click();
      await expect(player.locator('.transcript')).toBeVisible();
      const gritToc = page.locator('.case-toc-mobile');
      await gritToc.locator('summary').click();
      await gritToc.locator('a[href="#evidence"]').click();
      await expect(page).toHaveURL(`${grit}#evidence`);
      await expect(page.locator('main .decision .case-id:visible')).toHaveText(['A', 'B', 'C', 'D']);
      } finally {
        await context.close();
      }
    });

    for (const brokenPoster of [false, true]) {
      test(`QU06/08 home poster ${brokenPoster ? 'failed' : 'loaded'} never requests MP4`, async ({ page }, info) => {
        await page.setViewportSize({ width: 1440, height: 900 });
        const mp4: string[] = [];
        page.on('request', request => {
          if (/\.mp4$/i.test(new URL(request.url()).pathname)) mp4.push(request.url());
        });
        if (brokenPoster) await page.route(`**${posterPath}`, route => route.abort('failed'));
        const posterRequest = brokenPoster
          ? page.waitForEvent('requestfailed', { predicate: request => new URL(request.url()).pathname === posterPath })
          : page.waitForResponse(response => new URL(response.url()).pathname === posterPath && response.ok());
        await page.goto(home);
        const card = page.locator('#projects a[data-card="grit-ai"]');
        const poster = card.locator('.poster');
        await poster.scrollIntoViewIfNeeded();
        await posterRequest;
        const box = await poster.boundingBox();
        expect(box).not.toBeNull();
        expect(box!.width / box!.height).toBeCloseTo(16 / 9, 2);
        await expect(poster).toHaveAttribute('aria-hidden', 'true');
        await expect(poster).toHaveAttribute('data-title', 'GRIT.AI');
        expect(await poster.evaluate(element => getComputedStyle(element, '::before').content)).toBe('"GRIT.AI"');
        await expect(card.locator('h3')).toHaveText('GRIT.AI');
        await expect(card.locator('.question')).toHaveText(copy.projectsSection.items['grit-ai'].question);
        await expect(card.locator('#c-grit-ai')).toHaveText(copy.projectsSection.items['grit-ai'].ctaLabel);
        await expect(page.locator('video, a[href$=".mp4"], source[src$=".mp4"], link[href$=".mp4"]')).toHaveCount(0);
        await expect(page.locator('#projects table, #projects button')).toHaveCount(0);
        await poster.hover();
        await page.evaluate(() => document.fonts.ready.then(() => undefined));
        await info.attach('poster.png', { body: await page.screenshot(), contentType: 'image/png' });
        expect(mp4).toEqual([]);
        await poster.click();
        await expect(page).toHaveURL(grit);
      });
    }

    test('Q4 / QU08 video, captions, ranges, playback and seek', async ({ page, request }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      const earlyLoads: string[] = [];
      page.on('request', entry => {
        if (new URL(entry.url()).pathname === videoPath) earlyLoads.push(entry.url());
      });
      await page.goto(grit, { waitUntil: 'load' });
      const player = page.locator('main video');
      await expect(player).toBeVisible();
      await expect(player).toHaveAttribute('preload', 'none');
      await expect(player).toHaveAttribute('controls', '');
      await expect(player).toHaveAttribute('playsinline', '');
      expect(await player.getAttribute('autoplay')).toBeNull();
      expect(earlyLoads).toEqual([]);
      const poster = await player.evaluate(async (video: HTMLVideoElement) => {
        const image = new Image();
        image.src = video.poster;
        await image.decode();
        return image.naturalWidth / image.naturalHeight;
      });
      expect(poster).toBeCloseTo(16 / 9, 2);
      await expect(player.locator('track[kind="captions"]')).toHaveCount(2);
      for (const label of locales) {
        const track = player.locator(`track[kind="captions"][srclang="${label}"]`);
        expect(await track.getAttribute('default')).toBeNull();
        const src = await track.getAttribute('src');
        expect(src).toBe(`/media/grit-ai-${label}.vtt`);
        const captions = await request.get(src!);
        expect(captions.status()).toBe(200);
        expect(captions.headers()['content-type']).toBe('text/vtt; charset=utf-8');
      }
      const range = await request.get(videoPath, { headers: { Range: 'bytes=0-127' } });
      expect(range.status()).toBe(206);
      expect(range.headers()).toMatchObject({
        'accept-ranges': 'bytes', 'content-type': 'video/mp4', 'content-length': '128',
      });
      expect(range.headers()['content-range']).toMatch(/^bytes 0-127\/\d+$/);
      expect((await range.body()).length).toBe(128);
      const total = Number(range.headers()['content-range'].split('/')[1]);
      const suffix = await request.get(videoPath, { headers: { Range: 'bytes=-16' } });
      expect(suffix.status()).toBe(206);
      expect(suffix.headers()['content-range']).toBe(`bytes ${total - 16}-${total - 1}/${total}`);
      expect((await suffix.body()).length).toBe(16);
      const invalid = await request.get(videoPath, { headers: { Range: `bytes=${total}-` } });
      expect(invalid.status()).toBe(416);
      expect(invalid.headers()['content-range']).toBe(`bytes */${total}`);
      await player.scrollIntoViewIfNeeded();
      await player.evaluate(async (video: HTMLVideoElement) => {
        video.muted = true;
        await video.play();
        video.pause();
        video.currentTime = 30;
      });
      await expect.poll(() => player.evaluate((video: HTMLVideoElement) => ({
        paused: video.paused, seeked: !video.seeking && Math.abs(video.currentTime - 30) < 1,
      }))).toEqual({ paused: true, seeked: true });
      for (const label of locales) {
        const track = player.locator(`track[kind="captions"][srclang="${label}"]`);
        await track.evaluate((el: HTMLTrackElement) => { el.track.mode = 'hidden'; });
        await expect.poll(() => track.evaluate((el: HTMLTrackElement) => el.track.cues?.length)).toBe(17);
      }
    });

    test('Q4 / QU08 failed video allows retry and reading the evidence', async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.route(`**${videoPath}`, route => route.abort());
      await page.goto(grit);
      await page.locator('main video').evaluate((video: HTMLVideoElement) => { void video.play().catch(() => {}); });
      const walkthrough = copy.projectPages['grit-ai'].walkthrough;
      await expect(page.getByText(walkthrough.playbackError, { exact: true })).toBeVisible();
      const retry = page.getByRole('button', { name: walkthrough.retryLabel, exact: true });
      await expect(retry).toBeVisible();
      const transcript = page.locator('[data-grit-video] summary');
      await expect(transcript).toHaveText(walkthrough.transcriptToggleLabel);
      await transcript.click();
      await expect(page.locator('[data-grit-video] .transcript')).toBeVisible();
      await expect(page.locator('[data-grit-video] .transcript .session').last()).toBeVisible();
      const retryRequest = page.waitForRequest(request => new URL(request.url()).pathname === videoPath);
      await retry.click();
      await retryRequest;
      const evidence = page.getByRole('link', { name: walkthrough.decisionPrompt, exact: true });
      await expect(evidence).toHaveAttribute('href', '#evidence');
      await evidence.click();
      await expect(page).toHaveURL(`${grit}#evidence`);
      await expect(page.locator('#evidence')).toBeVisible();
      await page.goBack();
      await expect(page).toHaveURL(grit);
      await page.unroute(`**${videoPath}`);
      await retry.click();
      const player = page.locator('main video');
      await expect.poll(() => player.evaluate((video: HTMLVideoElement) => !video.paused && video.currentTime > 0)).toBe(true);
      await expect(retry).toBeHidden();
      await expect(page.locator('[data-grit-video] [role="alert"]')).toBeEmpty();
      await expect(page.locator('[data-grit-video] .transcript')).toBeVisible();
    });

    test('Q3 / QU08 CF03 has one complete A–D representation at each breakpoint', async ({ page }) => {
      const { decisionMatrix, acceptanceExample } = copy.projectPages['grit-ai'];
      for (const width of [390, 639, 640, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(`${grit}#evidence`);
        const matrix = page.locator('main .decision');
        const table = matrix.getByRole('table');
        await expect(table).toHaveCount(width >= 640 ? 1 : 0);
        const rows = width >= 640 ? table.locator('tbody tr') : matrix.locator('.cards > ul > li:visible');
        await expect(matrix.locator('.case-id:visible')).toHaveText(['A', 'B', 'C', 'D']);
        await expect(matrix.getByText(decisionMatrix.priorityNote, { exact: true })).toBeVisible();
        if (width >= 640) {
          await expect(table.locator('caption')).toHaveText(decisionMatrix.title);
          await expect(table.getByRole('columnheader')).toHaveText(Object.values(decisionMatrix.columns));
          await expect(table.getByRole('rowheader')).toHaveText(['A', 'B', 'C', 'D']);
        } else {
          await expect(matrix.getByRole('heading', { name: decisionMatrix.title, exact: true })).toBeVisible();
        }
        for (const [index, row] of decisionMatrix.rows.entries()) {
          await expect(rows.nth(index).locator(width >= 640 ? 'td' : 'dd:not(.case-id)'))
            .toHaveText([row.condition, row.record, row.photos]);
        }
        for (const text of [acceptanceExample.given, acceptanceExample.when, acceptanceExample.then, acceptanceExample.note]) {
          await expect(matrix.getByText(text, { exact: true })).toBeVisible();
        }
      }
    });

    for (const denied of [false, true]) {
      test(`Q5 contact with clipboard ${denied ? 'denied' : 'permitted'}`, async ({ page }) => {
        await page.addInitScript(shouldDeny => {
          Object.defineProperty(navigator, 'clipboard', {
            configurable: true,
            value: {
              async writeText(text: string) {
                if (shouldDeny) throw new DOMException('Clipboard blocked by test', 'NotAllowedError');
                sessionStorage.setItem('portfolio-test-clipboard', text);
              },
            },
          });
        }, denied);
        await page.goto(`${home}#contact`);
        const contact = page.locator(contactRegion);
        const mail = contact.locator('a[href^="mailto:"]');
        await expect(mail).toHaveText(editorial.person.email);
        await expect(mail).toHaveAttribute('href', `mailto:${editorial.person.email}`);
        await expect(contact.getByRole('link', { name: copy.contactSection.linkedinLabel }))
          .toHaveAttribute('href', editorial.person.linkedinUrl);
        await expect(contact.getByRole('link', { name: copy.contactSection.githubLabel }))
          .toHaveAttribute('href', editorial.person.githubUrl);
        const button = contact.getByRole('button', { name: copy.contactSection.copyButton, exact: true });
        await button.click();
        await expect(contact.getByRole('status')).toHaveText(denied
          ? copy.contactSection.copyErrorFallback : copy.contactSection.copiedLabel);
        await expect(button).toBeFocused();
        expect(await page.evaluate(() => sessionStorage.getItem('portfolio-test-clipboard')))
          .toBe(denied ? null : editorial.person.email);
      });
    }

    test('Q5 public CV link and PDF response', async ({ page, request }) => {
      await page.goto(`${home}#contact`);
      const links = page.locator(`a[href="${cvPath}"]`);
      if (!cvExists) {
        await expect(links).toHaveCount(0);
        test.skip(true, 'Approved public CV is absent from public and dist');
      }
      await expect(page.locator(contactRegion).getByRole('link', { name: copy.contactSection.cvLinkLabel }))
        .toHaveAttribute('href', cvPath);
      const pdf = await request.get(cvPath);
      expect(pdf.status()).toBe(200);
      expect(pdf.headers()['content-type']).toBe('application/pdf');
      expect((await pdf.body()).subarray(0, 5).toString()).toBe('%PDF-');
    });

    test('Q7 three cold mobile loads', async ({ browser, browserName }, info) => {
      const baseURL = test.info().project.use.baseURL;
      const chromium = browserName === 'chromium';
      const pixel = devices['Pixel 7'];
      type Metrics = { lcpMs: number | null; cls: number | null };
      type MetricsWindow = { portfolioTestMetrics: Metrics };
      const samples: (Metrics & { run: number; scriptGzipBytes: number; portraitBytes: number })[] = [];
      for (let run = 1; run <= 3; run++) {
        const device = chromium ? pixel : {
          viewport: pixel.viewport, deviceScaleFactor: pixel.deviceScaleFactor, hasTouch: true,
          isMobile: browserName === 'webkit',
        };
        const context = await browser.newContext({ ...device, baseURL, serviceWorkers: 'block' });
        try {
          const page = await context.newPage();
          if (chromium) {
            const session = await context.newCDPSession(page);
            await session.send('Network.enable');
            await session.send('Network.setCacheDisabled', { cacheDisabled: true });
          }
          await page.addInitScript(chromium => {
            const supported = window.PerformanceObserver?.supportedEntryTypes ?? [];
            const hasLcp = chromium || supported.includes('largest-contentful-paint');
            const hasCls = chromium || supported.includes('layout-shift');
            const metrics: Metrics = { lcpMs: hasLcp ? 0 : null, cls: hasCls ? 0 : null };
            Object.defineProperty(window, 'portfolioTestMetrics', { value: metrics });
            if (hasLcp) {
              new PerformanceObserver(list => {
                metrics.lcpMs = list.getEntries().at(-1)?.startTime ?? metrics.lcpMs;
              }).observe({ type: 'largest-contentful-paint', buffered: true });
            }
            if (hasCls) {
              let windowStart = 0;
              let lastShift = 0;
              let sessionValue = 0;
              new PerformanceObserver(list => {
                for (const entry of list.getEntries() as (PerformanceEntry & { hadRecentInput: boolean; value: number })[]) {
                  if (entry.hadRecentInput) continue;
                  if (entry.startTime - lastShift >= 1000 || entry.startTime - windowStart >= 5000) {
                    sessionValue = 0;
                    windowStart = entry.startTime;
                  }
                  lastShift = entry.startTime;
                  sessionValue += entry.value;
                  metrics.cls = Math.max(metrics.cls ?? 0, sessionValue);
                }
              }).observe({ type: 'layout-shift', buffered: true });
            }
          }, chromium);
          type ResponseBody = ReturnType<APIResponse['body']>;
          const scripts = new Map<string, ResponseBody>();
          let portrait: ResponseBody | undefined;
          page.on('response', response => {
            if (!response.ok()) return;
            const url = new URL(response.url());
            if (response.request().resourceType() === 'script') scripts.set(response.url(), response.body());
            if (url.pathname === portraitPath) portrait = response.body();
          });
          expect((await page.goto(home, { waitUntil: 'load' }))?.status()).toBe(200);
          await page.evaluate(() => document.fonts.ready.then(() => undefined));
          await page.waitForFunction(chromium => {
            const { lcpMs } = (window as unknown as MetricsWindow).portfolioTestMetrics;
            return (lcpMs ?? 0) > 0 || (!chromium && lcpMs === null);
          }, chromium);
          const { lcpMs, cls, inlineScripts } = await page.evaluate(async () => {
            // Let layout-shift observers collect late paint and font changes after load.
            await new Promise(resolve => setTimeout(resolve, 500));
            const metrics = (window as unknown as MetricsWindow).portfolioTestMetrics;
            const inlineScripts = [...document.querySelectorAll('script:not([src])')]
              .filter(script => ['', 'module', 'text/javascript', 'application/javascript']
                .includes((script as HTMLScriptElement).type))
              .map(script => script.textContent ?? '').filter(text => text.trim());
            return { ...metrics, inlineScripts };
          });
          const external = await Promise.all(scripts.values());
          const scriptGzipBytes = [...external, ...inlineScripts].reduce((total, script) =>
            total + gzipSync(script).length, 0);
          expect(portrait, 'Cold load must include the portrait response').toBeDefined();
          samples.push({ run, lcpMs, cls, scriptGzipBytes, portraitBytes: (await portrait!).length });
        } finally {
          await context.close();
        }
      }
      const median = (key: 'lcpMs' | 'cls' | 'scriptGzipBytes' | 'portraitBytes') => {
        const values = samples.map(sample => sample[key]).filter(value => value !== null);
        return values.length === samples.length ? values.sort((a, b) => a - b)[1] : null;
      };
      const report = {
        locale, device: chromium ? 'Pixel 7 emulation' : 'Pixel 7 viewport and touch', viewport: pixel.viewport,
        browser: browser.version(), network: 'loopback, no throttling',
        cache: chromium ? 'disabled, fresh context per run' : 'fresh context per run, CDP unavailable',
        measurement: {
          cacheOverride: chromium ? 'CDP Network.setCacheDisabled' : 'Omitted: CDP is Chromium-only',
          lcpMs: median('lcpMs') === null ? 'largest-contentful-paint entry type unavailable' : 'PerformanceObserver',
          cls: median('cls') === null ? 'layout-shift entry type unavailable' : 'PerformanceObserver',
          bytes: 'Playwright response bodies and inline scripts',
        },
        samples, medians: {
          lcpMs: median('lcpMs'), cls: median('cls'),
          scriptGzipBytes: median('scriptGzipBytes'), portraitBytes: median('portraitBytes'),
        }, budgets: { lcpMs: 2500, cls: 0.1, scriptGzipBytes: 102_400, portraitBytes: 204_800 },
      };
      console.log(`Q7 ${JSON.stringify(report)}`);
      await info.attach('performance.json', { body: JSON.stringify(report, null, 2), contentType: 'application/json' });
    });
  });
}

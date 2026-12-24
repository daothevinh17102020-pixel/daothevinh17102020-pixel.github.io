import { existsSync } from 'node:fs';
import { rename, rmdir } from 'node:fs/promises';
import { defineConfig } from 'astro/config';

// Astro 5 treats only the root /404 as a status page in directory builds.
const localized404 = {
  name: 'localized-404',
  hooks: {
    'astro:build:done': async ({ dir }) => {
      const page = new URL('vi/404/index.html', dir);
      if (!existsSync(page)) return;
      const target = new URL('vi/404.html', dir);
      if (existsSync(target)) throw new Error('Duplicate Vietnamese 404 page');
      await rename(page, target);
      // Only remove the empty directory left by Astro's directory-format route.
      await rmdir(new URL('vi/404/', dir));
    },
  },
};

export default defineConfig({
  site: process.env.SITE_URL?.trim() || undefined,
  output: 'static',
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'auto' },
  integrations: [localized404],
  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'vi'],
    routing: { prefixDefaultLocale: false },
  },
});

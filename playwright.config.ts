import { defineConfig, devices } from '@playwright/test';
// @ts-ignore The project omits @types/node. Node 24 provides this builtin at runtime.
import process from 'node:process';

const port = process.env.PREVIEW_PORT?.trim() || '4321';
const baseURL = `http://127.0.0.1:${port}`;

export default defineConfig({
  testDir: './tests',
  timeout: 60_000,
  expect: { timeout: 7_000 },
  reporter: 'list',
  use: {
    baseURL,
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        launchOptions: { ignoreDefaultArgs: ['--disable-back-forward-cache'] },
      },
    },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  ],
  webServer: {
    command: 'node tools/serve-dist.mjs',
    url: baseURL,
    env: { PORT: port },
    reuseExistingServer: true,
    timeout: 20_000,
  },
});

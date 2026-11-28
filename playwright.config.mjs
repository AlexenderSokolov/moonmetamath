import { defineConfig } from '@playwright/test';

const localPort = Number(process.env.MOONMM_WEB_PORT || '4173');
if (!Number.isInteger(localPort) || localPort < 1 || localPort > 65535) {
  throw new Error('Invalid MOONMM_WEB_PORT');
}
const localOrigin = `http://127.0.0.1:${localPort}`;

export default defineConfig({
  testDir: './tests/web',
  outputDir: `${process.env.MOONMETAMATH_BROWSER_OUT || './artifacts/browser-v03'}/results`,
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 90000,
  reporter: [['list'], ['json', { outputFile: `${process.env.MOONMETAMATH_BROWSER_OUT || 'artifacts/browser-v03'}/results.json` }]],
  use: { baseURL: process.env.MOONMM_WEB_URL || localOrigin, browserName: 'chromium', trace: 'retain-on-failure', screenshot: 'only-on-failure' },
  webServer: process.env.MOONMM_WEB_URL ? undefined : { command: `node scripts/serve.mjs --port ${localPort}`, url: `${localOrigin}/web/`, reuseExistingServer: false },
});

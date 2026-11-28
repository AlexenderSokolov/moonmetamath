import { defineConfig } from '@playwright/test';
import { existsSync } from 'node:fs';
import { cWasmAssetPaths } from './scripts/c-wasm-assets.mjs';

const localPort = Number(process.env.MOONMM_WEB_PORT || '4173');
if (!Number.isInteger(localPort) || localPort < 1 || localPort > 65535) {
  throw new Error('Invalid MOONMM_WEB_PORT');
}
const localOrigin = `http://127.0.0.1:${localPort}`;
const testCWasm = process.env.MOONMM_TEST_C_WASM === undefined
  ? existsSync(new URL(cWasmAssetPaths[0], import.meta.url))
  : process.env.MOONMM_TEST_C_WASM === '1';

export default defineConfig({
  testDir: './tests/web',
  testIgnore: testCWasm ? [] : ['**/c-wasm.spec.mjs'],
  outputDir: `${process.env.MOONMETAMATH_BROWSER_OUT || './artifacts/browser-v03'}/results`,
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 90000,
  reporter: [['list'], ['json', { outputFile: `${process.env.MOONMETAMATH_BROWSER_OUT || 'artifacts/browser-v03'}/results.json` }]],
  use: { baseURL: process.env.MOONMM_WEB_URL || localOrigin, browserName: 'chromium', trace: 'retain-on-failure', screenshot: 'only-on-failure' },
  webServer: process.env.MOONMM_WEB_URL ? undefined : { command: `node scripts/serve.mjs --port ${localPort}`, url: `${localOrigin}/web/`, reuseExistingServer: false },
});

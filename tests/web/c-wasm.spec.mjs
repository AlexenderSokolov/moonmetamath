import { test, expect } from '@playwright/test';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const workbench = process.env.MOONMM_WEB_URL || '/web/';
const exercise = resolve('examples/exercises/01-first-steps.mm');
const status = page => page.locator('#c-check-status');
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');

async function expectIdentity(page, input) {
  const identity = page.locator('#c-check-identity');
  if (await page.evaluate(() => Boolean(window.crypto?.subtle))) {
    await expect(identity).toContainText(input);
    await expect(identity).toContainText(/检查器 WebAssembly SHA-256 [a-f0-9]{64}/);
  } else await expect(identity).toBeEmpty();
}

async function checkFile(page, name, text) {
  const bytes = Buffer.from(text, 'ascii');
  await page.locator('#c-check-file').setInputFiles({ name, mimeType: 'text/plain', buffer: bytes });
  await page.locator('#c-check-file-submit').click();
  return sha256(bytes);
}

async function exportProof(page, label) {
  await page.locator('#export-label').fill(label);
  const downloaded = page.waitForEvent('download');
  await page.locator('#export').click();
  const download = await downloaded;
  expect(download.suggestedFilename()).toBe(label + '.mm');
  return sha256(await readFile(await download.path()));
}

async function completeExercise(page) {
  await expect(page.locator('#restart')).toBeEnabled({ timeout: 30000 });
  await page.locator('.upload > summary').click();
  await page.locator('#files').setInputFiles(exercise);
  await page.locator('#load-upload').click();
  await expect(page.locator('#target-label')).toHaveText('first-steps');
  for (const [step, label] of ['wph', 'identity'].entries()) {
    await page.locator('#label').fill(label);
    await page.locator('#apply').click();
    await expect(page.locator('#step-count')).toHaveText((step + 1) + ' 步已确认');
  }
  await page.locator('#finish').click();
  await expect(page.locator('#export')).toBeEnabled();
}

test('c-wasm-files: the file picker checks original bytes and shows the C diagnosis', async ({ page }) => {
  await page.goto(workbench);
  const input = await readFile(exercise, 'ascii');
  const proof = input.replace('$= ?', '$= wph identity');
  const valid = await checkFile(page, 'valid.mm', proof);
  await expect(status(page)).toHaveText('valid.mm · 独立 C 检查通过');
  await expectIdentity(page, valid);
  await page.locator('#c-check-output summary').click();
  await expect(page.locator('#c-check-raw')).toContainText('All proofs in the database were verified');

  const commented = await checkFile(page, 'commented.mm', '$( The token $[ starts an include outside a comment. $)\n' + proof);
  await expect(status(page)).toHaveText('commented.mm · 独立 C 检查通过');
  await expectIdentity(page, commented);

  const noFinalNewline = await checkFile(page, 'no-final-newline.mm', proof.trimEnd());
  await expect(status(page)).toHaveText('no-final-newline.mm · 独立 C 检查通过');
  await expectIdentity(page, noFinalNewline);
  await page.locator('#c-check-output summary').click();
  await expect(page.locator('#c-check-raw')).toContainText('last line in file "candidate.mm" is incomplete');

  const invalid = await checkFile(page, 'invalid.mm', input.replace('$= ?', '$= identity'));
  await expect(status(page)).toHaveText('invalid.mm · 独立 C 检查拒绝了证明');
  await expectIdentity(page, invalid);
  await page.locator('#c-check-output summary').click();
  await expect(page.locator('#c-check-raw')).toContainText('At proof step 1, statement "identity" requires a hypothesis');
  await expect(page.locator('#c-check-file')).toHaveValue('');
});

test('c-wasm-concurrent-export: an export during checking preserves the active result', async ({ page }) => {
  await page.addInitScript(() => {
    const NativeWorker = window.Worker;
    window.holdCResult = true;
    window.Worker = class extends NativeWorker {
      constructor(url, ...args) {
        super(url, ...args);
        this.isCChecker = new URL(url, location.href).pathname.endsWith('/c-check-worker.mjs');
      }
      addEventListener(type, listener, ...args) {
        if (type !== 'message' || !this.isCChecker) return super.addEventListener(type, listener, ...args);
        super.addEventListener(type, event => {
          if (window.holdCResult) window.deliverCResult = () => listener(event);
          else listener(event);
        }, ...args);
      }
    };
  });
  await page.goto(workbench);
  await completeExercise(page);
  const first = await exportProof(page, 'checked-first');
  await page.locator('#c-check').click();
  await expect(status(page)).toHaveText('checked-first.mm · 正在独立检查…');
  await page.waitForFunction(() => typeof window.deliverCResult === 'function');
  const second = await exportProof(page, 'checked-second');
  expect(second).not.toBe(first);
  await expect(status(page)).toHaveText('checked-first.mm · 正在独立检查…');
  await page.evaluate(() => {
    window.holdCResult = false;
    window.deliverCResult();
  });
  await expect(status(page)).toHaveText('checked-first.mm · 独立 C 检查通过');
  await expectIdentity(page, first);
  await page.locator('#c-check-output summary').click();
  await expect(page.locator('#c-check-raw')).toContainText('All proofs in the database were verified');
  await page.locator('#c-check').click();
  await expect(status(page)).toHaveText('checked-second.mm · 独立 C 检查通过');
  await expectIdentity(page, second);
});

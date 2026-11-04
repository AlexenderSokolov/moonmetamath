import { test, expect } from '@playwright/test';

const fixture = proof => `$c t $.\na $a t $.\np $p t $=\n  ${proof} $.\n`;
const file = (name, text) => ({ name, mimeType: 'text/plain', buffer: Buffer.from(text) });

for (const sample of [
  {
    name: 'ordinary proof token',
    files: [file('ordinary.mm', fixture('a missing'))],
    code: 'UnknownLabel', position: 'ordinary.mm:4:5', outcome: '无效',
  },
  {
    name: 'compressed prefix character',
    files: [file('compressed.mm', fixture('( a ) U?'))],
    code: 'DanglingCompressedPrefix', position: 'compressed.mm:4:10', outcome: '无效',
  },
  {
    name: 'included source token',
    files: [file('main.mm', '$[ child.mm $]\n'), file('child.mm', fixture('a missing'))],
    code: 'UnknownLabel', position: 'child.mm:4:5', outcome: '无效',
  },
]) {
  test(`proof diagnostics: browser shows the ${sample.name} location`, async ({ page }) => {
    await page.goto(process.env.MOONMM_WEB_URL || '/web/');
    await expect(page.locator('#activity')).not.toHaveClass(/busy/, { timeout: 30000 });
    await expect(page.locator('#restart')).toBeEnabled();
    await page.locator('.upload > summary').click();
    await page.locator('#files').setInputFiles(sample.files);
    if (sample.files.length > 1) await page.locator('#entry').selectOption('main.mm');
    await page.locator('#load-upload').click();
    await expect(page.locator('#activity')).not.toHaveClass(/busy/);
    await expect(page.locator('#target-label')).toHaveText('p');
    await expect(page.locator('#report')).toContainText(sample.outcome);
    await expect(page.locator('#notice')).toBeVisible();
    await expect(page.locator('#notice-content')).toContainText(sample.code);
    await expect(page.locator('#notice-content')).toContainText(`（${sample.position}）`);
  });
}

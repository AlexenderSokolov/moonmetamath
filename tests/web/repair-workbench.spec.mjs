import { test, expect } from '@playwright/test';
import { mkdir, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const downloads = resolve(process.env.MOONMETAMATH_BROWSER_OUT || 'artifacts/browser-v03', 'downloads');

async function submitPairedRound(page, candidates) {
  for (const [index, candidate] of candidates.entries()) {
    const slot = index + 1;
    await page.locator(`#repair-path-${slot}`).selectOption(candidate.path_id);
    await page.locator(`#repair-base-${slot}`).selectOption(candidate.base);
    await page.locator(`#repair-labels-${slot}`).fill(candidate.labels.join(' '));
  }
  if (candidates.length === 1) await page.locator('#repair-labels-2').fill('');
  await page.locator('#repair-submit').click();
}

test('repair explains a skipped replay and a skipped sibling using native results', async ({ page }) => {
  await page.goto(process.env.MOONMM_WEB_URL || '/web/');
  await expect(page.locator('#restart')).toBeEnabled({ timeout: 30000 });
  const results = await page.evaluate(async () => {
    const { create_dispatcher } = await import('/dist/moonmetamath-core.mjs');
    const { renderRepair } = await import('/web/repair.mjs');
    const dispatch = create_dispatcher();
    const run = (operation, fields) => {
      const response = JSON.parse(dispatch(JSON.stringify({ schema_version: 1, request_id: operation, operation, ...fields })));
      if (response.status !== 'ok') throw new Error(JSON.stringify(response));
      return response.data;
    };
    const text = '$c t a c $. axa $a t a $. ${ h $e t a $. keep $a t a $. rule $a t c $. $} target $p t c $= ? $.';
    const { database_id } = run('load', { entry: 'case.mm', sources: [{ source_id: 'case.mm', text }] });
    run('verify', { database_id });
    const start = initial_labels => run('repair_start', { database_id, target_label: 'target', mode: 'search', initial_labels }).repair_id;
    const step = (repair_id, expected_round, candidates) => run('repair_try', { repair_id, expected_round, candidates });
    const repair = start(['axa', ...Array(510).fill('keep')]);
    step(repair, 1, [{ base: 'current', labels: ['keep', 'keep'] }]);
    const current = { base: 'current', labels: ['rule'] };
    renderRepair(step(repair, 2, [{ base: 'checkpoint', labels: ['rule'] }, current]), false);
    const limit = document.querySelector('#repair-attempts li').textContent;
    renderRepair(step(start(['axa']), 1, [current, current]), false);
    return { limit, stopped: document.querySelectorAll('#repair-attempts li')[1].textContent };
  });
  expect(results.limit).toContain('剩余额度不足以完成重放并至少试一步');
  expect(results.stopped).toContain('本轮已提前结束');
  expect(results.stopped).toContain('执行 0 次');
});

test('repair: inspect both baselines, save the selected prefix and export the native candidate', async ({ page }) => {
  await page.goto(process.env.MOONMM_WEB_URL || '/web/');
  await expect(page.locator('#restart')).toBeEnabled({ timeout: 30000 });
  await page.locator('.upload > summary').click();
  const buffer = Buffer.from('$c t a b c $. axa $a t a $. axb $a t b $. ${ h $e t a $. rule $a t c $. $} target $p t c $= ? $.');
  await page.locator('#files').setInputFiles({ name: 'repair-case.mm', mimeType: 'text/plain', buffer });
  await page.locator('#load-upload').click();
  await expect(page.locator('#target-label')).toHaveText('target');
  await page.locator('#label').fill('axa');
  await page.locator('#apply').click();
  await expect(page.locator('#step-count')).toHaveText('1 步已确认');

  await page.getByRole('button', { name: '开启修复' }).click();
  await expect(page.locator('#repair-current-stack')).toContainText('t a');
  await expect(page.locator('#repair-checkpoint-stack')).toHaveText('本轮暂无检查点');
  await expect(page.locator('#apply')).toBeDisabled();

  await page.locator('#repair-labels-1').fill('axb rule');
  await page.locator('#repair-submit').click();
  await expect(page.locator('#repair-status')).toContainText('第 2 / 4 轮');
  await expect(page.locator('#repair-current-stack')).toContainText('t b');
  await expect(page.locator('#repair-checkpoint-stack')).toContainText('t a');
  await expect(page.locator('#repair-checkpoint-stack')).not.toContainText('t b');
  await expect(page.locator('#repair-attempts')).toContainText('EssentialMismatch');
  await expect(page.locator('#repair-attempts')).toContainText('失败时的栈位 2');
  await expect(page.locator('#repair-attempts')).toContainText('期望 t a');
  await expect(page.locator('#repair-attempts')).toContainText('实际 t b');

  await page.locator('#repair-labels-1').fill('rule');
  await page.locator('#repair-base-2').selectOption('checkpoint');
  await page.locator('#repair-labels-2').fill('rule');
  await page.locator('#repair-submit').click();
  await expect(page.locator('#repair-status')).toContainText('已得到原生候选');
  await expect(page.locator('#repair-attempts li').nth(1)).toContainText('已选中');
  await expect(page.locator('#repair-current-stack')).toContainText('t c');

  await mkdir(downloads, { recursive: true });
  const candidateEvent = page.waitForEvent('download');
  await page.locator('#export-label').fill('browser-repaired');
  await page.locator('#export').click();
  const candidate = resolve(downloads, 'browser-repair-proof.mm');
  await (await candidateEvent).saveAs(candidate);
  expect(await readFile(candidate, 'ascii')).toMatch(/browser-repaired \$p t c \$= axa rule \$\./);

  const notebookEvent = page.waitForEvent('download');
  await page.locator('#save-work').click();
  const notebook = resolve(downloads, 'browser-repair-work.json');
  await (await notebookEvent).saveAs(notebook);
  const saved = JSON.parse(await readFile(notebook, 'utf8'));
  expect(saved.actions).toEqual([{ operation: 'apply_label', label: 'axa' }, { operation: 'apply_label', label: 'rule' }]);
  expect(saved.completed).toBe(true);

  await page.getByRole('button', { name: '返回手动构造' }).click();
  await expect(page.locator('#stack')).toContainText('t a');
  await expect(page.locator('#step-count')).toHaveText('1 步已确认');
  await expect(page.locator('#export')).toBeDisabled();
  await page.locator('#import-work').setInputFiles(notebook);
  await expect(page.locator('#step-count')).toHaveText('2 步已确认');
  await expect(page.locator('#stack')).toContainText('t c');
  await expect(page.locator('#export')).toBeEnabled();
});

test('repair: paired workbench follows the frozen plan, restores a held path and exports its proof', async ({ page }) => {
  const plan = JSON.parse(await readFile(resolve('examples/repair/paired-plan.json'), 'utf8'));
  await page.goto(process.env.MOONMM_WEB_URL || '/web/');
  await expect(page.locator('#restart')).toBeEnabled({ timeout: 30000 });
  await page.locator('.upload > summary').click();
  await page.locator('#files').setInputFiles(resolve('examples/repair/paired-workbench.mm'));
  await page.locator('#load-upload').click();
  await expect(page.locator('#target-label')).toHaveText('target');
  await page.locator('#repair-mode').selectOption(plan.mode);
  await page.locator('#repair-selection').selectOption(plan.selection);
  await page.locator('#repair-path-limit').selectOption('1');
  await page.getByRole('button', { name: '开启修复' }).click();

  await submitPairedRound(page, plan.rounds[0].candidates);
  await expect(page.locator('#repair-attempts')).toContainText('已按排序保留 1 条路径');
  await expect(page.locator('#repair-paths article')).toHaveCount(1);
  await page.getByRole('button', { name: '返回手动构造' }).click();
  await page.locator('#repair-path-limit').selectOption(String(plan.path_limit));
  await page.getByRole('button', { name: '开启修复' }).click();

  await submitPairedRound(page, plan.rounds[0].candidates);
  await expect(page.locator('#repair-paths article')).toHaveCount(2);
  await expect(page.locator('[data-repair-path="p1-1"]')).toContainText('t a');
  await submitPairedRound(page, plan.rounds[1].candidates);
  const held = page.locator('[data-repair-path="p2-hold-1"]');
  await expect(held).toContainText('沿用 p1-1');
  await held.getByText('已确认的动作', { exact: true }).click();
  await expect(held.getByText('axa keep', { exact: true })).toBeVisible();
  await expect(page.locator('#repair-attempts')).toContainText('原路径保留为 p2-hold-1');
  await expect(page.locator('#repair-attempts')).toContainText('EssentialMismatch');
  await expect(page.locator('#repair-attempts')).toContainText('期望 t b');
  await expect(page.locator('#repair-attempts')).toContainText('实际 t a');

  await submitPairedRound(page, plan.rounds[2].candidates);
  await expect(page.locator('#repair-status')).toContainText('已得到原生候选');
  await expect(page.locator('#repair-status')).toContainText('已用 8 / 1024 次执行');
  await expect(page.locator('#repair-attempts li').nth(1)).toContainText('已选中');
  await expect(page.locator('#repair-attempts li').nth(1)).toContainText('未重试原失败义务 · need-b');

  await mkdir(downloads, { recursive: true });
  const proofEvent = page.waitForEvent('download');
  await page.locator('#export-label').fill('paired-workbench-result');
  await page.locator('#export').click();
  const proof = resolve(downloads, 'browser-paired-repair-proof.mm');
  await (await proofEvent).saveAs(proof);
  expect(await readFile(proof, 'ascii')).toMatch(/paired-workbench-result \$p t c \$= axa keep rule \$\./);

  const savedEvent = page.waitForEvent('download');
  await page.locator('#save-work').click();
  const notebook = resolve(downloads, 'browser-paired-repair-work.json');
  await (await savedEvent).saveAs(notebook);
  const saved = JSON.parse(await readFile(notebook, 'utf8'));
  expect(saved.actions).toEqual(['axa', 'keep', 'rule'].map(label => ({ operation: 'apply_label', label })));
  expect(saved.completed).toBe(true);
  await page.locator('#import-work').setInputFiles(notebook);
  await expect(page.locator('#repair-work')).toBeHidden();
  await expect(page.locator('#step-count')).toHaveText('3 步已确认');
  await expect(page.locator('#stack')).toContainText('t c');
  await expect(page.locator('#export')).toBeEnabled();
});

test('repair progress saves both paths and resumes an independently exportable proof', async ({ page }) => {
  const plan = JSON.parse(await readFile(resolve('examples/repair/paired-plan.json'), 'utf8'));
  await page.goto(process.env.MOONMM_WEB_URL || '/web/');
  await expect(page.locator('#restart')).toBeEnabled({ timeout: 30000 });
  await page.locator('.upload > summary').click();
  await page.locator('#files').setInputFiles(resolve('examples/repair/paired-workbench.mm'));
  await page.locator('#load-upload').click();
  await expect(page.locator('#target-label')).toHaveText('target');
  await page.locator('#operation-budget').selectOption('100000000');
  await page.locator('#repair-mode').selectOption(plan.mode);
  await page.locator('#repair-selection').selectOption(plan.selection);
  await page.locator('#repair-path-limit').selectOption('2');
  await page.locator('#repair-start').click();
  await submitPairedRound(page, plan.rounds[0].candidates);
  await expect(page.locator('#repair-paths article')).toHaveCount(2);
  await submitPairedRound(page, plan.rounds[1].candidates);
  await expect(page.locator('#repair-status')).toContainText('已用 5 / 1024 次执行');

  const save = page.getByRole('button', { name: '保存修复进度' });
  await expect(save).toBeEnabled({ timeout: 2000 });
  await mkdir(downloads, { recursive: true });
  const checkpointFile = resolve(downloads, 'browser-repair-progress.json');
  const saveEvent = page.waitForEvent('download');
  await save.click();
  await (await saveEvent).saveAs(checkpointFile);
  const checkpoint = JSON.parse(await readFile(checkpointFile, 'utf8'));
  expect(checkpoint.schema_version).toBe(2);
  expect(checkpoint.work.schema_version).toBe(1);
  expect(checkpoint.repair.preparation).toEqual({
    database: { max_operations: 10000000 }, session: { max_operations: 10000000 },
  });
  expect(checkpoint.repair.start.limits).toEqual({ max_operations: 100000000 });
  expect(checkpoint.repair.rounds.map(round => round.candidates)).toEqual(plan.rounds.slice(0, 2).map(round => round.candidates));

  async function finishFromSecondary(name) {
    await submitPairedRound(page, [plan.rounds[2].candidates[1]]);
    await expect(page.locator('#repair-status')).toContainText('已得到原生候选');
    const download = page.waitForEvent('download');
    await page.locator('#export-label').fill('browser-resumed-result');
    await page.locator('#export').click();
    const output = resolve(downloads, name);
    await (await download).saveAs(output);
    return readFile(output);
  }

  const uninterrupted = await finishFromSecondary('browser-repair-uninterrupted-proof.mm');
  const tampered = structuredClone(checkpoint);
  tampered.repair.state_sha256 = '0'.repeat(64);
  await page.locator('#import-work').setInputFiles({
    name: 'unmatched-repair.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(tampered)),
  });
  await expect(page.locator('#notice-content')).toContainText('修复状态与保存时不一致');
  await expect(page.locator('#repair-status')).toContainText('已得到原生候选');
  await expect(page.locator('#export')).toBeEnabled();

  await page.evaluate(() => {
    const read = File.prototype.text;
    File.prototype.text = function () {
      if (this.name !== 'delayed-repair.json') return read.call(this);
      return new Promise(resolve => { window.finishRepairRead = () => resolve(read.call(this)); });
    };
  });
  await page.locator('#import-work').setInputFiles({
    name: 'delayed-repair.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(checkpoint)),
  });
  await page.waitForFunction(() => typeof window.finishRepairRead === 'function');
  await page.locator('#cancel').click();
  await page.evaluate(() => window.finishRepairRead());
  await expect(page.locator('#notice-content')).toContainText('已取消导入，当前工作已保留');
  await expect(page.locator('#repair-status')).toContainText('已得到原生候选');
  await expect(page.locator('#export')).toBeEnabled();

  await page.reload();
  await expect(page.locator('#restart')).toBeEnabled({ timeout: 30000 });
  await expect(page.locator('#operation-budget')).toHaveValue('10000000');
  await page.locator('#import-work').setInputFiles(checkpointFile);
  await expect(page.locator('#repair-status')).toContainText('已用 5 / 1024 次执行');
  await expect(page.locator('#repair-paths article')).toHaveCount(2);
  await expect(page.locator('[data-repair-path="p2-hold-1"]')).toBeVisible();
  const resumed = await finishFromSecondary('browser-repair-resumed-proof.mm');
  expect(resumed).toEqual(uninterrupted);
});

test('repair: goal_plan subgoal actions inspect exact rules and append labels end-to-end', async ({ page }) => {
  await page.goto(process.env.MOONMM_WEB_URL || '/web/');
  await expect(page.locator('#restart')).toBeEnabled({ timeout: 30000 });
  await page.locator('.upload > summary').click();
  const filler = Array.from({ length: 25 }, (_, i) => `r${i}_rule $a t a $.`).join(' ');
  const buffer = Buffer.from(`$c t a b c $. ${filler} \${ h $e t b $. rule $a t c $. $} target $p t c $= ? $.`);
  await page.locator('#files').setInputFiles({ name: 'plan-subgoal.mm', mimeType: 'text/plain', buffer });
  await page.locator('#load-upload').click();
  await expect(page.locator('#target-label')).toHaveText('target');
  await page.locator('#repair-plan').click();
  await expect(page.locator('#repair-planning')).toContainText('规划涉及的规则与必要前提');
  const details = page.locator('#repair-planning details');
  const ruleButton = page.locator('#repair-planning .repair-subgoal-rule').first();
  await details.locator('summary').click();
  await expect(ruleButton).toBeVisible();
  await ruleButton.click();
  await expect(ruleButton).toBeVisible();
  await expect(page.locator('#rule-detail')).toContainText('rule · $a');
  await page.locator('#repair-planning .repair-subgoal-append').first().click();
  await expect(page.locator('#repair-labels-1')).toHaveValue('rule');
});

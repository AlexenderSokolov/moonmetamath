import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { root } from '../../bin/host.mjs';

const proof = '$c t a $. ax $a t a $. goal $p t a $= ax $.';
const artifacts = join(root, 'artifacts');
mkdirSync(artifacts, { recursive: true });
const directory = mkdtempSync(join(artifacts, 'c-check-'));

function check(name, text, status, exitCode) {
  const file = join(directory, name + '.mm');
  const bytes = Buffer.from(text, 'utf8');
  writeFileSync(file, bytes);
  const result = spawnSync(process.execPath, ['bin/moonmetamath.mjs', 'check-c', file], {
    cwd: root, encoding: 'utf8',
  });
  assert.ifError(result.error);
  assert.equal(result.status, exitCode, result.stdout + result.stderr);
  const checked = JSON.parse(result.stdout).data;
  assert.equal(checked.status, status, JSON.stringify(checked));
  assert.equal(checked.inputSha256, createHash('sha256').update(bytes).digest('hex'));
  return checked;
}

test('standalone C checks accept ordinary comments that mention include notation', () => {
  const checked = check('ordinary-comment', '$( The token $[ starts an include outside a comment. $)\n' + proof + '\n', 'valid', 0);
  assert.match(checked.stdout, /All proofs in the database were verified/);
});

test('a complete proof passes with a C read warning for its last line', () => {
  const checked = check('no-final-newline', proof, 'valid', 0);
  assert.match(checked.stdout, /last line in file "candidate\.mm" is incomplete/);
  assert.match(checked.stdout, /All proofs in the database were verified/);
});

test('standalone C checks reject include directives and C include markup before running the checker', () => {
  for (const [name, prefix] of [
    ['include', '$[ part.mm $]'],
    ['include-after-comment', '$( The token $[ starts an include outside a comment. $)\n$[ part.mm $]'],
    ['begin-markup', '$( Begin $[ part.mm $] $)'],
    ['skip-markup', '$( Skip $[ part.mm $] $)'],
    ['end-markup', '$( End $[ part.mm $] $)'],
    ['unclosed-comment', '$( An example of $[ notation'],
  ]) {
    const checked = check(name, prefix + '\n' + proof + '\n', 'unsupported', 4);
    assert.equal(checked.code, 'EXPECTED_STANDALONE_PROOF');
    assert.equal(checked.stdout, '');
  }
});

test('unfinished, invalid and proof-free files retain their status without a final newline', () => {
  const unfinished = check('unfinished', proof.replace('$= ax', '$= ?'), 'incomplete', 4);
  assert.match(unfinished.stdout, /not proved/);
  check('invalid', '$c t a b $. ax $a t a $. goal $p t b $= ax $.', 'invalid', 1);
  check('no-proofs', '$c t a $. ax $a t a $.', 'incomplete', 4);
});

test('independent C inputs still require ASCII without a byte order mark', () => {
  check('bom', '\uFEFF' + proof + '\n', 'unsupported', 4);
  check('non-ascii', '$( 中文 $)\n' + proof + '\n', 'unsupported', 4);
});

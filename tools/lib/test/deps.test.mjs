import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { parse } from '../../jsonc.mjs';

const deps = fileURLToPath(new URL('../deps.mjs', import.meta.url));

test('comments and commas before a closing bracket are left out, strings stay', () => {
  assert.deepEqual(parse(`{
    // "a": 1,
    "url": "https://example.com/**/*.*", /* , ] */
    "quote": "\\"// no comment, ]",
    "list": [1, 2, /* the last */ ],
  }`), { url: 'https://example.com/**/*.*', quote: '"// no comment, ]', list: [1, 2] });
});

test('a comment or a string that is not closed is an error', () => {
  assert.throws(() => parse('{} /* open'), /comment is not closed/);
  assert.throws(() => parse('{"a": "open'), /string is not closed/);
});

test('--write rewrites the array of dependencies and nothing else', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'adoc-lib-'));
  const run = (...args) => spawnSync(process.execPath, [deps, ...args], { cwd: dir, encoding: 'utf8' });
  try {
    fs.mkdirSync(`${dir}/.github/abaplint`, { recursive: true });
    fs.writeFileSync(`${dir}/.github/upstream.json`, JSON.stringify({ 'abap-pdf': 'a'.repeat(40) }));
    fs.writeFileSync(`${dir}/.github/702.json`, JSON.stringify({ 'abap-pdf-702': 'b'.repeat(40) }));
    const config = (version) => `{
  // the release of the source
  "syntax": { "version": "${version}" },
  "dependencies": [],
  "rules": {} // none
}
`;
    fs.writeFileSync(`${dir}/abaplint.jsonc`, config('v750'));
    fs.writeFileSync(`${dir}/.github/abaplint/abap_702.jsonc`, config('v702'));
    assert.equal(run().status, 1);
    assert.equal(run('--write').status, 0);
    assert.equal(run().status, 0);
    const text = fs.readFileSync(`${dir}/abaplint.jsonc`, 'utf8');
    assert.match(text, /\/\/ the release of the source/);
    assert.match(text, /\/\/ none/);
    assert.deepEqual(parse(text).dependencies,
      [{ url: 'https://github.com/abap-documents/abap-pdf', folder: '/deps/abap-pdf', files: '/src/**/*.*' }]);
    assert.deepEqual(parse(fs.readFileSync(`${dir}/.github/abaplint/abap_702.jsonc`, 'utf8')).dependencies,
      [{ url: 'https://github.com/abap-documents/abap-pdf', folder: '/../../deps/abap-pdf-702', files: '/src/**/*.*', branch: '702' }]);
  } finally {
    fs.rmSync(dir, { recursive: true });
  }
});

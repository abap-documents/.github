#!/usr/bin/env node
/*
 * adoc-prepare - what abaplint and the transpiler read besides src/, run from
 * the root of a library:
 *
 *   deps/core, deps/sap     the ABAP runtime of the transpiler and the released
 *                           SAP objects, at the commits of pins.json beside
 *                           this script - the same for every repository
 *   deps/<name>             the libraries of .github/upstream.json
 *   deps/<name>-702         their downports, of .github/702.json
 *   node/downport           src/ and the classes of the libraries of
 *                           upstream.json, without their unit tests: what the
 *                           transpiler builds
 *
 * Both manifests are optional. An entry is "<name>": "<commit>" for a
 * repository of abap-documents, or "<name>": { "url", "commit" }. What is
 * already there at the right commit is not fetched again.
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const read = (file) => (fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {});
const entry = (name, value, repository = name) => (typeof value === 'string'
  ? { name, url: `https://github.com/abap-documents/${repository}`, commit: value }
  : { name, url: value.url, commit: value.commit });

const upstream = read('.github/upstream.json');
const downports = read('.github/702.json');
const repositories = [
  ...Object.entries(read(path.join(here, 'pins.json'))).map(([name, value]) => entry(name, value)),
  ...Object.entries(upstream).map(([name, value]) => entry(name, value)),
  ...Object.entries(downports).map(([name, value]) => entry(name, value, name.replace(/-702$/, ''))),
];

for (const { name, url, commit } of repositories) {
  if (!/^[0-9a-f]{40}$/.test(commit ?? '')) throw new Error(`adoc-prepare: ${name} has no full commit`);
  const cwd = path.join('deps', name);
  fs.mkdirSync(cwd, { recursive: true });
  const git = (...args) => execFileSync('git', args, { cwd, encoding: 'utf8' }).trim();
  if (!fs.existsSync(path.join(cwd, '.git'))) git('init', '-q');
  if (fs.existsSync(path.join(cwd, 'src')) && git('rev-parse', 'HEAD') === commit) continue;
  // a network hiccup is not a red test: try three times
  for (let attempt = 1; ; attempt++) {
    try {
      git('fetch', '-q', '--depth=1', url, commit);
      break;
    } catch (error) {
      if (attempt === 3) throw error;
    }
  }
  git('checkout', '-q', '--detach', commit);
}

fs.rmSync('node/downport', { recursive: true, force: true });
fs.cpSync('src', 'node/downport', { recursive: true });
for (const name of Object.keys(upstream)) {
  const root = path.join('deps', name, 'src');
  for (const file of fs.readdirSync(root, { recursive: true })) {
    const base = path.basename(file);
    // the objects, not their tests and not the package of the library
    if (!/^z.*\.(abap|xml)$/.test(base) || base.endsWith('.testclasses.abap')) continue;
    const target = path.join('node/downport', base);
    if (fs.existsSync(target)) throw new Error(`adoc-prepare: ${base} is there twice`);
    fs.writeFileSync(target, fs.readFileSync(path.join(root, file), 'utf8')
      .replace(/<WITH_UNIT_TESTS>X<\/WITH_UNIT_TESTS>/g, ''));
  }
}

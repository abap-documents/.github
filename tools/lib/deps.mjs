#!/usr/bin/env node
/*
 * adoc-deps - the "dependencies" of the abaplint configurations of a library
 * follow from its manifests; this script says so, or writes them.
 *
 *   adoc-deps            compare, exit 1 on a difference
 *   adoc-deps --write    rewrite the arrays that differ
 *
 * It reads abaplint.jsonc, cloud.jsonc and .github/abaplint/*.jsonc. In each:
 *
 *   - an entry of another organisation (the SAP objects, the ABAP runtime)
 *     stays; its folder is the one adoc-prepare fills, deps/<name of
 *     pins.json>
 *   - then one entry per library of .github/upstream.json, folder
 *     deps/<name> - in a configuration for 7.02 ("syntax.version": "v702")
 *     per library of .github/702.json instead, folder deps/<name>-702 and
 *     "branch": "702"
 *
 * With the folders, abaplint reads the pinned commits adoc-prepare checked
 * out; where they are missing (the abaplint app on GitHub) it clones the url.
 * Only the array is rewritten: comments and the rest of a file stay.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const write = process.argv.includes('--write');
const read = (file) => (fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {});
const pins = read(path.join(here, 'pins.json'));
const upstream = read('.github/upstream.json');
const downports = read('.github/702.json');
const OWN = 'https://github.com/abap-documents/';
const url = (name, value) => (typeof value === 'string' ? OWN + name : value.url);

// where the comments are and where the array of "dependencies" is: one pass
// over the text that knows strings
function scan(text) {
  let plain = '';
  let array = null;
  let depth = 0;
  let key = null;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === '"') {
      let j = i + 1;
      while (text[j] !== '"') j += text[j] === '\\' ? 2 : 1;
      const string = text.slice(i, j + 1);
      if (depth === 1 && /^\s*:/.test(text.slice(j + 1))) key = JSON.parse(string);
      plain += string;
      i = j;
    } else if (ch === '/' && text[i + 1] === '/') {
      while (i < text.length && text[i] !== '\n') i++;
      plain += '\n';
    } else if (ch === '/' && text[i + 1] === '*') {
      i = text.indexOf('*/', i) + 1;
    } else {
      if (ch === '[' || ch === '{') {
        if (ch === '[' && depth === 1 && key === 'dependencies' && !array) array = { start: i, depth };
        depth++;
      } else if (ch === ']' || ch === '}') {
        depth--;
        if (array && array.end === undefined && depth === array.depth) array.end = i + 1;
      }
      plain += ch;
    }
  }
  return { config: JSON.parse(plain), array };
}

function expected(file, config) {
  const up = path.dirname(file) === '.' ? '' : `/${path.relative(path.dirname(file), '.').split(path.sep).join('/')}`;
  const result = [];
  for (const dependency of config.dependencies ?? []) {
    if (dependency.url?.startsWith(OWN)) continue;
    const name = Object.keys(pins).find((pin) => pins[pin].url === dependency.url);
    if (!name) throw new Error(`adoc-deps: ${file} names ${dependency.url}, which pins.json does not know`);
    result.push({ url: dependency.url, folder: `${up}/deps/${name}`, files: dependency.files });
  }
  const downport = config.syntax?.version === 'v702';
  for (const [name, value] of Object.entries(downport ? downports : upstream)) {
    result.push({
      url: url(name.replace(/-702$/, ''), value),
      folder: `${up}/deps/${name}`,
      files: '/src/**/*.*',
      ...(downport ? { branch: '702' } : {}),
    });
  }
  return result;
}

const canonical = (list) => JSON.stringify(list.map((item) => Object.fromEntries(
  Object.entries(item).sort(([a], [b]) => a.localeCompare(b)))));

const files = ['abaplint.jsonc', 'cloud.jsonc'].filter((file) => fs.existsSync(file));
if (fs.existsSync('.github/abaplint')) {
  for (const file of fs.readdirSync('.github/abaplint').sort()) {
    if (file.endsWith('.jsonc')) files.push(path.join('.github/abaplint', file));
  }
}

let different = 0;
for (const file of files) {
  const text = fs.readFileSync(file, 'utf8');
  const { config, array } = scan(text);
  if (!array) continue;
  const list = expected(file, config);
  if (canonical(list) === canonical(config.dependencies)) continue;
  different++;
  if (!write) {
    console.error(`adoc-deps: the dependencies of ${file} do not follow from the manifests - run adoc-deps --write`);
    continue;
  }
  const line = text.slice(text.lastIndexOf('\n', array.start) + 1, array.start);
  const indent = /^\s*/.exec(line)[0];
  // one level: what the first entry of the array has more than the line of its key
  const first = /\n([ \t]*)\S/.exec(text.slice(array.start, array.end));
  const unit = first && first[1].length > indent.length ? first[1].slice(indent.length) : '  ';
  const body = JSON.stringify(list, null, unit).split('\n').map((l, i) => (i ? indent + l : l)).join('\n');
  fs.writeFileSync(file, text.slice(0, array.start) + body + text.slice(array.end));
  console.log(`adoc-deps: ${file} written`);
}
if (!different) console.log(`adoc-deps: ${files.length} configurations follow from the manifests`);
process.exit(different && !write ? 1 : 0);

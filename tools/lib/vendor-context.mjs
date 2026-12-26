#!/usr/bin/env node
/*
 * adoc-vendor-context - the copies a library carries of the classes of
 * abap-util/technical-api, written from a checkout of technical-api. Run from
 * the root of the library:
 *
 *   adoc-vendor-context <technical-api checkout>           write the copies
 *   adoc-vendor-context <technical-api checkout> --check   compare, write nothing
 *
 * The classes of a library reach the system only through the context class
 * of technical-api and raise its exception. abapGit has no dependencies, so
 * the library carries copies under its own names. Which ones, says its
 * .github/abap-util.json - the manifest technical-api's sync-check reads too:
 *
 *   "rename": [["<name here>", "<name in technical-api>"], ...]
 *   "copies": [{ "copy": "src/<file here>", "master": "src/<file there>", "trimmed": true }, ...]
 *
 * A copy with "trimmed" holds the members the classes of the library and
 * their tests name (<name here>=>member), the class_constructor, and
 * everything those name in turn - until nothing is added. A word that is the
 * name of a member counts, wherever it stands: the copy may hold a member too
 * many, never one too few. The other copies are whole. Every copy loses the
 * flag of its test include, because the tests stay in technical-api.
 *
 * technical-api stays the master: a fix is made there and taken over with
 * this script; then "commit" of the manifest moves to the commit of the
 * checkout.
 */
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const check = args.includes('--check');
const master = args.find((arg) => arg !== '--check');
const manifest = JSON.parse(fs.readFileSync('.github/abap-util.json', 'utf8'));
if (!master || !manifest.copies.every((copy) => fs.existsSync(path.join(master, copy.master)))) {
  console.error('usage: adoc-vendor-context <technical-api checkout> [--check]');
  process.exit(2);
}

const rename = (text) => manifest.rename.reduce(
  (acc, [to, from]) => acc.replaceAll(from, to).replaceAll(from.toUpperCase(), to.toUpperCase()), text);
const className = (file) => path.basename(file).split('.')[0];
const COPIES = new Set(manifest.copies.map((copy) => className(copy.copy)));
const whole = manifest.copies.filter((copy) => !copy.trimmed)
  .map((copy) => rename(fs.readFileSync(path.join(master, copy.master), 'utf8')));

// the code of a line: no comment, the literals blanked - where a statement ends
function code(line) {
  if (/^\s*\*/.test(line)) return '';
  let out = '';
  let quote = null;
  for (const ch of line) {
    if (quote) {
      if (ch === quote) quote = null;
      out += ' ';
    } else if (ch === '`' || ch === "'" || ch === '|') {
      quote = ch;
      out += ' ';
    } else if (ch === '"') {
      break;
    } else {
      out += ch;
    }
  }
  return out;
}

// the words of a text: what could be the name of a member
const words = (text) => new Set(text.toLowerCase().match(/[a-z_][a-z0-9_]*/g) ?? []);

// the names a statement of the definition declares
function declared(statement) {
  const text = statement.map(code).join(' ').toLowerCase().replace(/\s+/g, ' ').trim();
  const m = /^(class-methods|methods|types|constants|data|class-data|aliases|events|class-events)\b:?\s*(.*)$/.exec(text);
  if (!m) return [];
  const body = m[2];
  const begin = /begin of (?:enum )?([a-z_][a-z0-9_]*)/.exec(body);
  if (begin) return [begin[1]];
  // a chain: the first word of every part
  return body.split(',').map((part) => /^\s*([a-z_][a-z0-9_]*)/.exec(part)?.[1]).filter(Boolean);
}

// a copy of a class with the members the library names, and what they name
function trim(copy) {
  const source = fs.readFileSync(path.join(master, copy.master), 'utf8');
  const lines = source.split('\n');
  const start = lines.findIndex((l) => /^CLASS \S+ IMPLEMENTATION\./i.test(l));
  const definition = lines.slice(0, start);
  const implementation = lines.slice(start);

  // the definition in chunks: a statement with the comments and blank lines before it
  const chunks = [];
  let pending = [];
  let open = false;
  for (const line of definition) {
    pending.push(line);
    const c = code(line).trim();
    if (c) open = true;
    if (open && c.endsWith('.')) {
      chunks.push({ lines: pending, names: declared(pending.filter((l) => code(l).trim())) });
      pending = [];
      open = false;
    }
  }
  const tail = pending;

  // the implementation in methods
  const methods = new Map();
  const implChunks = [];
  for (let i = 0; i < implementation.length; i++) {
    const m = /^\s*METHOD\s+([^\s.]+)\s*\./i.exec(implementation[i]);
    if (!m) {
      implChunks.push({ lines: [implementation[i]] });
      continue;
    }
    let j = i;
    while (j < implementation.length && !/^\s*ENDMETHOD\s*\./i.test(implementation[j])) j++;
    if (j === implementation.length) throw new Error(`adoc-vendor-context: METHOD ${m[1]} of ${copy.master} has no ENDMETHOD`);
    const chunk = { lines: implementation.slice(i, j + 1), method: m[1].toLowerCase() };
    methods.set(chunk.method, chunk);
    implChunks.push(chunk);
    i = j;
  }

  const members = new Map();
  for (const chunk of chunks) for (const name of chunk.names) members.set(name, chunk);

  // the roots: what the classes of the library, their tests and the whole copies name
  const name = className(copy.copy);
  const roots = new Set(['class_constructor']);
  const users = [...whole];
  for (const file of fs.readdirSync('src')) {
    if (!file.endsWith('.abap') || [...COPIES].some((c) => file.startsWith(`${c}.`))) continue;
    users.push(fs.readFileSync(path.join('src', file), 'utf8'));
  }
  for (const text of users) {
    for (const m of text.toLowerCase().matchAll(new RegExp(`${name}=>([a-z_][a-z0-9_]*)`, 'g'))) roots.add(m[1]);
  }

  // the closure
  const keep = new Set();
  const queue = [...roots];
  while (queue.length) {
    const name = queue.pop();
    if (keep.has(name)) continue;
    if (!members.has(name) && !methods.has(name)) continue;
    keep.add(name);
    const text = [...(members.get(name)?.lines ?? []), ...(methods.get(name)?.lines ?? [])].join('\n');
    for (const word of words(text)) {
      if (!keep.has(word) && (members.has(word) || methods.has(word))) queue.push(word);
    }
  }
  const missing = [...roots].filter((r) => !members.has(r) && !methods.has(r));
  if (missing.length) throw new Error(`adoc-vendor-context: the master has no ${missing.join(', ')}`);

  const out = [];
  for (const chunk of chunks) {
    if (chunk.names.length === 0 || chunk.names.some((n) => keep.has(n))) out.push(...chunk.lines);
  }
  out.push(...tail);
  for (const chunk of implChunks) {
    if (!chunk.method || keep.has(chunk.method)) out.push(...chunk.lines);
  }
  // no run of blank lines where members were left out
  const text = rename(out.join('\n')).replace(/\n(\s*\n){2,}/g, '\n\n');
  return { text, kept: keep.size, of: new Set([...members.keys(), ...methods.keys()]).size };
}

// the copies carry no test include: the flag goes, with the indentation of
// its line - left behind, it moved </VSEOCLASS> and abapGit wrote the file
// back differently on the next pull
const sidecar = (file) => rename(fs.readFileSync(path.join(master, file.replace(/\.abap$/, '.xml')), 'utf8'))
  .replace(/^[ \t]*<WITH_UNIT_TESTS>X<\/WITH_UNIT_TESTS>\n/m, '');

let different = 0;
for (const copy of manifest.copies) {
  const trimmed = copy.trimmed ? trim(copy) : null;
  const files = [
    [copy.copy, trimmed ? trimmed.text : rename(fs.readFileSync(path.join(master, copy.master), 'utf8'))],
    [copy.copy.replace(/\.abap$/, '.xml'), sidecar(copy.master)],
  ];
  for (const [file, content] of files) {
    if (!check) {
      fs.writeFileSync(file, content);
    } else if (!fs.existsSync(file) || fs.readFileSync(file, 'utf8') !== content) {
      console.error(`adoc-vendor-context: ${file} differs from the master`);
      different++;
    }
  }
  console.log(`adoc-vendor-context: ${copy.copy}` + (trimmed
    ? ` - ${trimmed.kept} members of ${trimmed.of}, ${trimmed.text.split('\n').length} lines` : ''));
}
process.exit(different ? 1 : 0);

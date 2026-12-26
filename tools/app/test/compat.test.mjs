import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import {spawnSync} from "node:child_process";
import {fileURLToPath} from "node:url";

const compat = fileURLToPath(new URL("../compat.mjs", import.meta.url));

// An app without dependencies. The abaplint in it notes the configuration it is
// given and answers with the status.
function app(t, status = 0) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "adoc-app-"));
  t.after(() => fs.rmSync(dir, {recursive: true}));
  for (const folder of [".github", ".deps", "src", "node_modules/.bin"]) fs.mkdirSync(path.join(dir, folder), {recursive: true});
  fs.writeFileSync(dir + "/.github/702.json", "{}");
  fs.writeFileSync(dir + "/src/zcl_a.clas.abap", "* source  \n");
  fs.writeFileSync(dir + "/abaplint.jsonc", `{
    "dependencies": [],
    "syntax": {"version": "v750"}, // the oldest release of the source
    "rules": {
      "check_syntax": true,
      /* style: the rewritten source cannot keep it */
      "prefer_inline": true,
      "line_length": {"length": 200},
    },
  }`);
  fs.writeFileSync(dir + "/node_modules/.bin/abaplint", `#!/bin/sh
{ echo "$@"; cat lint.jsonc; echo; } >> "${dir}/calls"
exit ${status}
`, {mode: 0o755});
  const result = spawnSync(process.execPath, [compat, "--publish"], {cwd: dir, encoding: "utf8"});
  const lines = fs.readFileSync(dir + "/calls", "utf8").trim().split("\n");
  const calls = [];
  for (let i = 0; i < lines.length; i += 2) calls.push({args: lines[i], config: JSON.parse(lines[i + 1])});
  return {dir, result, calls};
}

test("a configuration with comments is read, and only what decides on syntax is applied", t => {
  const {dir, result, calls} = app(t);
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(calls.map(call => [call.args, call.config.syntax.version]),
    [["lint.jsonc", "Cloud"], ["--fix lint.jsonc", "v702"], ["lint.jsonc", "v702"]]);
  assert.deepEqual(Object.keys(calls[0].config.rules), ["check_syntax", "line_length"]);
  assert.deepEqual(Object.keys(calls[1].config.rules).sort(),
    ["check_syntax", "downport", "line_length", "mix_returning", "parser_702_chaining"]);
  assert.equal(fs.readFileSync(dir + "/src/zcl_a.clas.abap", "utf8"), "* source\n");
  assert.deepEqual(fs.readdirSync(dir + "/.deps"), []);
});

test("a finding stops the run, names the release and leaves the source and no copy behind", t => {
  const {dir, result, calls} = app(t, 1);
  assert.equal(result.status, 1);
  assert.equal(calls.length, 1);
  assert.match(result.stderr, /does not pass for ABAP Cloud/);
  assert.equal(fs.readFileSync(dir + "/src/zcl_a.clas.abap", "utf8"), "* source  \n");
  assert.deepEqual(fs.readdirSync(dir + "/.deps"), []);
});

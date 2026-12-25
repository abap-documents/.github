// node --test tools/app/test/*.test.mjs
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import {spawnSync} from "node:child_process";
import {fileURLToPath} from "node:url";

const deps = fileURLToPath(new URL("../deps.mjs", import.meta.url));
const pin = commit => ({devDependencies: {"@abap-documents/tools": "github:abap-documents/.github#" + commit}});

// An app without dependencies: adoc-app-deps has nothing to check out.
function app(root, web) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "adoc-app-"));
  fs.mkdirSync(dir + "/.github");
  fs.writeFileSync(dir + "/.github/upstream.json", "{}");
  fs.writeFileSync(dir + "/package.json", JSON.stringify(root));
  if (web) {
    fs.mkdirSync(dir + "/web");
    fs.writeFileSync(dir + "/web/package.json", JSON.stringify(web));
  }
  const result = spawnSync(process.execPath, [deps], {cwd: dir, encoding: "utf8"});
  fs.rmSync(dir, {recursive: true});
  return result;
}

test("the root and the page of an app name the tools package at the same commit", () => {
  const result = app(pin("a".repeat(40)), pin("b".repeat(40)));
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /package\.json and web\/package\.json name @abap-documents\/tools differently/);
  assert.match(result.stderr, /a{40}/);
  assert.match(result.stderr, /b{40}/);
});

test("equal pins pass, and so does an app without a page", () => {
  assert.equal(app(pin("a".repeat(40)), pin("a".repeat(40))).status, 0);
  assert.equal(app(pin("a".repeat(40))).status, 0);
});

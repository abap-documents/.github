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

test("the unit tests do not run the copy of src a page build left behind", () => {
  // adoc-app-deps --web copies src into the framework checkout to transpile it for
  // the page. The unit test runner reads that folder as well.
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "adoc-app-"));
  const home = dir + "/.deps/abap2UI5/node";
  fs.mkdirSync(dir + "/.github");
  fs.writeFileSync(dir + "/.github/upstream.json", "{}");
  fs.writeFileSync(dir + "/package.json", "{}");
  fs.mkdirSync(home + "/output", {recursive: true});
  fs.writeFileSync(home + "/output/init.mjs", "");
  fs.mkdirSync(home + "/downport/addon", {recursive: true});
  fs.writeFileSync(home + "/downport/addon/zcl_app.clas.testclasses.abap", "* as it was at the last page build");
  // stands in for the runner: fails when the copy is still there
  fs.mkdirSync(dir + "/bin");
  fs.writeFileSync(dir + "/bin/npx", "#!/bin/sh\n[ ! -e .deps/abap2UI5/node/downport/addon ]\n", {mode: 0o755});
  const result = spawnSync(process.execPath, [deps, "--unit"],
    {cwd: dir, encoding: "utf8", env: {...process.env, PATH: dir + "/bin" + path.delimiter + process.env.PATH}});
  fs.rmSync(dir, {recursive: true});
  assert.equal(result.status, 0, result.stderr);
});

// An app whose framework is checked out from a local repository with two commits.
function framework(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "adoc-app-"));
  t.after(() => fs.rmSync(dir, {recursive: true}));
  const git = (...args) => {
    const result = spawnSync("git", ["-c", "user.name=test", "-c", "user.email=test@example.invalid", "-c", "commit.gpgsign=false", ...args],
      {cwd: dir + "/framework", encoding: "utf8"});
    assert.equal(result.status, 0, result.stderr);
    return result.stdout.trim();
  };
  fs.mkdirSync(dir + "/framework/src", {recursive: true});
  git("init", "-q");
  const commits = ["old", "new"].map(text => {
    fs.writeFileSync(dir + "/framework/src/zcl_a.clas.abap", text);
    fs.writeFileSync(dir + "/framework/.gitignore", "/node/output/\n");
    git("add", ".");
    git("commit", "-q", "-m", text);
    return git("rev-parse", "HEAD");
  });
  fs.mkdirSync(dir + "/app/.github", {recursive: true});
  fs.writeFileSync(dir + "/app/package.json", "{}");
  const run = commit => {
    fs.writeFileSync(dir + "/app/.github/upstream.json", JSON.stringify({abap2UI5: {url: dir + "/framework", commit}}));
    return spawnSync(process.execPath, [deps], {cwd: dir + "/app", encoding: "utf8"});
  };
  return {home: dir + "/app/.deps/abap2UI5", commits, run};
}

test("a new pin of the framework drops the build of the old one, the same pin keeps it", t => {
  const {home, commits, run} = framework(t);
  const init = home + "/node/output/init.mjs";
  assert.equal(run(commits[0]).status, 0);
  fs.mkdirSync(home + "/node/output", {recursive: true});
  fs.writeFileSync(init, "// built from the old commit");
  assert.equal(run(commits[0]).status, 0);
  assert.ok(fs.existsSync(init));
  assert.equal(run(commits[1]).status, 0);
  assert.equal(fs.readFileSync(home + "/src/zcl_a.clas.abap", "utf8"), "new");
  assert.ok(!fs.existsSync(init));
});

test("a pin that is no full commit is named", t => {
  const {commits, run} = framework(t);
  const result = run(commits[0].slice(0, 7));
  assert.equal(result.status, 1);
  assert.match(result.stderr, /abap2UI5 has no full commit/);
});

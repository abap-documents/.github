#!/usr/bin/env node
// The pinned dependencies of a document app: checked out under .deps/, and with
// --unit or --web the framework built from them. Run from the root of the app.
import fs from "node:fs";
import {execFileSync} from "node:child_process";
const pins = JSON.parse(fs.readFileSync(".github/upstream.json", "utf8"));
const run = (cmd, args, cwd = ".") => execFileSync(cmd, args, {cwd, stdio: "inherit"});
const unit = process.argv.includes("--unit");
const web = process.argv.includes("--web");
// Both package.json files install this package; with two commits the checks would
// run one version of the scripts and the page be built by another.
if (fs.existsSync("web/package.json")) {
  const tools = file => {
    const pkg = JSON.parse(fs.readFileSync(file, "utf8"));
    return {...pkg.dependencies, ...pkg.devDependencies}["@abap-documents/tools"];
  };
  const root = tools("package.json"), page = tools("web/package.json");
  if (root !== page) {
    console.error(`package.json and web/package.json name @abap-documents/tools differently:\n  ${root}\n  ${page}`);
    process.exit(1);
  }
}
const classes = ".deps/classes";
if (unit || web) {
  fs.rmSync(classes, {recursive:true, force:true});
  fs.mkdirSync(classes, {recursive:true});
}
for (const [name, {url, commit}] of Object.entries(pins)) {
  const dir = ".deps/" + name;
  if (!/^[0-9a-f]{40}$/.test(commit ?? "")) {
    console.error(`adoc-app-deps: ${name} has no full commit in .github/upstream.json`);
    process.exit(1);
  }
  if (!fs.existsSync(dir + "/.git")) {
    fs.mkdirSync(dir, {recursive:true});
    run("git", ["init","-q"],dir);
  }
  if (!fs.existsSync(dir+"/src") || execFileSync("git", ["rev-parse","HEAD"],{cwd:dir,encoding:"utf8"}).trim() !== commit) {
    // a network hiccup is not a red test: try three times
    for (let attempt = 1; ; attempt++) {
      try {
        run("git", ["fetch","--depth=1",url,commit],dir);
        break;
      } catch (error) {
        if (attempt === 3) throw error;
      }
    }
    run("git", ["checkout","--detach","FETCH_HEAD"],dir);
    // git leaves the ignored build of the framework in place: it is the one of the old commit
    fs.rmSync(dir+"/node/output", {recursive:true, force:true});
  }
  if ((!unit && !web) || name === "sap" || name === "abap2UI5") continue;
  const src = dir + (name === "ui-toolkit" ? "/src/00" : "/src");
  for (const file of fs.readdirSync(src, {recursive:true})) {
    const base = file.split("/").pop();
    if (!/^z.*\.(abap|xml)$/.test(base) || base.endsWith(".testclasses.abap")) continue;
    if (/^z2ui5_cl_utk_util_(ai|db|http|xlsx)\.|^z2ui5_utk4/.test(base)) continue;
    const data = fs.readFileSync(src+"/"+file,"utf8");
    fs.writeFileSync(classes+"/"+base, data.replace(/^[ \t]*<WITH_UNIT_TESTS>X<\/WITH_UNIT_TESTS>\r?\n/m,""));
  }
}
if (unit) {
  const home = ".deps/abap2UI5";
  if (!fs.existsSync(home+"/node/output/init.mjs")) {
    run("npm", ["ci","--no-audit","--no-fund"],home);
    run("npm", ["run","downport"],home);
    run("npm", ["run","auto_transpile"],home);
  }
  // A page build (--web) leaves a copy of src and of the classes in the checkout. The
  // runner would read it as well, and run the tests of src as they were at that build.
  fs.rmSync(home+"/node/downport/addon", {recursive:true, force:true});
  run("npx", ["--yes","-p","@abap2ui5/mcp-server@1.6.1","abap2ui5-unit","src",classes,"--home",home]);
}

if (web) {
  // Build from the same pinned framework and ABAP dependencies as the unit tests.
  const home = ".deps/abap2UI5";
  run("npm", ["ci", "--no-audit", "--no-fund"], home);
  run("npm", ["run", "downport"], home);
  const target = home + "/node/downport/addon";
  fs.cpSync(classes, target, {recursive:true});
  fs.cpSync("src", target, {recursive:true});
  run("node", ["node/setup/downport-fix.mjs", "prepare-transpile"], home);
  const config = JSON.parse(fs.readFileSync(home + "/node/setup/abap_transpile.json", "utf8"));
  config.write_unit_tests = false;
  config.write_source_map = false;
  fs.writeFileSync(home + "/web.json", JSON.stringify(config));
  run("npx", ["--no-install", "abap_transpile", "web.json"], home);
}

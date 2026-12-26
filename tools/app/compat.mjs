#!/usr/bin/env node
// Checks the source of a document app against ABAP Cloud and, rewritten, against
// ABAP 7.02; --publish writes the 7.02 source to src/. Run from the root of the app,
// after adoc-app-deps.
import fs from "node:fs";
import path from "node:path";
import {execFileSync, spawnSync} from "node:child_process";
import {parse} from "../jsonc.mjs";

// Keep the installed source intact. The publishing job copies only checked files.
const pins=JSON.parse(fs.readFileSync(".github/702.json","utf8"));
const config=parse(fs.readFileSync("abaplint.jsonc","utf8"));
// What decides whether the source compiles. The other rules of the app are about style:
// the check of the app applies them to its source, and the rewritten source cannot keep
// them - with --fix they would also undo parts of the rewrite.
const RULES=["check_syntax","implement_methods","line_length","method_implemented_twice","parser_error",
  "structure","uncaught_exception","unknown_types","xml_consistency"];
config.rules=Object.fromEntries(Object.entries(config.rules).filter(([name])=>RULES.includes(name)));
const dir=fs.mkdtempSync(".deps/compat-");
process.on("exit",()=>fs.rmSync(dir,{recursive:true,force:true}));
const lint=path.resolve("node_modules/.bin/abaplint");
fs.cpSync("src",dir+"/src",{recursive:true});
for (const version of ["Cloud","v702"]) {
  const spec=structuredClone(config);
  spec.syntax.version=version;
  for (const dep of spec.dependencies) {
    const key=path.basename(dep.folder);
    const target=dir+"/"+version+"-"+key;
    dep.folder="/"+version+"-"+key;
    if (version==="Cloud" || key==="sap") {
      fs.cpSync(".deps/"+key+"/src",target+"/src",{recursive:true});
    } else {
      const pin=pins[key];
      if (!/^[0-9a-f]{40}$/.test(pin)) throw Error("Missing 702 pin for "+key);
      const cache=".deps/702-"+key+"-"+pin;
      if (!fs.existsSync(cache+"/src")) {
        fs.mkdirSync(cache,{recursive:true});
        const git=(...args)=>execFileSync("git",args,{cwd:cache,stdio:"inherit"});
        git("init","-q");
        git("fetch","--depth=1",dep.url,pin);
        git("checkout","--detach",pin);
      }
      fs.cpSync(cache+"/src",target+"/src",{recursive:true});
    }
  }
  // the 7.02 editor cuts a line of more than 255 characters, and the rewrite joins lines
  if(version==="v702")Object.assign(spec.rules,{line_length:{length:255},
    mix_returning:true,parser_702_chaining:true,downport:{tableExpressionNotFound:"ASSERT 1 = 0."}
  });
  fs.writeFileSync(dir+"/lint.jsonc",JSON.stringify(spec));
  function run(...args){
    const result=spawnSync(lint,[...args,"lint.jsonc"],{cwd:dir,stdio:"inherit"});
    if(result.error)throw result.error;
    if(result.status===0)return;
    console.error("adoc-app-compat: the source does not pass for "+(version==="Cloud"?"ABAP Cloud":"ABAP 7.02"));
    process.exit(1);
  }
  if(version==="v702"){
    run("--fix");
    for(const name of fs.readdirSync(dir+"/src").filter(x=>x.endsWith(".abap"))){
      const file=dir+"/src/"+name;
      fs.writeFileSync(file,fs.readFileSync(file,"utf8").replace(/[ \t]+$/gm,""));
    }
  }
  run();
}
if(process.argv.includes("--publish"))fs.cpSync(dir+"/src","src",{recursive:true});

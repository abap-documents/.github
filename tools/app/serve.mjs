#!/usr/bin/env node
/*
 * Serves ./build the way GitHub Pages serves a project page: below a sub
 * path, static files only. Run from the folder web/ of a document app; the
 * sub path is the name of the package.json above it.
 *
 *   adoc-app-serve                  http://127.0.0.1:8081/<app>/
 *
 * The smoke test of an app imports serve( ) and passes port 0.
 */
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import {fileURLToPath} from "node:url";

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".wasm": "application/wasm",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".pdf": "application/pdf",
};

export function base(web = process.cwd()) {
  return "/" + JSON.parse(fs.readFileSync(path.join(web, "..", "package.json"), "utf8")).name + "/";
}

export function serve(port, web = process.cwd()) {
  const BUILD = path.join(web, "build") + path.sep;
  const BASE = base(web);
  const server = http.createServer((request, response) => {
    let pathname;
    try {
      pathname = decodeURIComponent(new URL("http://localhost" + request.url).pathname);
    } catch {
      pathname = "\0";
    }
    // a folder answers with its index.html
    const file = path.join(BUILD, pathname.startsWith(BASE) ? pathname.slice(BASE.length).replace(/(^|\/)$/, "$1index.html") : "\0");
    if (!file.startsWith(BUILD) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      response.statusCode = 404;
      response.end();
      return;
    }
    response.setHeader("Content-Type", TYPES[path.extname(file)] || "application/octet-stream");
    fs.createReadStream(file).pipe(response);
  });
  return new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(port, "127.0.0.1", () => resolve(server));
  });
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT || 8081);
  await serve(port);
  console.log(`Serving ./build on http://127.0.0.1:${port}${base()}`);
}

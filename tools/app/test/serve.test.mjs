import assert from "node:assert/strict";
import fs from "node:fs";
import net from "node:net";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import {serve} from "../serve.mjs";

test("the build is served below the name of the app, as on GitHub Pages", async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "adoc-app-"));
  fs.mkdirSync(dir + "/web/build/manager", {recursive: true});
  fs.writeFileSync(dir + "/package.json", '{"name": "app-test"}');
  fs.writeFileSync(dir + "/web/build/index.html", "start");
  fs.writeFileSync(dir + "/web/build/manager/index.html", "manager");
  fs.writeFileSync(dir + "/web/build/a chart.svg", "<svg/>");
  const server = await serve(0, dir + "/web");
  t.after(() => { server.close(); server.closeAllConnections(); fs.rmSync(dir, {recursive: true}); });
  const port = server.address().port;
  const get = async file => {
    const response = await fetch(`http://127.0.0.1:${port}${file}`);
    return [response.status, response.headers.get("content-type"), await response.text()];
  };
  assert.deepEqual(await get("/app-test/?app_start=x"), [200, "text/html; charset=utf-8", "start"]);
  assert.deepEqual(await get("/app-test/manager/"), [200, "text/html; charset=utf-8", "manager"]);
  assert.deepEqual(await get("/app-test/a%20chart.svg"), [200, "image/svg+xml", "<svg/>"]);
  for (const file of ["/", "/app-test/none.js", "/app-test/%2e%2e%2f%2e%2e/package.json", "/app-test/%", "/app-test/%00"]) {
    assert.equal((await get(file))[0], 404, file);
  }
  // no browser sends it, and it stopped the server
  const answer = await new Promise((resolve, reject) => {
    const socket = net.connect(port, "127.0.0.1", () => socket.write("GET // HTTP/1.1\r\nHost: x\r\nConnection: close\r\n\r\n"));
    socket.on("data", data => resolve(String(data))).on("error", reject);
  });
  assert.match(answer, /^HTTP\/1\.1 404/);
  await assert.rejects(serve(port, dir + "/web"), {code: "EADDRINUSE"});
});

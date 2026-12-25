#!/usr/bin/env node
/*
 * adoc-transpile - builds node/downport (see adoc-prepare) into node/output
 * with the transpiler of the calling repository and the configuration beside
 * this script. `node node/output/index.mjs` then runs the unit tests.
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const config = path.join(path.dirname(fileURLToPath(import.meta.url)), 'abap_transpile.json');
fs.rmSync('node/output', { recursive: true, force: true });
const result = spawnSync(path.resolve('node_modules/.bin/abap_transpile'), [config], { stdio: 'inherit' });
if (result.error) throw result.error;
process.exit(result.status ?? 1);

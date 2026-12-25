# tools/lib

The scripts of the ABAP libraries. A library calls them from its `package.json`, at its root.

| Command | File | What it does |
| --- | --- | --- |
| `adoc-prepare` | `prepare.mjs` | Checks out what abaplint and the transpiler read besides `src/` into `deps/` - the ABAP runtime and the SAP objects at the commits of `pins.json`, the libraries of `.github/upstream.json` and `.github/702.json` - and fills `node/downport` |
| `adoc-transpile` | `transpile.mjs` | Builds `node/downport` into `node/output` with `abap_transpile.json` and `setup.mjs`; `node node/output/index.mjs` runs the unit tests |
| `adoc-deps` | `deps.mjs` | Says whether the `dependencies` of the abaplint configurations follow from the two manifests; `--write` rewrites them |
| `adoc-vendor-context` | `vendor-context.mjs` | Writes the copies of the technical-api classes that `.github/abap-util.json` names; `--check` compares |

`pins.json` is the one place that names the commit of open-abap-core and of the released SAP objects. Moving it moves every library that takes the new commit of this package.

```json
"scripts": {
  "prepare:deps": "adoc-prepare",
  "check": "adoc-deps && adoc-prepare && abaplint abaplint.jsonc",
  "auto_transpile": "adoc-prepare && adoc-transpile",
  "unit": "node node/output/index.mjs"
}
```

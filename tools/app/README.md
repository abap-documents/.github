# tools/app

The scripts and browser modules of the document apps (abap2UI5 apps with a static page under `web/`). An app names this package in both of its `package.json` files, at the root and in `web/`, at the same commit.

| Command | File | What it does |
| --- | --- | --- |
| `adoc-app-deps` | `deps.mjs` | Stops when `package.json` and `web/package.json` name this package differently, then checks out the commits of `.github/upstream.json` under `.deps/`. `--unit` builds the framework and runs the unit tests of `src/`, `--web` transpiles the framework with the classes of the app for the page. Run at the root of the app |
| `adoc-app-compat` | `compat.mjs` | Checks `src/` against ABAP Cloud and, rewritten, against ABAP 7.02 with the pins of `.github/702.json`; `--publish` writes the 7.02 source to `src/`. Of the rules in `abaplint.jsonc` it applies those that decide whether the source compiles; the style rules belong to the `check` of the app. Run at the root, after `adoc-app-deps` |
| `adoc-app-serve` | `serve.mjs` | Serves `web/build` below the name of the app, as GitHub Pages does. Run in `web/`; the smoke test imports `serve( )` from it |

`webpack.cjs` is the webpack configuration of the page. An app calls it with its folder and what differs:

```js
// web/webpack.config.js
module.exports = require("@abap-documents/tools/tools/app/webpack.cjs")(__dirname, {
  copy: [{ from: "./tools", to: "./" }],
});
```

`copy` adds files to the page. `navigation: false` leaves out the transfer from and to Studio and the menu - Studio itself is built that way. webpack, its plugins and the browser polyfills stay development dependencies of the app.

`web/` is what the bundle is made of: `web.mjs` boots the transpiled framework in the tab and starts the class `web/pins.json` names, `transfer.mjs` takes over what Studio hands to an editor and returns its result, `toolbar.mjs` is the menu with undo and redo, the three shims answer the Node modules the transpiled code asks for. `transfer.mjs` knows the editors by their class: a new editor gets its branch and its line in `RENDERED` there.

```json
"scripts": {
  "prepare:deps": "adoc-app-deps",
  "check": "npm run prepare:deps && abaplint abaplint.jsonc && abap2ui5lint",
  "test:unit": "adoc-app-deps --unit"
}
```

```json
"scripts": {
  "build": "cd .. && adoc-app-deps --web && cd web && webpack --mode production",
  "serve": "adoc-app-serve"
}
```

`web/web.mjs` and the shims are adapted from app-pdf-form-editor and the browser demo of abap2UI5; `web/LICENSE` is their notice.

`npm test` at the root of this repository runs the tests of the scripts.

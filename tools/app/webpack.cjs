/*
 * The webpack configuration of a document app: the transpiled abap2UI5
 * framework with the classes of the app, as one bundle for a static page.
 *
 *   // web/webpack.config.js
 *   module.exports = require("@abap-documents/tools/tools/app/webpack.cjs")(__dirname, {
 *     copy: [{ from: "./tools", to: "./" }],   // more files for the page, optional
 *     navigation: true,                        // false: no Studio transfer, no menu
 *   });
 *
 * The loaders and plugins are the development dependencies of the app, not
 * of this package: they are resolved from its folder web/.
 */
const path = require("path");
const { createRequire } = require("module");

module.exports = (dir, { copy = [], navigation = true } = {}) => {
  const app = createRequire(path.join(dir, "webpack.config.js"));
  const HtmlWebpackPlugin = app("html-webpack-plugin");
  const CopyPlugin = app("copy-webpack-plugin");
  const TerserPlugin = app("terser-webpack-plugin");
  const webpack = app("webpack");
  const web = path.join(__dirname, "web");

  return () => ({
    entry: {
      "app": path.join(web, "web.mjs"),
    },

    devtool: false,
    experiments: {
      topLevelAwait: true
    },
    output: {
      path: path.join(dir, "build"),
      filename: "[name].[contenthash].js",
      globalObject: "self",
      clean: true,
    },
    resolve: {
      modules: ["node_modules", path.resolve(dir, "node_modules")],
      alias: {
        "adoc-app/init$": path.resolve(dir, "../.deps/abap2UI5/node/output/init.mjs"),
        "adoc-app/pins$": path.resolve(dir, "pins.json"),
        "adoc-app/mount$": path.join(web, navigation ? "mount.mjs" : "mount-none.mjs"),
      },
      fallback: {
        "./open-abap-core/%23ui2%23cl_json.clas.mjs": false,

        "crypto": path.join(web, "crypto-shim.mjs"),
        "path": app.resolve("path-browserify"),
        "buffer": app.resolve("buffer/"),
        "util/types": false,
        "util": app.resolve("web-encoding"),

        "zlib": path.join(web, "zlib-shim.mjs"),
        "stream": false,
        "process": false,
        "http": false,
        "url": false,
        "fs": false,
        "tls": false,
        "https": false,
        "vm": false,
        "net": false,
      },
      extensions: [".mjs", ".js"],
    },
    optimization: {
      minimizer: [

        // Preserve names for ABAP runtime type information.
        new TerserPlugin({
          terserOptions: {
            keep_classnames: true,
            keep_fnames: true,
          },
        }),
      ],
    },
    module: {
      rules: [
      ],
      parser: {
        javascript: {

          dynamicImportMode: "eager",
        },
      },
    },
    plugins: [
      new HtmlWebpackPlugin({
        template: path.join(web, "index.html"),
        scriptLoading: "blocking",
      }),
      new CopyPlugin({
        patterns: [
          ...copy,

          { from: path.resolve(dir, "../.deps/abap2UI5/node_modules/sql.js/dist/sql-wasm-browser.wasm"), to: "./" },

          { from: path.join(web, "style.css"), to: "./css/style.css" },

        ],
      }),
      new webpack.ProvidePlugin({

        process: path.join(web, "process-shim.cjs"),
        Buffer: ['buffer', 'Buffer'],
      }),

      new webpack.optimize.LimitChunkCountPlugin({ maxChunks: 1 }),
    ],
  });
};

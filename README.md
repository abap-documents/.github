# .github

The organisation profile of [abap-documents](https://github.com/abap-documents).

| File | Shown |
| --- | --- |
| [`profile/README.md`](profile/README.md) | On the start page of the organisation on GitHub |
| [`ROADMAP.md`](ROADMAP.md) | From the profile: what is planned and what is verified |
| [`CONTRIBUTING.md`](CONTRIBUTING.md), [`SECURITY.md`](SECURITY.md), [issue template](.github/ISSUE_TEMPLATE/document.md) | In every repository of the organisation that has none of its own |

The project list there is the same as on <https://abap-documents.github.io>; a change of a
project or its status goes into both.

## Shared unit tests

The reusable workflow in `.github/workflows/abap-unit.yml` runs the caller's locked dependencies on Node 22. Its two jobs transpile the original and the 7.02 source separately. Consumers pin the workflow to a commit and retain their own triggers. No secrets are required.

## Shared downport

The reusable workflow in `.github/workflows/abap-downport.yml` rewrites the caller's source for ABAP 7.02, checks it with the caller's `.github/abaplint/abap_702.jsonc` and force-pushes the result to the caller's branch `702`. The caller grants `contents: write`, runs it on pushes to `main` only and pins the workflow to a commit. No secrets are required.

## Shared app checks

The reusable workflow in `.github/workflows/app-checks.yml` runs `npm ci` and `npm test` of a document app on Node 22. The caller pins it to a commit and grants `contents: read`. No secrets are required.

## Shared app page

The reusable workflow in `.github/workflows/app-pages.yml` builds `web/` of a document app, runs its `npm test` in Chromium and, on `main`, publishes `web/build` to GitHub Pages. The caller grants `contents: read`, `pages: write` and `id-token: write` and pins the workflow to a commit. No secrets are required.

## Shared app compatibility

The reusable workflow in `.github/workflows/app-compatibility.yml` checks the source of a document app against ABAP Cloud and, rewritten, against ABAP 7.02 (`adoc-app-compat` of the tools package). On a push it publishes the 7.02 source to the caller's branch `702` without rewriting its history. The caller grants `contents: write` to the calling job and pins the workflow to a commit. No secrets are required.

## Shared tools

The `package.json` at the root makes this repository an npm package, `@abap-documents/tools`. It holds the scripts that were copied from repository to repository; only the folder `tools/` is part of it, one directory per kind of repository (`tools/lib` for the ABAP libraries, `tools/app` for the document apps). It has no dependencies and is not published: a repository names it as a development dependency by commit and calls the commands of `bin` from its own scripts.

```json
"devDependencies": {
  "@abap-documents/tools": "github:abap-documents/.github#<full commit>"
}
```

A change is made here, with the repositories that use the script in mind; they take it over by moving the commit. `npm test` runs the tests of the scripts, as the workflow `test.yml` does.

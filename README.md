# .github

The organisation profile of [abap-documents](https://github.com/abap-documents).

| File | Shown |
| --- | --- |
| [`profile/README.md`](profile/README.md) | On the start page of the organisation on GitHub |

The project list there is the same as on <https://abap-documents.github.io>; a change of a
project or its status goes into both.

## Shared unit tests

The reusable workflow in `.github/workflows/abap-unit.yml` runs the caller's locked dependencies on Node 22. Its two jobs transpile the original and the 7.02 source separately. Consumers pin the workflow to a commit and retain their own triggers. No secrets are required.

## Shared downport

The reusable workflow in `.github/workflows/abap-downport.yml` rewrites the caller's source for ABAP 7.02, checks it with the caller's `.github/abaplint/abap_702.jsonc` and force-pushes the result to the caller's branch `702`. The caller grants `contents: write`, runs it on pushes to `main` only and pins the workflow to a commit. No secrets are required.

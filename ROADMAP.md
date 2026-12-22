# Document platform roadmap

| Work | Acceptance criterion |
| --- | --- |
| Common model | One synthetic order produces six consistent artifacts |
| Installation | Dependency revisions and source collisions are checked together |
| Templates | Every bundled example can be regenerated and checked |
| Output | Target owners test destination permissions, idempotency and recovery |
| SAP evidence | Record release, activation, ABAP Unit and output by system and device |
| Stable APIs | Publish migration notes, supported profiles and regression baselines before 1.0 |

## Maintenance

A patch preserves public signatures. During 0.x, announce incompatible changes in a minor release and publish a migration path. Mark obsolete APIs for at least one minor cycle before removal unless immediate corrective action is required. Tag downports from the same source. Keep application-specific adapters separate from format libraries.

## Release evidence and remaining work

| Area | Available for evaluation | Next verification |
| --- | --- | --- |
| Dependencies | [Combined installation](https://github.com/abap-documents/integration-tests) checks object names, shared dependencies and document consistency. Weekly update proposals require review. | Restrict the external abaplint app to repositories containing ABAP. |
| Business documents | One order produces six formats plus a packing slip and print set. | Reconcile customer-specific pricing, currencies, units and rounding. |
| Studio | [Project revisions](https://abap-documents.github.io/app-document-studio/projects.html), selected editor snapshots and optional private review service. | Bind identity and roles in the host environment. Uploaded files remain separate. |
| Formats | PDF page composition, Word sections and controls, HTML charts, text approvals, compact charts, label profiles and invoice comparisons. | Check accessibility with assistive technology and validate the actual document profile. Confirm scan results manually. |
| Business content | [30 editable letters with filled previews](https://github.com/abap-documents/templates/tree/v0.3.0/letters) plus bilingual messages. | Review local wording and branding. |
| SAP and delivery | Typed billing inputs, example bindings, queue recovery and a local outbox worker. | Activate bindings, test permissions, confirm delivery and scan physical labels in the target environment. |
| Stability | [Versioned source and upgrade guide](https://abap-documents.github.io/docs/get-started/business.html) and synthetic regression tests. | Record system evidence and review API stability per package before 1.0. |

Use synthetic data in public examples. Publish only anonymized compatibility results. A passing transpiler run leaves SAP compatibility unverified.

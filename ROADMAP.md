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

A patch preserves public signatures. During 0.x, announce incompatible changes in a minor release and publish a migration path. Mark obsolete APIs for at least two minor releases before removal unless immediate corrective action is required. Tag downports from the same source. Keep application-specific adapters separate from format libraries.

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

## Platform update

| Phase | Published implementation | Scope |
| --- | --- | --- |
| 1 · Revisions | Field and line comparison, editor snapshot search, selective restore | The order editor keeps a bounded local undo history. |
| 2 · Business model | Ten document kinds, pricing adjustments, currency, units and fractional quantities | Commercial summaries share a layout. Tax and payment rules remain application responsibilities. |
| 3 · Design | Five profiles, visual editor, template selection by date, language and company | Plain-text binding uses supplied catalogs. Each host controls persistence. |
| 4 · Validation | Normalized checks, independent UI and ABAP totals, invoice XML readback | Technical evidence does not establish legal conformance. |
| 5 · Studio | Project ZIP, data import, previews, sample ABAP, offline package | Browser order entry supports up to 30 positions. Separate editors and private team service require their own installations. |
| 6 · Content | [25 German packs](https://github.com/abap-documents/templates/tree/main/packs) across eight departments | Use fictional data. The templates illustrate content and layout. |
| 7 · Quality | API snapshots, document checks and benchmark matrix | Render up to 100 lines and test calculation up to 10,000. Review visual differences manually. |
| 8 · Distribution | Versioned packages, updated reference, gallery and downloads | Verify source tags and consult the release manifest before upgrading. |

Further work includes enterprise-specific policies, broader accessibility review, synchronized editing of original uploaded files, and release evidence from actual systems and devices.

## Process preview

| Area | How to check it | Boundary |
| --- | --- | --- |
| Studio integration | Start a quotation, choose a saved editor appendix and open the filled Word letter. | A text appendix does not reproduce an editor's full layout. |
| Successors | Continue an order with a partial shipment and create an invoice. | The host owns stock, cumulative quantities, pricing and settlement. |
| Design | Compare both print forms in the ZIP with a custom profile. | Word and PDF share selected fields. Font and logo fidelity varies. |
| Verification | Check extracted copies and compare generated summaries with invoice XML. | Byte comparison needs the current generation. Summary checks expect the included layouts. |
| Review | Submit and approve an exact revision in a private installation. | The ZIP is unsigned. Delivery authorization belongs to the host. |
| Forms | Run the template tests for ten bilingual forms and 25-line samples. | Review page wrapping, dates and terms manually. |
| Regression | Check 1,000 rendered lines and 10,000 calculated lines. | Page baselines measure coarse visual differences. |
| Installation | Use the [platform release matrix](https://github.com/abap-documents/integration-tests/blob/main/PLATFORM.md). | The combined set remains a preview. SAP and physical delivery are unverified. |

## 2027.2 preview

- Use the six editors online or with the OpenUI5 offline package. Choose Preview, then Return with rendered file. Generate and save the project ZIP before leaving the page. Starting with Studio 0.7, saved local revisions can also keep attachments. Review them separately.
- Use matching fixed-layout proofs for visual consistency. The PDF, Word and HTML proofs contain page images. Use the accompanying semantic documents for search, editable content and accessible alternatives.
- Reconcile quantities, volume breaks, receipts and credits. A shared transactional order ledger and jurisdiction-specific billing policy remain host responsibilities.
- Check external documents using docdiff.py with text comparison, field profiles or optional OCR. Missing fields are differences. Review scanned text and unsupported layouts manually.
- Read the [German edition](https://abap-documents.github.io/docs/deutsch/inhalt.html) with the original linked above each article. Machine translations need editorial review.

## 2027.3 preview

| Area | How to verify | Scope |
| --- | --- | --- |
| Billing | Run Studio roundtrip.mjs | Sequential deliveries, frozen prices, separate references, final rounding |
| Language | Run hosted.mjs and documentation snapshot checks | English first, optional German reading edition |
| Projects | Open a ZIP, change a file and retry | Local attachments and revision history, one project per ZIP |
| Layout | Run abap-layout/test.mjs | Native PDF text, Word tables, HTML, Western fonts |
| Review | Open Document Compare | Local profiles, PDF pages and printable changes |
| Archive | Run test_archive.py | SQLite simulation with retention and reissue |
| Regression | Run integration-tests | Synthetic documents and browser flows |
| Compatibility | Review contracts.py and PLATFORM.md | Preview releases and migration notes |

Before 1.0, verify the pinned system combination, target permissions, physical output and real delivery recovery. Keep existing APIs during a deprecation window of at least two minor releases, document replacements in the changelog and test the old and new calls before removal. Review release-specific exceptions before upgrading.

## 2027.4 preview

| Work | Published scope | Remaining boundary |
| --- | --- | --- |
| Language | English defaults, regenerated packs, Noto fallback in native summaries | Bidirectional shaping, full translations and other PDF engines |
| Document flow | Local stream, partial and collective allocations, credits, receipts and advances | Concurrency across devices, tax postings and automatic synchronization |
| Studio | Saved projects, favorites, company profiles, ZIP migration and designer return | Authenticated collaboration and shared storage |
| Design | One PDF editor with fixed and dynamic modes | Fixed form conversion, dynamic barcodes and exact cross-format pagination |
| Review | International number parsing, field profiles and PDF overlay | OCR confidence, semantic matching across different structures |
| Archive and output | Versioned local review, cancellation, retry and simulated receipts | Host identity, compliance and provider acknowledgments |
| Regression | Regional rendering baselines, performance limits and browser journeys | Assistive technology, device and unusual font coverage |
| Distribution | Version matrix, source SDK, offline tools and migration tests | Real installation evidence before 1.0 |

### Application dependencies

```mermaid
flowchart TD
 Studio[app-document-studio] --> Business[abap-business-documents]
 Studio --> Flow[abap-document-flow]
 Studio --> Designer[app-pdf-form-editor]
 Designer --> Layout[abap-layout]
 Designer --> PDF[abap-pdf]
 Business --> PDF
 Business --> Word[abap-docx]
 Business --> HTML[abap-html]
 Business --> Invoice[abap-einvoice]
 Studio --> Archive[app-document-archive]
 Archive --> Output[app-output-manager]
 Studio --> Review[app-document-compare]
```

Arrows include browser handoffs. Use the [version matrix](https://github.com/abap-documents/integration-tests/blob/main/PLATFORM.md) for individual installation guidance. Protect public API declarations with snapshots and review changes against the last stable tag. Publish replacements before starting the two-minor-release deprecation window. Keep rollback copies of original JSON, ZIP, template and ledger data. Automation uses synthetic fixtures only.

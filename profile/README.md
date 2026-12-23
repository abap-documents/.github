# abap-documents

Create PDFs, Word documents, e-invoices, labels, charts and HTML in plain ABAP.

Open-source libraries that write and read documents in plain ABAP - without a form server,
without a cloud service, without middleware.

**Documentation:** <https://abap-documents.github.io/docs/>

[Open Document Studio](https://abap-documents.github.io/app-document-studio/) · [Choose an app](https://abap-documents.github.io/docs/get-started/apps)

## Projects

| Project | What it does | Status | Docs |
| --- | --- | --- | --- |
| [abap-pdf](https://github.com/abap-documents/abap-pdf) | PDF forms, tables, barcodes, PDF/A with a built-in font, ZUGFeRD files, a start from an Adobe form | Available | [Guide](https://abap-documents.github.io/docs/abap-pdf/) |
| [abap-einvoice](https://github.com/abap-documents/abap-einvoice) | Create, read and validate e-invoices: XRechnung, ZUGFeRD and Factur-X | Available | [Guide](https://abap-documents.github.io/docs/abap-einvoice/) |
| [abap-docx](https://github.com/abap-documents/abap-docx) | Word documents: fill templates, create, read | Available | [Guide](https://abap-documents.github.io/docs/abap-docx/) |
| [abap-label](https://github.com/abap-documents/abap-label) | Labels for label printers, with templates and a preview as SVG | Available | [Guide](https://abap-documents.github.io/docs/abap-label/) |
| [abap-chart](https://github.com/abap-documents/abap-chart) | Bar, line, area, pie, donut and scatter charts as SVG, ready for a PDF | Available | [Guide](https://abap-documents.github.io/docs/abap-chart/) |
| [abap-html](https://github.com/abap-documents/abap-html) | HTML reports and email bodies | Available | [Guide](https://abap-documents.github.io/docs/abap-html/) |
| [abap-textblocks](https://github.com/abap-documents/abap-textblocks) | Reusable paragraphs and placeholders | Available | [Guide](https://abap-documents.github.io/docs/abap-textblocks/) |
| [abap-branding](https://github.com/abap-documents/abap-branding) | Shared corporate design, colors, fonts, logos and reusable document styles for ABAP. | Available | [Guide](https://abap-documents.github.io/docs/abap-branding/) |
| [abap-templates](https://github.com/abap-documents/abap-templates) | Versioned document template management, data binding and template resolution for ABAP. | Available | [Guide](https://abap-documents.github.io/docs/abap-templates/) |
| [abap-document-checks](https://github.com/abap-documents/abap-document-checks) | Cross-format document validation, business rules and consistency checks for ABAP. | Available | [Guide](https://abap-documents.github.io/docs/abap-document-checks/) |
| [samples](https://github.com/abap-documents/samples) | Nine sample programs that use the libraries | Available | [Overview](https://abap-documents.github.io/docs/samples/) |

## What the libraries have in common

- **Plain ABAP.** Use the [package selector](https://abap-documents.github.io/#install) for the installation order.
- **ABAP versions.** ABAP Cloud and Standard ABAP from 7.50 on; a branch `702` for older
  systems.
- **One prefix.** Every class is named `zabapdoc_<type>_adoc_...`, for example
  `zabapdoc_cl_adoc_pdf`.
- **MIT licence.** What a library takes over from others is listed with its notice in
  `LICENSES-THIRD-PARTY.txt`.

## Contributing

Issues and pull requests are welcome in the repository of each project. `AGENTS.md` there says
how its code is built and tested.

## Tools and templates

| Browser app | Task | Repository |
| --- | --- | --- |
| [Brand studio](https://abap-documents.github.io/app-branding-editor/) | Design, preview and export company styles. | [Source](https://github.com/abap-documents/app-branding-editor) |
| [Document Studio](https://abap-documents.github.io/app-document-studio/) | Manage orders, compare revisions and export checked document packages. | [Install](https://github.com/abap-documents/app-document-studio) |
| [PDF form editor](https://abap-documents.github.io/app-pdf-form-editor/) | Design PDF forms in the browser. | [Install](https://github.com/abap-documents/app-pdf-form-editor) |
| [Word templates](https://abap-documents.github.io/app-docx-template-editor/) | Inspect fields, generate ABAP types and fill a delivery note. | [Install](https://github.com/abap-documents/app-docx-template-editor) |
| [E-invoice viewer](https://abap-documents.github.io/app-einvoice-viewer/) | Extract XML and review validation findings. | [Install](https://github.com/abap-documents/app-einvoice-viewer) |
| [Label editor](https://abap-documents.github.io/app-label-editor/) | Position text and barcodes and export ZPL. | [Install](https://github.com/abap-documents/app-label-editor) |
| [Chart editor](https://abap-documents.github.io/app-chart-editor/) | Build charts and dated trends from CSV. | [Install](https://github.com/abap-documents/app-chart-editor) |
| [Text blocks](https://abap-documents.github.io/app-textblock-editor/) | Reuse paragraphs in PDF, Word and HTML. | [Install](https://github.com/abap-documents/app-textblock-editor) |
| [HTML editor](https://abap-documents.github.io/app-html-editor/) | Preview a report or email body and export its source. | [Install](https://github.com/abap-documents/app-html-editor) |

Use sample data in the browser demos. Install each app with its listed dependencies.

- [Playground](https://abap-documents.github.io/playground/) · Edit data and generate documents in your browser
- [templates](https://github.com/abap-documents/templates) · Editable business documents

## Excel workbooks

To read and generate XLSX files, use [abap2xlsx](https://github.com/abap2xlsx/abap2xlsx).
This independent project has its own release requirements and
[abapGit installation guide](https://abap2xlsx.github.io/abap2xlsx/abapGit-installation).
After installation, try the [Excel demos](https://github.com/abap2xlsx/demos).

## From order to delivery

[Business documents](https://github.com/abap-documents/abap-business-documents) · [SAP mapping](https://github.com/abap-documents/abap-sap-integration) · [Output queue](https://github.com/abap-documents/abap-output) · [Integration checks](https://github.com/abap-documents/integration-tests)

[Roadmap](https://github.com/abap-documents/.github/blob/main/ROADMAP.md) · [Discussions](https://github.com/abap-documents/.github/discussions) · [Security](https://github.com/abap-documents/.github/blob/main/SECURITY.md)

## Try a complete order

[Start a project](https://abap-documents.github.io/app-document-studio/projects.html?template=quotation-ready) · [Browse 30 Word letters and PDF previews](https://github.com/abap-documents/templates/tree/v0.3.0/letters) · [Follow the German guide](https://abap-documents.github.io/docs/get-started/de.html) · [Track release evidence](https://github.com/abap-documents/.github/blob/main/ROADMAP.md)

[Explore 25 business packs in English and German](https://abap-documents.github.io/#collection) · [Try the team and delivery examples](https://abap-documents.github.io/docs/get-started/business.html)

[Compare files](https://abap-documents.github.io/app-document-compare/) · [Render native layouts](https://github.com/abap-documents/abap-layout) · [Archive approved packages](https://github.com/abap-documents/abap-document-archive)

## Follow a document

[Review open deliveries](https://abap-documents.github.io/app-document-studio/flow.html) · [Design a flowing layout](https://abap-documents.github.io/app-pdf-form-editor/dynamic.html) · [Approve a revision](https://abap-documents.github.io/app-document-archive/) · [Simulate delivery](https://abap-documents.github.io/app-output-manager/)

These browser tools use local storage. Use fictional data and export your files before clearing browser data. See the [combined release](https://github.com/abap-documents/integration-tests/releases/latest) for source versions, checks and download packages.

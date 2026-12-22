# abap-documents

Create PDFs, Word documents, e-invoices, labels, charts and HTML in plain ABAP.

Open-source libraries that write and read documents in plain ABAP - without a form server,
without a cloud service, without middleware.

**Documentation:** <https://abap-documents.github.io/docs/>

## Projects

| Project | What it does | Status | Docs |
| --- | --- | --- | --- |
| [abap-pdf](https://github.com/abap-documents/abap-pdf) | PDF forms, tables, barcodes, PDF/A with a built-in font, ZUGFeRD files, a start from an Adobe form | Available | [Guide](https://abap-documents.github.io/docs/abap-pdf/) |
| [abap-einvoice](https://github.com/abap-documents/abap-einvoice) | Create, read and validate e-invoices: XRechnung, ZUGFeRD and Factur-X | First version | [Guide](https://abap-documents.github.io/docs/abap-einvoice/) |
| [abap-docx](https://github.com/abap-documents/abap-docx) | Word documents: fill templates, create, read | First version | [Guide](https://abap-documents.github.io/docs/abap-docx/) |
| [abap-label](https://github.com/abap-documents/abap-label) | Labels for label printers, with templates and a preview as SVG | First version | [Guide](https://abap-documents.github.io/docs/abap-label/) |
| [abap-chart](https://github.com/abap-documents/abap-chart) | Bar, line, area, pie, donut and scatter charts as SVG, ready for a PDF | First version | [Guide](https://abap-documents.github.io/docs/abap-chart/) |
| [abap-html](https://github.com/abap-documents/abap-html) | HTML reports and email bodies | First version | [Guide](https://abap-documents.github.io/docs/abap-html/) |
| [samples](https://github.com/abap-documents/samples) | Nine sample programs that use the libraries | Available | [Overview](https://abap-documents.github.io/docs/samples/) |

## What they have in common

- **Plain ABAP.** One pull with abapGit, no dependency to install first.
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

- [PDF form editor](https://github.com/abap-documents/app-pdf-form-editor) · [Design forms in your browser](https://abap-documents.github.io/app-pdf-form-editor/?app_start=z2ui5_cl_pdf_editor)
- [Playground](https://abap-documents.github.io/playground/) · Edit data and generate documents in your browser
- [templates](https://github.com/abap-documents/templates) · Editable business documents

## Excel workbooks

To read and generate XLSX files, use [abap2xlsx](https://github.com/abap2xlsx/abap2xlsx).
This independent project has its own release requirements and
[abapGit installation guide](https://abap2xlsx.github.io/abap2xlsx/abapGit-installation).
After installation, try the [Excel demos](https://github.com/abap2xlsx/demos).

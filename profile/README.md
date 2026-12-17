# abap-documents

Build Documents Purely in ABAP: PDF, Word, E-Invoices and Labels.

Open-source libraries that write and read documents in plain ABAP - without a form server,
without a cloud service, without middleware.

**Documentation:** <https://abap-documents.github.io/docs/>

## Projects

| Project | What it does | Status |
| --- | --- | --- |
| [abap-pdf](https://github.com/abap-documents/abap-pdf) | PDF forms, tables, barcodes, PDF/A, ZUGFeRD files, a start from an Adobe form | Available |
| [abap-einvoice](https://github.com/abap-documents/abap-einvoice) | Create, read and validate e-invoices: XRechnung, ZUGFeRD and Factur-X | In work |
| [abap-docx](https://github.com/abap-documents/abap-docx) | Word documents: fill templates, create, read | In work |
| [abap-label](https://github.com/abap-documents/abap-label) | Labels for label printers, with a preview as SVG | In work |
| [abap-chart](https://github.com/abap-documents/abap-chart) | Bar, line and pie charts as SVG, ready for a PDF | In work |
| [samples](https://github.com/abap-documents/samples) | Sample programs for all of them | In work |

## What they have in common

- **Plain ABAP.** One pull with abapGit, no dependency to install first.
- **Every release.** ABAP Cloud and Standard ABAP from 7.50 on; a branch `702` for older
  systems.
- **MIT licence.** What a library takes over from others is listed with its notice in
  `LICENSES-THIRD-PARTY.txt`.

## Contributing

Issues and pull requests are welcome in the repository of each project. `AGENTS.md` there says
how its code is built and tested.

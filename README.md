# MachinePass public dataset (v0.1.0)

[![License: CC BY 4.0](https://img.shields.io/badge/License-CC%20BY%204.0-lightgrey.svg)](https://creativecommons.org/licenses/by/4.0/)
[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.XXXXXXXX.svg)](https://doi.org/10.5281/zenodo.XXXXXXXX)

A public inventory of research and fabrication machines at U.S. universities and related institutions. This is the open data release for [MachinePass](https://machinepass.tech), a public database built by Arsh Haque.

**Version:** 0.1.0, released Saturday, December 5, 2026 (Pacific time)
**License:** [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). See `LICENSE`.
**Counts:** 10,115 machines at 560 institutions, across 53 U.S. states and territories.

This folder is a GitHub-ready export only. It was not published, and the Lovable site project was not changed.

## What is in the download

All files are in `data/`, as CSV and JSON (a JSON array of objects, UTF-8).

| File | Rows | Columns | What it is |
|---|---:|---:|---|
| `data/machines.csv` / `.json` | 10,115 | 23 | One row per machine |
| `data/institutions.csv` / `.json` | 560 | 12 | One row per institution |
| `data/rates.csv` / `.json` | 17,044 | 18 | Published external rate lines (see below) |
| `data/taxonomy.csv` / `.json` | 218 | 2 | Category labels used on machines |

Start with `machines.csv`. Join `institution` to the institutions table, `machine_id` to rates where a rate is linked, and `taxonomy_ids` (semicolon-separated) to `taxonomy_id`.

Column-by-column definitions are in `DATA_DICTIONARY.md`. How the data was built is in `PROVENANCE.md`. Changes are in `CHANGELOG.md`. Citation is in `CITATION.cff`.

## What is not in this dataset

- People's names, emails, or phone numbers
- Personal or staff contact URLs (for example a LinkedIn profile)
- Internal or university-only rates, including the `internal_rate_raw` field and any other internal-rate amount
- A contacts table (that data exists for internal use and is not part of this release)
- Search-index text

Each machine keeps official facility or institution request links: `source_url`, `fee_table_url`, and, when we could identify one, `official_request_url` (an iLab page, a request or booking form, or the facility's own access-policy page). 2,407 of 10,115 machines have an `official_request_url` in this version. If that field is blank, use the facility's `source_url` or `fee_table_url`.

Bulk copying of this dataset is allowed under CC BY 4.0, with attribution. Please do not use it to send unsolicited mass outreach to universities. Send requests through each school's official request channel.

## Attribution

Please credit MachinePass and link to the license, for example:

> MachinePass public university machine inventory, v0.1.0, Arsh Haque, 2026, CC BY 4.0, https://machinepass.tech

If you adapt the files, say that you did.

## Cite

Please cite this dataset if you use it. A machine-readable citation is in `CITATION.cff` (GitHub will show a Cite button). After a Zenodo DOI is registered, use that DOI as the canonical identifier. The badge above and the DOI below use `10.5281/zenodo.XXXXXXXX` as a placeholder until then.

> Haque, A. (2026). MachinePass public university machine inventory (Version 0.1.0) [Data set]. Zenodo. https://doi.org/10.5281/zenodo.XXXXXXXX

Until the DOI is live, the attribution line above is enough.

## Corrections and takedowns

If you manage a listed facility, or you see a factual error or a privacy problem, please open a GitHub issue with the correction or takedown template in `.github/ISSUE_TEMPLATE/`. The target is a decision within 10 business days. Once the site `/data` page is live, you can also use the form there.

A bottom-up equipment value estimate (class-level aggregates only) is in `docs/value-estimate.md`.

## Related

- Public repository: https://github.com/haquearsh/machinepass-data
- Live database: https://machinepass.tech
- License summary: https://creativecommons.org/licenses/by/4.0/
- License legal code: https://creativecommons.org/licenses/by/4.0/legalcode

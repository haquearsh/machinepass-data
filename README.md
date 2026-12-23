# MachinePass public dataset (v0.1.4)

[![License: CC BY 4.0](https://img.shields.io/badge/License-CC%20BY%204.0-lightgrey.svg)](https://creativecommons.org/licenses/by/4.0/)
[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.24867039.svg)](https://doi.org/10.5281/zenodo.24867039)

A public inventory of research and fabrication machines at U.S. universities and related institutions. This is the open data release for [MachinePass](https://machinepass.tech), a public database built by Arsh Haque. Agents can search the same public files through the read-only MCP server in [`mcp/`](mcp/) (see [MCP server](#mcp-server)).

**Version:** 0.1.4, released Wednesday, December 23, 2026 (Pacific time). Replaces 0.1.3. See `CHANGELOG.md`.
**License:** [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). See `LICENSE`.
**Counts:** 8,271 machines at 353 institutions across 53 U.S. states and territories and 16,384 rate lines, exactly the set listed on the live site, https://machinepass.tech, on December 23, 2026. Every file in this release has those counts.

## What is in the download

All files are in `data/`, as CSV and JSON (a JSON array of objects, UTF-8). The row counts in this table are from the v0.1.4 release files.

| File | Rows | Columns | What it is |
|---|---:|---:|---|
| `data/machines.csv` / `.json` | 8,271 | 23 | One row per machine |
| `data/institutions.csv` / `.json` | 353 | 12 | One row per institution |
| `data/rates.csv` / `.json` | 16,384 | 18 | Rate and service lines; 12,300 carry a published external rate or formula, 4,084 are service listings with no public dollar figure (see below) |
| `data/taxonomy.csv` / `.json` | 218 | 2 | Category labels used on machines |

Start with `machines.csv`. Join `institution` to the institutions table, `machine_id` to rates where a rate is linked, and `taxonomy_ids` (a list written like `{afm,ftir}`) to `taxonomy_id`.

Column-by-column definitions are in `DATA_DICTIONARY.md`. How the data was built is in `PROVENANCE.md`. Changes are in `CHANGELOG.md`. Citation is in `CITATION.cff`.

## What is not in this dataset

- People's names, emails, or phone numbers
- Personal or staff contact URLs (for example a LinkedIn profile)
- Internal or university-only rates, including the `internal_rate_raw` field and any other internal-rate amount
- A contacts table (that data exists for internal use and is not part of this release)
- Search-index text

Each machine keeps official facility or institution request links: `source_url`, `fee_table_url`, and, when we could identify one, `official_request_url` (an iLab page, a request or booking form, or the facility's own access-policy page). 1,886 of 8,271 machines (23%) have an `official_request_url` in this version. If that field is blank, use the facility's `source_url` or `fee_table_url`.

Bulk copying of this dataset is allowed under CC BY 4.0, with attribution. Please do not use it to send unsolicited mass outreach to universities. Send requests through each school's official request channel.

## Attribution

Please credit MachinePass and link to the license, for example:

> MachinePass public university machine inventory, v0.1.4, Arsh Haque, 2026, CC BY 4.0, https://machinepass.tech

If you adapt the files, say that you did.

## Cite

Please cite this dataset if you use it. A machine-readable citation is in `CITATION.cff` (GitHub will show a Cite button). The canonical identifier is the concept DOI, [10.5281/zenodo.24867039](https://doi.org/10.5281/zenodo.24867039), which always resolves to the latest version. A version-specific DOI for 0.1.4 is minted automatically on Zenodo under concept DOI `10.5281/zenodo.24867039` (which always resolves to the latest version). Cite:

> Haque, A. (2026). MachinePass public university machine inventory (Version 0.1.4) [Data set]. Zenodo. https://doi.org/10.5281/zenodo.24867039

## Corrections and takedowns

If you manage a listed facility, or you see a factual error or a privacy problem, please open a GitHub issue with the correction or takedown template in `.github/ISSUE_TEMPLATE/`. The target is a decision within 10 business days. You can also use the corrections form at https://machinepass.tech/corrections.

A bottom-up equipment value estimate (class-level aggregates only) is in `docs/value-estimate.md`.

## Related

- Public repository: https://github.com/haquearsh/machinepass-data
- Live database: https://machinepass.tech
- License summary: https://creativecommons.org/licenses/by/4.0/
- License legal code: https://creativecommons.org/licenses/by/4.0/legalcode

## MCP server

A read-only MCP server in [`mcp/`](mcp/) searches the public tables in this repository (machines, institutions, published external rates, and the capability taxonomy). It speaks stdio for local clients and Streamable HTTP for a host you run yourself. It does not add personal contacts or internal rates. Every tool result links to https://machinepass.tech and includes the CC BY 4.0 citation.

Install snippets for Claude Desktop and Cursor, plus `server.json` and `smithery.yaml`, are in [`mcp/README.md`](mcp/README.md). Publishing to npm and the directories is left to the maintainer. Nothing in this repo deploys a server.

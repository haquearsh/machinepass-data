# Changelog

## 0.1.1 - 2026-12-07

Alignment release. The live site, https://machinepass.tech, is the source of truth for what MachinePass lists. This version contains exactly the machines and institutions the site lists and nothing else.

- **9,360 machines, 394 institutions, 17,147 rate and service lines.** Version 0.1.0 had 10,115 machines, 560 institutions and 17,044 rate lines. That was the full inventory from before the launch filter was applied, and it did not match the site.
- **Why the files differed.** The site lists universities (including medical schools) with at least one published dollar rate on an official fee page and a facility contact on record. Version 0.1.0 also held entries that do not meet that rule (makerspaces, MEP and manufacturing networks, college cores, libraries, other organizations, and universities with no rate or no contact on record). The site has since added machines and institutions that were not in 0.1.0. Of the 10,115 machines in 0.1.0, 7,015 are still listed; the other 3,100 are not. 2,345 machines in this version are new.
- Machine, institution and rate lines were matched to the live site database id by id (machine ids, rate ids and institution names), and every public text column was matched to the site, except where the public-field rules below removed something.
- Same public-field rules as 0.1.0. No personal contacts, no internal rates, no search text. Staff names that follow a title or "contact" wording were removed from free text, as before: this changed a name-like phrase in 354 machine rows compared with the site text. Formula text that stated an internal dollar figure was reduced to a non-dollar rule in 556 rate lines.
- `taxonomy_ids` reflects the live site. The taxonomy table is unchanged (218 rows).
- Machines per institution, fee-table counts and rate-line counts in `institutions.csv` are the site's own tallies. They count 17,149 rate lines in total, 2 more than the 17,147 unique rows in `rates.csv`, because the site's tally counts two rate lines that appear twice in its load. `rates.csv` lists each rate line once.
- Updated: `README.md`, `DATA_DICTIONARY.md`, `PROVENANCE.md`, `SCAN_REPORT.md`, `CITATION.cff`, `.zenodo.json`, `datapackage.json` and `docs/value-estimate.md` (the estimate was re-run on this set: about $1.68B mid case, range $0.95B to $2.63B).
- The `taxonomy_ids` description now matches the data (a list such as `{afm,ftir}`, not semicolon-separated).

## 0.1.0 - 2026-12-05

First public snapshot.

- 8,000+ machines at 300+ institutions (50+ U.S. states and territories)
- $1B+ in machines (estimated); see `docs/value-estimate.md`
- Published external rate lines, with internal-rate fields removed
- Institutions and taxonomy tables
- CSV and JSON for every table
- CC BY 4.0 license, data dictionary, provenance, and citation file
- Correction and takedown issue templates, with a 10-business-day decision target

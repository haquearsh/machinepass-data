# Changelog

## 0.1.4 - 2026-12-23

Alignment release synced directly from the live MachinePass database (https://machinepass.tech) on December 23, 2026. Contains 8,271 machines at 353 institutions across 53 U.S. states and territories and 16,384 rate lines (vs v0.1.3: -25 / +0 machines, -5 / +0 institutions, -21 rate lines).

- **8,271 machines, 353 institutions, 16,384 rate and service lines** (53 U.S. states and territories). Matches the live site (https://machinepass.tech) 100% on December 23, 2026.
- **Diff vs v0.1.3:** 25 machines removed, 0 added; 5 institutions removed, 0 added; -21 rate lines.
- **Rate lines:** 16,384 total (12,300 with a published external rate or non-dollar formula, 4,084 service listings). 487 rate lines have no linked machine and belong to 28 unlisted institutions; the live site includes them in its total, so they are kept here.
- **Public-field scan:** 0 emails, 0 delimited phone numbers, 0 secrets, 0 personal profile URLs across all tables. 1,886 of 8,271 machines carry `official_request_url`.
- **Machine-readable manifest & checksums:** `manifest.json` and `checksums.sha256` included in this release and attached as individual download assets so `https://machinepass.tech/data` stays automatically synced.

## 0.1.3 - 2026-12-21

Alignment release following the December 16, 2026 quality cleanup (50 non-instrument campus-service rows hidden, 87 missing external rates filled, 12 truncated fee links repaired). Matches the live site (https://machinepass.tech) 100% on December 21, 2026.

- **8,296 machines, 358 institutions, 16,405 rate and service lines** (53 U.S. states and territories). Matches the live site (https://machinepass.tech) 100% on December 21, 2026.
- **Diff vs v0.1.2:** 50 machines removed, 0 added; 3 institutions removed, 0 added; -48 rate lines.
- **Rate lines:** 16,405 total (12,303 with a published external rate or non-dollar formula, 4,102 service listings). 487 rate lines have no linked machine and belong to 28 unlisted institutions; the live site includes them in its total, so they are kept here.
- **Public-field scan:** 0 emails, 0 delimited phone numbers, 0 secrets, 0 personal profile URLs across all tables. 1,888 of 8,296 machines carry `official_request_url`.
- **Machine-readable manifest & checksums:** `manifest.json` and `checksums.sha256` included in this release and attached as individual download assets so `https://machinepass.tech/data` stays automatically synced.

## 0.1.2 - 2026-12-13

Alignment release. The live site, https://machinepass.tech, is the source of truth for what MachinePass lists. This version contains exactly the machines, institutions and rate lines the site lists on December 13, 2026 and nothing else.

- **8,346 machines, 361 institutions, 16,453 rate and service lines.** Version 0.1.1 had 9,360 machines, 394 institutions and 17,147 rate lines. 1,014 machines and 33 institutions from 0.1.1 are no longer listed; no machine or institution was added.
- **Stricter contact rule.** The site now lists a machine only when its facility has a facility-level contact on record (the contact itself is not published). The contact rule removed rows without a facility-level contact. It first hid 1,858 machines on December 11, 2026; 923 of them were restored the same day once a facility email was found for them. Separately, 79 non-instrument rows (clinics, staff-time rates, meat-market and biobank rows) were removed on December 10, 2026. Together: 9,360 - 79 - 935 = 8,346 machines.
- **Rate lines.** Rate lines for hidden machines are removed with them. 16,453 rate lines remain, the same figure the site shows. 487 of them have no linked machine and belong to 28 institutions that are not otherwise listed, because all of those institutions' machines are hidden; the site's own count includes them, so they are kept here. They are the rows in `rates.csv` whose `institution` is not in `institutions.csv`.
- Same public-field rules as 0.1.0 and 0.1.1. No personal contacts, no internal rates, no search text. Staff names that follow a title or "contact" wording were removed from free text: this changed a name-like phrase in 302 machine rows compared with the site text. Formula text that stated an internal dollar figure was reduced to a non-dollar rule in 554 rate lines.
- `institutions.csv` machine counts, fee-table counts and rate-line counts are recomputed for this set. Its rate-line column sums to 15,966; the other 487 lines are the unlinked rows described above.
- Updated: `README.md`, `DATA_DICTIONARY.md`, `PROVENANCE.md`, `SCAN_REPORT.md`, `CITATION.cff`, `.zenodo.json`, `datapackage.json` and `docs/value-estimate.md` (the estimate was re-run on this set: about $1.56B mid case, range $0.88B to $2.44B).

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

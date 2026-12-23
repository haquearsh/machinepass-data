# Data dictionary (v0.1.4)

All files are UTF-8. CSV files use commas, with RFC 4180 quoting. JSON files are arrays of objects with the same column names. Blank means the value was not in the source, not that it was invented and then removed.

This release is the 8,271-machine / 353-institution set listed on https://machinepass.tech on December 23, 2026 (Pacific time). The live site is the source of truth for these counts.

## data/machines.csv and data/machines.json

8,346 rows, 23 columns. One row per machine.

| Column | Type | Description |
|---|---|---|
| machine_id | string | Stable id (`mp_` plus a hash of the dedup key). |
| institution | string | Canonical institution name. Joins to `institutions.institution`. |
| institution_type | string | Kind of organization (for example a university or a medical center). |
| state | string | U.S. state or territory code of the institution's primary location. |
| city | string | City of that primary location. |
| facility_id | string | Stable facility id (`fac_` plus a hash). |
| facility | string | Core, lab, or shop name. |
| machine_type | string | Short type label as sourced. |
| category | string | MachinePass category. |
| make_model | string | Manufacturer and model when known. |
| location | string | On-campus location text when known, after contact information was removed. |
| access_path | string | How a user typically requests access (for example iLab, a request form, or "contact the facility"), with names, emails, and phones removed. |
| official_request_url | string | Official facility or institution request, booking, or access-policy page when one could be identified from the access notes, source page, or fee table. Blank if none was identified. Never an email address. |
| external_policy | string | Published notes on external or industry use, after contact information was removed. |
| fee_table_url | string | URL of a published fee table or rate page, when one exists. |
| source_url | string | Inventory or facility page used as evidence that the machine is listed. |
| has_rate | string | Whether the inventory row is flagged as having a published rate link. |
| external_ok | string | Whether external use is indicated in the source. |
| spec_sheet_url | string | Manufacturer or model spec sheet, when known. |
| lat | number | Latitude of the institution or city centroid. |
| lon | number | Longitude of the institution or city centroid. |
| geo_precision | string | How precise the coordinates are (for example institution or city). |
| taxonomy_ids | string | A list of `taxonomy_id` values written like `{afm,ftir}`; `{}` when none. |

The source table also had a `search_text` index field. It is omitted here.

The locked inventory also had a `contact` field with staff names, emails, and phones. That field is omitted here.

## data/institutions.csv and data/institutions.json

361 rows, 12 columns. One row per institution with at least one machine in this release.

| Column | Type | Description |
|---|---|---|
| institution | string | Canonical name. |
| institution_type | string | Kind of organization. |
| herd_rank | string | NSF HERD FY2025 rank when the institution is on that list. |
| state | string | Primary U.S. state or territory code. |
| city | string | Primary city. |
| lat, lon | number | Coordinates used on the map. |
| geo_precision | string | How precise those coordinates are. |
| machines | integer | Number of machine rows at this institution. |
| machines_with_fee_table | integer | Machine rows with a fee-table URL. |
| rate_lines | integer | Rate rows for this institution, as tallied on the live site (the tally counts two repeated rate lines twice, so the column sums to 2 more than the rows in `rates`). |
| has_published_rates | string | Whether the institution has at least one rate line. |

## data/rates.csv and data/rates.json

16,453 rows, 18 columns. One row per published rate or service line.

| Column | Type | Description |
|---|---|---|
| rate_id | string | Stable id (`rt_` plus a hash). |
| machine_id | string | Linked machine when a confident match exists; otherwise blank. |
| facility_id | string | Linked facility when known. |
| institution, state, city, facility | string | Location of the service line. |
| machine_or_service | string | What is being priced (a machine, a service, or a unit of time). |
| unit, unit_raw | string | Normalized unit and the original unit text. |
| ext_academic_rate_raw | string | Published external academic rate, as written on the fee table. |
| ext_industry_rate_raw | string | Published external industry rate, as written on the fee table. |
| formula_text | string | Published pricing rule that does not disclose an internal dollar amount (for example "1.5 times the posted internal rate"). Clauses that stated an internal dollar figure, and mixed internal/external dollar ranges, were removed. |
| fee_table_url | string | Source fee table. |
| evidence_date | string | Date the fee table was recorded. |
| fy_detected | string | Fiscal year mentioned on the table, when one was detected. |
| stale_pre_2024 | string | Flag if the table appears to predate 2024. |
| machine_match | string | How the rate was joined to a machine, when it was. |

Removed from the public rates table: `internal_rate_raw`, and (if present in the internal build) `internal_amount_usd` and `internal_kind`. A rate row is still listed if it only had an internal amount, so the service name and fee-table URL remain; the internal figure itself is not published. 12,300 of 16,384 rows still have a public external rate or a remaining formula. 4,084 rows remain as service listings with no public dollar figure in this file.

## data/taxonomy.csv and data/taxonomy.json

218 rows, 2 columns.

| Column | Type | Description |
|---|---|---|
| taxonomy_id | string | Stable category id. |
| name | string | Category label. |

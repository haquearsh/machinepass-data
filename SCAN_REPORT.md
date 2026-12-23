# Scan report (v0.1.4)

Written Wednesday, December 23, 2026 (Pacific time). Automated PII/secret scan run by `sync_release.py` on the live DB export.

Counts match the live site on December 23, 2026: **8,271 machines**, **353 institutions**, **16,384 rate lines**, **53 states and territories**.

| Table | Rows | Columns | Emails | Delimited phones | Secrets | Personal profile URLs |
|---|---:|---:|---:|---:|---:|---:|
| machines | 8271 | 23 | 0 | 0 | 0 | 0 |
| institutions | 353 | 12 | 0 | 0 | 0 | 0 |
| rates | 16384 | 18 | 0 | 0 | 0 | 0 |
| taxonomy | 218 | 2 | 0 | 0 | 0 | 0 |

**official_request_url** filled on 1,886 of 8,271 machines.
**Rates:** 16,384 rows (12,300 with published external rate or non-dollar formula; 554 formula fields edited to drop internal dollar figures).
**Name-like phrases removed:** 290 machine rows.
**Secrets and tokens:** none found.

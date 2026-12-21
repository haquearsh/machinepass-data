# Scan report (v0.1.3)

Written Monday, December 21, 2026 (Pacific time). Automated PII/secret scan run by `sync_release.py` on the live DB export.

Counts match the live site on December 21, 2026: **8,296 machines**, **358 institutions**, **16,405 rate lines**, **53 states and territories**.

| Table | Rows | Columns | Emails | Delimited phones | Secrets | Personal profile URLs |
|---|---:|---:|---:|---:|---:|---:|
| machines | 8296 | 23 | 0 | 0 | 0 | 0 |
| institutions | 358 | 12 | 0 | 0 | 0 | 0 |
| rates | 16405 | 18 | 0 | 0 | 0 | 0 |
| taxonomy | 218 | 2 | 0 | 0 | 0 | 0 |

**official_request_url** filled on 1,888 of 8,296 machines.
**Rates:** 16,405 rows (12,303 with published external rate or non-dollar formula; 554 formula fields edited to drop internal dollar figures).
**Name-like phrases removed:** 294 machine rows.
**Secrets and tokens:** none found.

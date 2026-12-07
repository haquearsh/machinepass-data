# Scan report (v0.1.1)

Written Monday, December 7, 2026 (Pacific time). This is a record of the automated scan run after the public cut was built. It is documentation, not part of the licensed dataset in a special way.

## Method

The builder (`tools/build_v011.py` in the MachinePass working folder) started from the launch package that feeds the live site and removed the machines, institutions and rate lines the site does not list yet. It confirmed the result against the live site database (machine ids, rate ids and institution names matched id by id, and every public text column matched, with a content hash per id bucket). It then applied the same public-field rules as v0.1.0:

1. Dropped `search_text` and never included contact tables or the inventory `contact` field.
2. Dropped `internal_rate_raw` and did not copy `internal_amount_usd` or `internal_kind`.
3. Stripped emails, `mailto:` links, delimited phone numbers, personal profile URLs (for example LinkedIn `/in/` paths), and staff names that followed titles or "Contact / Email / Call". This release changes a field only when the rule removes letters or digits, so text the site already scrubbed is left as the site has it.
4. Built `official_request_url` from official booking, request, or access-policy links already present in the access notes, source URL, or fee-table URL.
5. Scanned every output field with the same email, delimited-phone, personal-URL, and secret/key patterns.

The scan does not try to recognize every possible person name in running text. A residual name in an unusual wording could still exist; use the takedown template if you find one. The rules also remove some capitalized phrases in parentheses that are not names (for example a building name); those are lost from the public text.

## Outcome

The 9,360-machine and 394-institution counts **match** the live site.

| Table | Rows | Columns | Emails | Delimited phones | Secrets | Personal profile URLs |
|---|---:|---:|---:|---:|---:|---:|
| machines | 9360 | 23 | 0 | 0 | 0 | 0 |
| institutions | 394 | 12 | 0 | 0 | 0 | 0 |
| rates | 17147 | 18 | 0 | 0 | 0 | 0 |
| taxonomy | 218 | 2 | 0 | 0 | 0 | 0 |

**official_request_url** is filled on 2,022 of 9,360 machines.

**Rates:** 17,147 rows in the public file. 12,732 have a published external rate or a remaining non-dollar formula. 556 formula fields were edited to drop internal dollar amounts.

**Name-like phrases removed from the site's text:** 354 machine rows.

**Secrets and tokens:** none found. This report does not print any secret-like strings.

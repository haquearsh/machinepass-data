# Scan report (v0.1.0)

Written Saturday, December 5, 2026 (Pacific time). This is a record of the automated scan run after the public cut was built. It is not itself part of the licensed dataset in a special way; it is documentation.

## Method

The public cut was built from the locked MachinePass inventory (same 10,115 machine ids and 560 institution names). The builder then:

1. Dropped `search_text` and never included contact tables or the inventory `contact` field.
2. Dropped `internal_rate_raw` and did not copy `internal_amount_usd` or `internal_kind`.
3. Stripped emails, `mailto:` links, delimited phone numbers, personal profile URLs (for example LinkedIn `/in/` paths), and staff names that followed titles or "Contact / Email / Call".
4. Built `official_request_url` from official booking, request, or access-policy links already present in the access notes, source URL, or fee-table URL.
5. Scanned every output field with the same email, delimited-phone, personal-URL, and secret/key patterns.

Phone matching required a delimiter (for example `555-555-0100` or `(555) 555-0199`) so hashed ids such as `mp_0708253370` and catalog numbers in spec-sheet URLs were not treated as phone numbers.

The scan does not try to recognize every possible person name in running text. It targets emails, phones, profile URLs, and names in contact-style phrases. A residual name in an unusual wording could still exist; use the takedown template if you find one.

## Outcome

The 10,115-machine and 560-institution counts **match** the locked set.

| Table | Rows | Columns | Emails | Delimited phones | Secrets | Personal profile URLs |
|---|---:|---:|---:|---:|---:|---:|
| machines | 10115 | 23 | 0 | 0 | 0 | 0 |
| institutions | 560 | 12 | 0 | 0 | 0 | 0 |
| rates | 17044 | 18 | 0 | 0 | 0 | 0 |
| taxonomy | 218 | 2 | 0 | 0 | 0 | 0 |

**official_request_url** is filled on 2407 of 10,115 machines.

**Rates:** 17044 rows in the public file. 12668 still have a published external rate or a remaining non-dollar formula. 604 formula fields were edited to drop internal dollar amounts. Formulas that only describe a published multiplier, such as "1.5 times the posted internal rate" with no internal dollar figure, were kept.

**Secrets and tokens:** none found. This report does not print any secret-like strings.

**False positives considered:** numeric ids (`mp_`, `fac_`, `rt_`) and long numbers inside manufacturer PDF URLs can look like phone numbers if the regex is too loose. Those were excluded by requiring a delimited phone pattern and by ignoring id columns.

Source notes: the pre-public inventory file had already had emails and phones stripped from many `access_path` values, and it already omitted the `contact` column. The source rates file still contained `internal_rate_raw` (filled on 16,076 of 17,044 rows). This export is the cleaned cut of that same lock. The original rates file with internal amounts is not part of this release.

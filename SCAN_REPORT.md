# Scan report (v0.1.2)

Written Sunday, December 13, 2026 (Pacific time). This is a record of the automated scan run after the public cut was built. It is documentation, not part of the licensed dataset in a special way.

## Method

The builder (`build_v012.py` in the MachinePass working folder) started from the December 10, 2026 load of the live site database, removed the 935 machines that the December 11 contact rule still hides (1,858 hidden, 923 restored the same day), and removed their linked rate lines. It then applied the same public-field rules as v0.1.0 and v0.1.1:

1. Dropped `search_text` and never included contact tables or the inventory `contact` field.
2. Dropped `internal_rate_raw` and did not copy `internal_amount_usd` or `internal_kind`.
3. Stripped emails, `mailto:` links, delimited phone numbers, personal profile URLs (for example LinkedIn `/in/` paths), and staff names that followed titles or "Contact / Email / Call". A field is changed only when the rule removes letters or digits.
4. Built `official_request_url` from official booking, request, or access-policy links already present in the access notes, source URL, or fee-table URL.
5. Scanned every output field with the same email, delimited-phone, personal-URL, and secret/key patterns.

The scan does not try to recognize every possible person name in running text. A residual name in an unusual wording could still exist; use the takedown template if you find one.

## Outcome

The 8,346-machine, 361-institution and 16,453-rate-line counts **match** the figures the live site shows on December 13, 2026 (also 8,227 machines with a fee table, 5,127 marked external-ok, and 53 states and territories).

| Table | Rows | Columns | Emails | Delimited phones | Secrets | Personal profile URLs |
|---|---:|---:|---:|---:|---:|---:|
| machines | 8346 | 23 | 0 | 0 | 0 | 0 |
| institutions | 361 | 12 | 0 | 0 | 0 | 0 |
| rates | 16453 | 18 | 0 | 0 | 0 | 0 |
| taxonomy | 218 | 2 | 0 | 0 | 0 | 0 |

**official_request_url** is filled on 1,903 of 8,346 machines.

**Rates:** 16,453 rows in the public file. 12,187 have a published external rate or a remaining non-dollar formula. 554 formula fields were edited to drop internal dollar amounts.

**Name-like phrases removed from the site's text:** 302 machine rows.

**Secrets and tokens:** none found. This report does not print any secret-like strings.

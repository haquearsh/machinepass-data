# Provenance (v0.1.0)

## Who compiled this

MachinePass is a personal project by Arsh Haque. The live site is https://machinepass.tech. This public export was built on Saturday, December 5, 2026 (Pacific time) from the locked inventory dated December 4, 2026 (Pacific time).

## What the license covers

The CC BY 4.0 license in `LICENSE` covers the compilation, structure, normalization, taxonomy, geocoding, and documentation that MachinePass added. It does not claim ownership of underlying facts (a machine exists; a university published a rate) or of long text copied from a university's own pages. University page text stays with that university. The MachinePass name and logo are not licensed here.

## Sources

Rows were compiled from publicly posted core-facility, shop, and recharge pages, including published fee tables, and then deduplicated. Institution names were aligned to a canonical list. Research universities were matched to the NSF Higher Education Research and Development (HERD) FY2025 ranking when they appear on that list. Coordinates are institution or city centroids, not the location of a specific room.

This public folder is a cleaned cut of the locked MachinePass inventory dated December 4, 2026 (Pacific time). The 10,115 machine ids and 560 institution names in this release are identical to that lock.

No values were invented to fill blanks. Printed multiplier formulas were kept as text and were not converted into dollar amounts.

## What was removed for this public cut

1. **Contacts.** The internal contacts table (3,248 people) is not included. The inventory `contact` field (staff names, emails, phones, and personal contact URLs) is not included. Any remaining emails, phone numbers, `mailto:` links, personal profile URLs, and staff names found in free-text fields such as `access_path` were stripped. Official facility or institution request, booking, and fee-table URLs were kept.
2. **Internal rates.** `internal_rate_raw` and any other internal-rate amount fields were dropped. Formula text that stated an internal dollar figure, or a mixed internal/external dollar range, was removed or reduced to a non-dollar rule (for example "1.5 times the posted internal rate"). External academic and industry rates that universities already publish on public fee tables were kept, with a link to the source table.
3. **Search index text.** The `search_text` field is omitted.
4. **Secrets.** The export was scanned for common key and token patterns. None were found.

A written summary of the scan is in `SCAN_REPORT.md`.

## Known limits

- The inventory is compiled from public pages and can be incomplete or out of date. Some fee tables predate 2024 (`stale_pre_2024`).
- `official_request_url` is filled only when a request, booking, or access-policy link could be identified (2,407 of 10,115 machines in this version). A blank field does not mean the facility has no official channel.
- Some `access_path` notes read a little awkwardly where a name or email was removed ("Contact the facility for..."). The meaning is still the official channel, not a person.
- Rate rows that only had an internal amount still appear, without that amount, so the service name and fee-table URL are not lost.
- This dataset is a snapshot. Later versions will be tagged in `CHANGELOG.md`.

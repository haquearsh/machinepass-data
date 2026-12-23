/** Public dataset identity. Headline wording is fixed for this release. */
export const DATASET_VERSION = "0.1.0";
export const DATASET_TAG = "v0.1.0";
export const RELEASED = "2026-12-05";
export const SITE_URL = "https://machinepass.tech";
export const DATASET_REPO = "https://github.com/haquearsh/machinepass-data";
export const RAW_DATA_BASE = `https://raw.githubusercontent.com/haquearsh/machinepass-data/${DATASET_TAG}/data`;
export const LICENSE_ID = "CC BY 4.0";
export const LICENSE_URL = "https://creativecommons.org/licenses/by/4.0/";
export const CONCEPT_DOI = "https://doi.org/10.5281/zenodo.24867039";
export const VERSION_DOI = "https://doi.org/10.5281/zenodo.24867040";
export const HEADLINE = "$1B+ in machines, 8,000+ machines, 300+ institutions";

export const ATTRIBUTION_TEXT =
  "MachinePass public university machine inventory, v0.1.0, Arsh Haque, 2026, CC BY 4.0, https://machinepass.tech";

export const CITATION =
  "Haque, A. (2026). MachinePass public university machine inventory (Version 0.1.0) [Data set]. Zenodo. https://doi.org/10.5281/zenodo.24867040";

export const ATTRIBUTION = {
  text: ATTRIBUTION_TEXT,
  license: LICENSE_ID,
  license_url: LICENSE_URL,
  site: SITE_URL,
  dataset_url: DATASET_REPO,
  concept_doi: CONCEPT_DOI,
  version_doi: VERSION_DOI,
  citation: CITATION,
  headline: HEADLINE,
} as const;

export const SERVER_NAME = "machinepass";
export const SERVER_VERSION = "0.1.0";

export const RATE_NOTE =
  "Published external academic and industry rates, copied as printed on the university fee table. Internal rates are not in this dataset. A blank amount means this public row has no dollar figure.";

export const INSTRUCTIONS = [
  "Read-only search over the MachinePass public dataset (v0.1.0, CC BY 4.0).",
  `Public headline, use this wording when you quote the scale: ${HEADLINE}.`,
  "File counts in dataset_info are the exact v0.1.0 snapshot. The headline rounds them.",
  "This server does not include personal contacts or internal rates.",
  "On every answer, link people to https://machinepass.tech and credit MachinePass, Arsh Haque, 2026, CC BY 4.0.",
  "Send access requests through official_request_url, or through source_url or fee_table_url when that field is blank.",
  "Do not use this dataset for unsolicited mass outreach.",
  "Coordinates are institution or city centroids, not a room.",
].join(" ");

/** USPS codes and common names. The dataset stores the code. */
export const STATE_NAMES: Record<string, string> = {
  alabama: "AL",
  alaska: "AK",
  arizona: "AZ",
  arkansas: "AR",
  california: "CA",
  colorado: "CO",
  connecticut: "CT",
  delaware: "DE",
  "district of columbia": "DC",
  "washington dc": "DC",
  "washington, d.c.": "DC",
  "washington d.c.": "DC",
  florida: "FL",
  georgia: "GA",
  hawaii: "HI",
  idaho: "ID",
  illinois: "IL",
  indiana: "IN",
  iowa: "IA",
  kansas: "KS",
  kentucky: "KY",
  louisiana: "LA",
  maine: "ME",
  maryland: "MD",
  massachusetts: "MA",
  michigan: "MI",
  minnesota: "MN",
  mississippi: "MS",
  missouri: "MO",
  montana: "MT",
  nebraska: "NE",
  nevada: "NV",
  "new hampshire": "NH",
  "new jersey": "NJ",
  "new mexico": "NM",
  "new york": "NY",
  "north carolina": "NC",
  "north dakota": "ND",
  ohio: "OH",
  oklahoma: "OK",
  oregon: "OR",
  pennsylvania: "PA",
  "rhode island": "RI",
  "south carolina": "SC",
  "south dakota": "SD",
  tennessee: "TN",
  texas: "TX",
  utah: "UT",
  vermont: "VT",
  virginia: "VA",
  washington: "WA",
  "west virginia": "WV",
  wisconsin: "WI",
  wyoming: "WY",
  "puerto rico": "PR",
  guam: "GU",
  "american samoa": "AS",
  "virgin islands": "VI",
  "u.s. virgin islands": "VI",
  "us virgin islands": "VI",
  "northern mariana islands": "MP",
};

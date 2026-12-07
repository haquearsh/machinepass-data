import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  ATTRIBUTION,
  DATASET_VERSION,
  HEADLINE,
  RATE_NOTE,
  RAW_DATA_BASE,
  RELEASED,
  SITE_URL,
  STATE_NAMES,
} from "./constants.js";

const DATA_FILES = ["machines.json", "institutions.json", "taxonomy.json", "rates.json"] as const;

const MACHINE_FIELDS = [
  "machine_id",
  "institution",
  "institution_type",
  "state",
  "city",
  "facility_id",
  "facility",
  "machine_type",
  "category",
  "make_model",
  "location",
  "access_path",
  "official_request_url",
  "external_policy",
  "fee_table_url",
  "source_url",
  "has_rate",
  "external_ok",
  "spec_sheet_url",
  "lat",
  "lon",
  "geo_precision",
  "taxonomy_ids",
] as const;

const INSTITUTION_FIELDS = [
  "institution",
  "institution_type",
  "herd_rank",
  "state",
  "city",
  "lat",
  "lon",
  "geo_precision",
  "machines",
  "machines_with_fee_table",
  "rate_lines",
  "has_published_rates",
] as const;

const RATE_FIELDS = [
  "rate_id",
  "machine_id",
  "facility_id",
  "institution",
  "state",
  "city",
  "facility",
  "machine_or_service",
  "unit",
  "unit_raw",
  "ext_academic_rate_raw",
  "ext_industry_rate_raw",
  "formula_text",
  "fee_table_url",
  "evidence_date",
  "fy_detected",
  "stale_pre_2024",
  "machine_match",
] as const;

const TAXONOMY_FIELDS = ["taxonomy_id", "name"] as const;

type MachineField = (typeof MACHINE_FIELDS)[number];
type InstitutionField = (typeof INSTITUTION_FIELDS)[number];
type RateField = (typeof RATE_FIELDS)[number];
type TaxonomyField = (typeof TAXONOMY_FIELDS)[number];

type MachineRow = Record<MachineField, string>;
type InstitutionRow = Record<InstitutionField, string>;
type RateRow = Record<RateField, string>;
type TaxonomyRow = Record<TaxonomyField, string>;

export interface MachineSummary {
  machine_id: string;
  institution: string;
  institution_type: string;
  state: string;
  city: string;
  facility: string;
  machine_type: string;
  category: string;
  make_model: string;
  capabilities: string[];
  external_ok: boolean;
  has_rate: boolean;
  official_request_url: string;
  source_url: string;
  machinepass_url: string;
}

export interface PublishedRate {
  rate_id: string;
  machine_or_service: string;
  unit: string;
  unit_raw: string;
  ext_academic_rate_raw: string;
  ext_industry_rate_raw: string;
  formula_text: string;
  fee_table_url: string;
  evidence_date: string;
  fy_detected: string;
  stale_pre_2024: boolean;
  facility: string;
  machinepass_url: string;
}

export interface MachineRecord extends MachineSummary {
  facility_id: string;
  location: string;
  access_path: string;
  external_policy: string;
  fee_table_url: string;
  spec_sheet_url: string;
  lat: number | null;
  lon: number | null;
  geo_precision: string;
  taxonomy_ids: string[];
  request_guidance: string;
  published_external_rates: {
    note: string;
    count: number;
    returned: number;
    items: PublishedRate[];
  };
}

export interface InstitutionSummary {
  institution: string;
  institution_type: string;
  herd_rank: number | null;
  state: string;
  city: string;
  lat: number | null;
  lon: number | null;
  geo_precision: string;
  machines: number;
  machines_with_fee_table: number;
  rate_lines: number;
  has_published_rates: boolean;
  machinepass_url: string;
}

export interface CapabilitySummary {
  taxonomy_id: string;
  name: string;
  machines: number;
  machinepass_url: string;
}

interface IndexedMachine {
  row: MachineRow;
  taxonomyIds: string[];
  capabilityNames: string[];
  haystack: string;
  hasRate: boolean;
  externalOk: boolean;
}

interface IndexedInstitution {
  row: InstitutionRow;
  nameKey: string;
  machineCount: number;
}

interface IndexedCapability {
  taxonomyId: string;
  name: string;
  machines: number;
}

export interface Dataset {
  source: "local" | "github";
  machines: IndexedMachine[];
  machinesById: Map<string, IndexedMachine>;
  institutions: IndexedInstitution[];
  capabilities: IndexedCapability[];
  ratesByMachine: Map<string, RateRow[]>;
  rateCount: number;
  stateCount: number;
}

export interface MachineSearch {
  query?: string;
  machine_type?: string;
  category?: string;
  capability?: string;
  institution?: string;
  state?: string;
  city?: string;
  location?: string;
  facility?: string;
  external_ok?: boolean;
  has_rate?: boolean;
  limit?: number;
  offset?: number;
}

export interface InstitutionSearch {
  query?: string;
  state?: string;
  city?: string;
  institution_type?: string;
  has_published_rates?: boolean;
  limit?: number;
  offset?: number;
}

let pending: Promise<Dataset> | null = null;

export function loadDataset(): Promise<Dataset> {
  if (!pending) {
    pending = loadDatasetOnce().catch((error: unknown) => {
      pending = null;
      throw error;
    });
  }
  return pending;
}

async function loadDatasetOnce(): Promise<Dataset> {
  try {
    const located = await locateTables();
    const machines = parseRows(located.tables["machines.json"], MACHINE_FIELDS, "machines");
    const institutions = parseRows(located.tables["institutions.json"], INSTITUTION_FIELDS, "institutions");
    const taxonomy = parseRows(located.tables["taxonomy.json"], TAXONOMY_FIELDS, "taxonomy");
    const rates = parseRows(located.tables["rates.json"], RATE_FIELDS, "rates");
    return indexDataset(machines, institutions, taxonomy, rates, located.source);
  } catch (error) {
    console.error(error);
    throw new Error("Could not load the public MachinePass dataset.");
  }
}

async function locateTables(): Promise<{
  source: "local" | "github";
  tables: Record<(typeof DATA_FILES)[number], unknown>;
}> {
  const override = process.env.MACHINEPASS_DATA_DIR;
  if (override) {
    if (!fs.existsSync(path.join(override, "machines.json"))) {
      throw new Error("MACHINEPASS_DATA_DIR does not contain machines.json.");
    }
    return { source: "local", tables: readTables(override) };
  }

  const local = findDataDir();
  if (local) {
    return { source: "local", tables: readTables(local) };
  }

  console.error(`Local data not found. Downloading public ${DATASET_VERSION} files from ${RAW_DATA_BASE}`);
  const tables = await fetchTables();
  return { source: "github", tables };
}

function findDataDir(): string | null {
  const start = path.dirname(fileURLToPath(import.meta.url));
  let dir = start;
  for (let depth = 0; depth < 8; depth += 1) {
    for (const name of ["data", "vendor-data"]) {
      const candidate = path.join(dir, name);
      if (fs.existsSync(path.join(candidate, "machines.json"))) return candidate;
    }
    const parent = path.dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  return null;
}

function readTables(dir: string): Record<(typeof DATA_FILES)[number], unknown> {
  const tables = {} as Record<(typeof DATA_FILES)[number], unknown>;
  for (const file of DATA_FILES) {
    const full = path.join(dir, file);
    tables[file] = JSON.parse(fs.readFileSync(full, "utf8")) as unknown;
  }
  return tables;
}

async function fetchTables(): Promise<Record<(typeof DATA_FILES)[number], unknown>> {
  const tables = {} as Record<(typeof DATA_FILES)[number], unknown>;
  await Promise.all(
    DATA_FILES.map(async (file) => {
      const url = `${RAW_DATA_BASE}/${file}`;
      const response = await fetch(url, {
        signal: AbortSignal.timeout(60_000),
        headers: {
          accept: "application/json",
          "user-agent": `machinepass-mcp/${DATASET_VERSION}`,
        },
      });
      if (!response.ok) {
        throw new Error(`Could not download ${file} (${response.status}).`);
      }
      tables[file] = (await response.json()) as unknown;
    }),
  );
  return tables;
}

function parseRows<F extends string>(value: unknown, fields: readonly F[], label: string): Array<Record<F, string>> {
  if (!Array.isArray(value)) {
    throw new Error(`Public ${label} file is not a JSON array.`);
  }
  return value.map((row) => pickRow(row, fields));
}

function pickRow<F extends string>(value: unknown, fields: readonly F[]): Record<F, string> {
  const source = value && typeof value === "object" ? (value as Record<string, unknown>) : {};
  const row = {} as Record<F, string>;
  for (const field of fields) {
    row[field] = asString(source[field]);
  }
  return row;
}

function asString(value: unknown): string {
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  return "";
}

function indexDataset(
  machines: MachineRow[],
  institutions: InstitutionRow[],
  taxonomy: TaxonomyRow[],
  rates: RateRow[],
  source: "local" | "github",
): Dataset {
  const taxonomyNames = new Map<string, string>();
  for (const row of taxonomy) {
    if (row.taxonomy_id) taxonomyNames.set(row.taxonomy_id, row.name || row.taxonomy_id);
  }

  const capabilityCounts = new Map<string, number>();
  const indexedMachines: IndexedMachine[] = machines.map((row) => {
    const taxonomyIds = parseTaxonomyIds(row.taxonomy_ids);
    const capabilityNames = taxonomyIds.map((id) => taxonomyNames.get(id) ?? id);
    for (const id of taxonomyIds) {
      capabilityCounts.set(id, (capabilityCounts.get(id) ?? 0) + 1);
    }
    const haystack = [
      row.machine_id,
      row.institution,
      row.institution_type,
      row.state,
      row.city,
      row.facility,
      row.machine_type,
      row.category,
      row.make_model,
      row.location,
      ...taxonomyIds,
      ...capabilityNames,
    ]
      .join(" ")
      .toLowerCase();
    return {
      row,
      taxonomyIds,
      capabilityNames,
      haystack,
      hasRate: isTrue(row.has_rate),
      externalOk: isTrue(row.external_ok),
    };
  });

  const machinesById = new Map<string, IndexedMachine>();
  for (const machine of indexedMachines) {
    if (machine.row.machine_id) machinesById.set(machine.row.machine_id, machine);
  }

  const ratesByMachine = new Map<string, RateRow[]>();
  for (const rate of rates) {
    if (!rate.machine_id) continue;
    const list = ratesByMachine.get(rate.machine_id);
    if (list) list.push(rate);
    else ratesByMachine.set(rate.machine_id, [rate]);
  }
  for (const list of ratesByMachine.values()) {
    list.sort((a, b) => a.rate_id.localeCompare(b.rate_id));
  }

  const indexedInstitutions: IndexedInstitution[] = institutions.map((row) => ({
    row,
    nameKey: row.institution.trim().toLowerCase(),
    machineCount: parseIntStrict(row.machines),
  }));
  indexedInstitutions.sort((a, b) => b.machineCount - a.machineCount || a.row.institution.localeCompare(b.row.institution));

  const capabilities: IndexedCapability[] = taxonomy
    .filter((row) => row.taxonomy_id)
    .map((row) => ({
      taxonomyId: row.taxonomy_id,
      name: row.name || row.taxonomy_id,
      machines: capabilityCounts.get(row.taxonomy_id) ?? 0,
    }));
  capabilities.sort((a, b) => b.machines - a.machines || a.name.localeCompare(b.name));

  const states = new Set(indexedMachines.map((machine) => machine.row.state).filter(Boolean));

  return {
    source,
    machines: indexedMachines,
    machinesById,
    institutions: indexedInstitutions,
    capabilities,
    ratesByMachine,
    rateCount: rates.length,
    stateCount: states.size,
  };
}

function parseTaxonomyIds(raw: string): string[] {
  const inner = raw.trim().replace(/^\{/, "").replace(/\}$/, "");
  if (!inner.trim()) return [];
  const ids = inner
    .split(/[;,]/)
    .map((part) => part.trim().replace(/^"|"$/g, ""))
    .filter(Boolean);
  return [...new Set(ids)];
}

function isTrue(value: string): boolean {
  return value.trim().toLowerCase() === "true";
}

function parseIntStrict(value: string): number {
  if (!value.trim()) return 0;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? Math.trunc(parsed) : 0;
}

function parseNumber(value: string): number | null {
  if (!value.trim()) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

export function normalizeState(value: string): string {
  const trimmed = value.trim().toLowerCase().replace(/\./g, "");
  if (/^[a-z]{2}$/.test(trimmed)) return trimmed.toUpperCase();
  return STATE_NAMES[trimmed] ?? trimmed.toUpperCase();
}

function tokensOf(query: string | undefined): string[] {
  if (!query) return [];
  return query.toLowerCase().split(/\s+/).filter(Boolean);
}

function clampInt(value: number | undefined, min: number, max: number, fallback: number): number {
  if (value === undefined || !Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, Math.trunc(value)));
}

function contains(haystack: string, needle: string | undefined): boolean {
  if (!needle || !needle.trim()) return true;
  return haystack.toLowerCase().includes(needle.trim().toLowerCase());
}

function capabilityMatches(machine: IndexedMachine, capability: string | undefined): boolean {
  if (!capability || !capability.trim()) return true;
  const query = capability.trim().toLowerCase();
  const asId = query.replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
  if (machine.taxonomyIds.some((id) => id === asId || id.includes(asId))) return true;
  return machine.capabilityNames.some((name) => name.toLowerCase().includes(query));
}

function scoreMachine(machine: IndexedMachine, tokens: string[]): number {
  if (tokens.length === 0) return 0;
  const type = machine.row.machine_type.toLowerCase();
  const model = machine.row.make_model.toLowerCase();
  const names = machine.capabilityNames.join(" ").toLowerCase();
  let score = 0;
  for (const token of tokens) {
    if (type.includes(token)) score += 3;
    if (model.includes(token)) score += 2;
    if (names.includes(token)) score += 2;
  }
  return score;
}

export function envelope<T extends Record<string, unknown>>(data: T): T & {
  machinepass_url: string;
  dataset_version: string;
  attribution: typeof ATTRIBUTION;
} {
  return {
    ...data,
    machinepass_url: SITE_URL,
    dataset_version: DATASET_VERSION,
    attribution: ATTRIBUTION,
  };
}

function summarizeMachine(machine: IndexedMachine): MachineSummary {
  const row = machine.row;
  return {
    machine_id: row.machine_id,
    institution: row.institution,
    institution_type: row.institution_type,
    state: row.state,
    city: row.city,
    facility: row.facility,
    machine_type: row.machine_type,
    category: row.category,
    make_model: row.make_model,
    capabilities: machine.capabilityNames,
    external_ok: machine.externalOk,
    has_rate: machine.hasRate,
    official_request_url: row.official_request_url,
    source_url: row.source_url,
    machinepass_url: SITE_URL,
  };
}

function toPublishedRate(row: RateRow): PublishedRate {
  return {
    rate_id: row.rate_id,
    machine_or_service: row.machine_or_service,
    unit: row.unit,
    unit_raw: row.unit_raw,
    ext_academic_rate_raw: row.ext_academic_rate_raw,
    ext_industry_rate_raw: row.ext_industry_rate_raw,
    formula_text: row.formula_text,
    fee_table_url: row.fee_table_url,
    evidence_date: row.evidence_date,
    fy_detected: row.fy_detected,
    stale_pre_2024: isTrue(row.stale_pre_2024),
    facility: row.facility,
    machinepass_url: SITE_URL,
  };
}

function requestGuidance(row: MachineRow): string {
  if (row.official_request_url) {
    return "Request access through official_request_url. Do not contact individuals. See https://machinepass.tech.";
  }
  if (row.fee_table_url) {
    return "No official_request_url is recorded. Use fee_table_url or source_url. Do not contact individuals. See https://machinepass.tech.";
  }
  return "No official_request_url is recorded. Use source_url. Do not contact individuals. See https://machinepass.tech.";
}

export function searchMachines(dataset: Dataset, input: MachineSearch): object {
  const tokens = tokensOf(input.query);
  const state = input.state && input.state.trim() ? normalizeState(input.state) : "";
  const city = input.city?.trim().toLowerCase() ?? "";
  const matched = dataset.machines.filter((machine) => {
    const row = machine.row;
    if (tokens.length > 0 && !tokens.every((token) => machine.haystack.includes(token))) return false;
    if (!contains(row.machine_type, input.machine_type)) return false;
    if (!contains(row.category, input.category)) return false;
    if (!capabilityMatches(machine, input.capability)) return false;
    if (!contains(row.institution, input.institution)) return false;
    if (state && row.state.toUpperCase() !== state) return false;
    if (city && row.city.trim().toLowerCase() !== city) return false;
    if (!contains(row.location, input.location)) return false;
    if (!contains(row.facility, input.facility)) return false;
    if (input.external_ok !== undefined && machine.externalOk !== input.external_ok) return false;
    if (input.has_rate !== undefined && machine.hasRate !== input.has_rate) return false;
    return true;
  });

  matched.sort((a, b) => {
    const delta = scoreMachine(b, tokens) - scoreMachine(a, tokens);
    if (delta !== 0) return delta;
    const byInstitution = a.row.institution.localeCompare(b.row.institution);
    if (byInstitution !== 0) return byInstitution;
    return a.row.machine_id.localeCompare(b.row.machine_id);
  });

  const limit = clampInt(input.limit, 1, 25, 10);
  const offset = clampInt(input.offset, 0, 100_000, 0);
  const page = matched.slice(offset, offset + limit);

  return envelope({
    total: matched.length,
    limit,
    offset,
    machines: page.map(summarizeMachine),
  });
}

const RATE_PAGE = 20;

export function getMachine(dataset: Dataset, machineId: string): object | null {
  const machine = dataset.machinesById.get(machineId.trim());
  if (!machine) return null;
  const row = machine.row;
  const rates = dataset.ratesByMachine.get(row.machine_id) ?? [];
  const items = rates.slice(0, RATE_PAGE).map(toPublishedRate);
  const record: MachineRecord = {
    ...summarizeMachine(machine),
    facility_id: row.facility_id,
    location: row.location,
    access_path: row.access_path,
    external_policy: row.external_policy,
    fee_table_url: row.fee_table_url,
    spec_sheet_url: row.spec_sheet_url,
    lat: parseNumber(row.lat),
    lon: parseNumber(row.lon),
    geo_precision: row.geo_precision,
    taxonomy_ids: machine.taxonomyIds,
    request_guidance: requestGuidance(row),
    published_external_rates: {
      note: RATE_NOTE,
      count: rates.length,
      returned: items.length,
      items,
    },
  };
  return envelope({ machine: record });
}

function summarizeInstitution(institution: IndexedInstitution): InstitutionSummary {
  const row = institution.row;
  return {
    institution: row.institution,
    institution_type: row.institution_type,
    herd_rank: row.herd_rank.trim() ? parseIntStrict(row.herd_rank) : null,
    state: row.state,
    city: row.city,
    lat: parseNumber(row.lat),
    lon: parseNumber(row.lon),
    geo_precision: row.geo_precision,
    machines: institution.machineCount,
    machines_with_fee_table: parseIntStrict(row.machines_with_fee_table),
    rate_lines: parseIntStrict(row.rate_lines),
    has_published_rates: isTrue(row.has_published_rates),
    machinepass_url: SITE_URL,
  };
}

export function listInstitutions(dataset: Dataset, input: InstitutionSearch): object {
  const query = input.query?.trim().toLowerCase() ?? "";
  const state = input.state && input.state.trim() ? normalizeState(input.state) : "";
  const city = input.city?.trim().toLowerCase() ?? "";
  const kind = input.institution_type?.trim().toLowerCase() ?? "";
  const matched = dataset.institutions.filter((institution) => {
    const row = institution.row;
    if (query && !row.institution.toLowerCase().includes(query)) return false;
    if (state && row.state.toUpperCase() !== state) return false;
    if (city && row.city.trim().toLowerCase() !== city) return false;
    if (kind && !row.institution_type.toLowerCase().includes(kind)) return false;
    if (input.has_published_rates !== undefined && isTrue(row.has_published_rates) !== input.has_published_rates) {
      return false;
    }
    return true;
  });

  const limit = clampInt(input.limit, 1, 50, 20);
  const offset = clampInt(input.offset, 0, 100_000, 0);
  return envelope({
    total: matched.length,
    limit,
    offset,
    institutions: matched.slice(offset, offset + limit).map(summarizeInstitution),
  });
}

function topCapabilities(dataset: Dataset, institutionName: string): CapabilitySummary[] {
  const counts = new Map<string, number>();
  for (const machine of dataset.machines) {
    if (machine.row.institution !== institutionName) continue;
    for (const id of machine.taxonomyIds) {
      counts.set(id, (counts.get(id) ?? 0) + 1);
    }
  }
  const names = new Map(dataset.capabilities.map((capability) => [capability.taxonomyId, capability.name]));
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || (names.get(a[0]) ?? a[0]).localeCompare(names.get(b[0]) ?? b[0]))
    .slice(0, 8)
    .map(([taxonomyId, machines]) => ({
      taxonomy_id: taxonomyId,
      name: names.get(taxonomyId) ?? taxonomyId,
      machines,
      machinepass_url: SITE_URL,
    }));
}

export function getInstitution(dataset: Dataset, name: string): object {
  const query = name.trim();
  if (!query) {
    return envelope({ found: false, query, suggestions: [] });
  }
  const key = query.toLowerCase();
  const exact = dataset.institutions.find((institution) => institution.nameKey === key);
  const partial = exact
    ? []
    : dataset.institutions.filter((institution) => institution.nameKey.includes(key));
  const chosen = exact ?? (partial.length === 1 ? partial[0] : undefined);

  if (!chosen) {
    return envelope({
      found: false,
      query,
      suggestions: partial.slice(0, 8).map(summarizeInstitution),
    });
  }

  return envelope({
    found: true,
    matched_by: exact ? "exact name" : "unique substring",
    institution: summarizeInstitution(chosen),
    top_capabilities: topCapabilities(dataset, chosen.row.institution),
  });
}

export function listCapabilities(dataset: Dataset, query: string | undefined): object {
  const needle = query?.trim().toLowerCase() ?? "";
  const matched = needle
    ? dataset.capabilities.filter(
        (capability) =>
          capability.taxonomyId.includes(needle.replace(/[^a-z0-9]+/g, "_")) ||
          capability.name.toLowerCase().includes(needle),
      )
    : dataset.capabilities;
  return envelope({
    total: matched.length,
    capabilities: matched.map((capability) => ({
      taxonomy_id: capability.taxonomyId,
      name: capability.name,
      machines: capability.machines,
      machinepass_url: SITE_URL,
    })),
  });
}

export function datasetInfo(dataset: Dataset): object {
  return envelope({
    title: "MachinePass public university machine inventory",
    released: RELEASED,
    headline: HEADLINE,
    file_counts: {
      machines: dataset.machines.length,
      institutions: dataset.institutions.length,
      published_rate_lines: dataset.rateCount,
      capabilities: dataset.capabilities.length,
      states_and_territories: dataset.stateCount,
    },
    data_loaded_from: dataset.source === "github" ? `github ${RAW_DATA_BASE}` : "local public files",
    included: [
      "Public machine inventory",
      "Institutions",
      "Published external rate lines (academic and industry figures as printed on fee tables)",
      "Capability taxonomy",
    ],
    not_included: [
      "Personal contacts, staff names, emails, and phone numbers",
      "Internal or university-only rate amounts",
    ],
    notes: [
      "Coordinates are institution or city centroids, not a specific room.",
      "Send requests through official_request_url, source_url, or fee_table_url.",
      "Do not use this dataset for unsolicited mass outreach.",
      "File counts are the v0.1.0 snapshot. Use the headline when quoting scale in prose.",
    ],
  });
}

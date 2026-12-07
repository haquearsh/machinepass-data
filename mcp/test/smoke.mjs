import assert from "node:assert/strict";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { loadDataset } from "../dist/dataset.js";
import { startHttp } from "../dist/http.js";
import { createMcpServer } from "../dist/server.js";

const SITE = "https://machinepass.tech";
const HEADLINE = "$1B+ in machines, 8,000+ machines, 300+ institutions";
const TOOLS = [
  "search_machines",
  "get_machine",
  "list_institutions",
  "get_institution",
  "list_capabilities",
  "dataset_info",
];
const FORBIDDEN_KEYS = [
  "internal_rate_raw",
  "internal_amount_usd",
  "internal_kind",
  "search_text",
  "contact",
  "email",
  "phone",
];
const mcpDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function parseTool(result) {
  if (result.isError) {
    throw new Error(`Tool error: ${JSON.stringify(result)}`);
  }
  const block = result.content?.find((item) => item.type === "text");
  assert.ok(block && "text" in block);
  return JSON.parse(block.text);
}

function assertLinked(payload) {
  const raw = JSON.stringify(payload);
  for (const key of FORBIDDEN_KEYS) {
    assert.equal(raw.includes(`"${key}"`), false, `unexpected key ${key}`);
  }
  assert.equal(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i.test(raw), false, "unexpected email");
  assert.equal(payload.machinepass_url, SITE);
  assert.equal(payload.attribution.site, SITE);
  assert.equal(payload.attribution.license, "CC BY 4.0");
  assert.equal(payload.attribution.headline, HEADLINE);
  assert.match(payload.attribution.text, /Arsh Haque, 2026, CC BY 4.0, https:\/\/machinepass\.tech/);
  assert.match(payload.attribution.citation, /10\.5281\/zenodo\.24867040/);
}

async function connectInMemory() {
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  const server = createMcpServer();
  await server.connect(serverTransport);
  const client = new Client({ name: "machinepass-smoke", version: "0.0.0" });
  await client.connect(clientTransport);
  return client;
}

test("each tool returns real public rows", { timeout: 120_000 }, async () => {
  const dataset = await loadDataset();
  assert.equal(dataset.machines.length, 10115);
  assert.equal(dataset.institutions.length, 560);
  assert.equal(dataset.capabilities.length, 218);
  assert.equal(dataset.rateCount, 17044);
  assert.equal(dataset.source, "local");

  let ratedId = "";
  for (const [id, rates] of dataset.ratesByMachine) {
    if (rates.some((rate) => rate.ext_academic_rate_raw || rate.ext_industry_rate_raw)) {
      ratedId = id;
      break;
    }
  }
  assert.ok(ratedId, "expected at least one machine with a published external rate");

  const client = await connectInMemory();
  try {
    const listed = await client.listTools();
    assert.deepEqual(
      listed.tools.map((tool) => tool.name).sort(),
      [...TOOLS].sort(),
    );
    for (const tool of listed.tools) {
      assert.equal(tool.annotations?.readOnlyHint, true);
    }

    const info = parseTool(await client.callTool({ name: "dataset_info", arguments: {} }));
    assertLinked(info);
    assert.equal(info.headline, HEADLINE);
    assert.equal(info.file_counts.machines, 10115);
    assert.equal(info.file_counts.institutions, 560);
    assert.equal(info.file_counts.published_rate_lines, 17044);
    assert.equal(info.file_counts.capabilities, 218);
    assert.ok(info.file_counts.states_and_territories >= 50);
    assert.ok(info.not_included.some((line) => /internal/i.test(line)));
    assert.ok(info.not_included.some((line) => /contact/i.test(line)));

    const searched = parseTool(
      await client.callTool({
        name: "search_machines",
        arguments: { query: "ProJet 7000HD", state: "South Carolina", city: "Florence", limit: 5 },
      }),
    );
    assertLinked(searched);
    assert.ok(searched.total >= 1);
    assert.ok(searched.machines.some((machine) => machine.machine_id === "mp_66f0c656f4"));
    for (const machine of searched.machines) {
      assert.equal(machine.state, "SC");
      assert.equal(machine.city, "Florence");
      assert.equal(machine.machinepass_url, SITE);
    }

    const california = parseTool(
      await client.callTool({
        name: "search_machines",
        arguments: { capability: "confocal_microscopy", state: "California", limit: 5 },
      }),
    );
    assertLinked(california);
    assert.ok(california.total >= 1);
    for (const machine of california.machines) {
      assert.equal(machine.state, "CA");
      assert.ok(machine.capabilities.some((name) => /confocal/i.test(name)));
    }

    const none = parseTool(
      await client.callTool({
        name: "search_machines",
        arguments: { query: "zzzznomatchmachinepass" },
      }),
    );
    assertLinked(none);
    assert.equal(none.total, 0);
    assert.deepEqual(none.machines, []);

    const machine = parseTool(
      await client.callTool({
        name: "get_machine",
        arguments: { machine_id: "mp_88c2545ad3" },
      }),
    );
    assertLinked(machine);
    assert.equal(machine.machine.machine_id, "mp_88c2545ad3");
    assert.equal(machine.machine.institution, "Memorial Sloan Kettering Cancer Center");
    assert.equal(machine.machine.state, "NY");
    assert.equal(machine.machine.machinepass_url, SITE);
    assert.match(machine.machine.official_request_url, /^https:\/\//);
    assert.match(machine.machine.request_guidance, /machinepass\.tech/);
    assert.ok(machine.machine.capabilities.some((name) => /flow cytometry/i.test(name)));

    const rated = parseTool(await client.callTool({ name: "get_machine", arguments: { machine_id: ratedId } }));
    assertLinked(rated);
    assert.ok(rated.machine.published_external_rates.count >= 1);
    assert.ok(rated.machine.published_external_rates.returned >= 1);
    const rate = rated.machine.published_external_rates.items[0];
    assert.equal(rate.machinepass_url, SITE);
    assert.ok(rate.ext_academic_rate_raw || rate.ext_industry_rate_raw);
    assert.match(rate.fee_table_url, /^https?:\/\//);

    const missing = await client.callTool({ name: "get_machine", arguments: { machine_id: "mp_doesnotexist" } });
    assert.equal(missing.isError, true);
    const missingBody = JSON.parse(missing.content.find((item) => item.type === "text").text);
    assert.equal(missingBody.machinepass_url, SITE);

    const institutions = parseTool(
      await client.callTool({
        name: "list_institutions",
        arguments: { state: "NY", query: "Sloan", limit: 10 },
      }),
    );
    assertLinked(institutions);
    assert.ok(institutions.total >= 1);
    assert.ok(
      institutions.institutions.some((row) => row.institution === "Memorial Sloan Kettering Cancer Center"),
    );
    for (const row of institutions.institutions) {
      assert.equal(row.state, "NY");
      assert.equal(row.machinepass_url, SITE);
      assert.equal(typeof row.machines, "number");
    }

    const institution = parseTool(
      await client.callTool({
        name: "get_institution",
        arguments: { name: "Memorial Sloan Kettering Cancer Center" },
      }),
    );
    assertLinked(institution);
    assert.equal(institution.found, true);
    assert.equal(institution.matched_by, "exact name");
    assert.equal(institution.institution.institution, "Memorial Sloan Kettering Cancer Center");
    assert.ok(institution.top_capabilities.length >= 1);
    assert.equal(institution.top_capabilities[0].machinepass_url, SITE);

    const substring = parseTool(
      await client.callTool({
        name: "get_institution",
        arguments: { name: "Florence-Darlington" },
      }),
    );
    assertLinked(substring);
    assert.equal(substring.found, true);
    assert.equal(substring.matched_by, "unique substring");
    assert.match(substring.institution.institution, /Florence-Darlington/);

    const ambiguous = parseTool(
      await client.callTool({ name: "get_institution", arguments: { name: "University" } }),
    );
    assertLinked(ambiguous);
    assert.equal(ambiguous.found, false);
    assert.ok(ambiguous.suggestions.length >= 1);

    const capabilities = parseTool(
      await client.callTool({ name: "list_capabilities", arguments: { query: "confocal" } }),
    );
    assertLinked(capabilities);
    const confocal = capabilities.capabilities.find((row) => row.taxonomy_id === "confocal_microscopy");
    assert.ok(confocal);
    assert.match(confocal.name, /Confocal/);
    assert.ok(confocal.machines >= 1);
    assert.equal(confocal.machinepass_url, SITE);

    const allCapabilities = parseTool(await client.callTool({ name: "list_capabilities", arguments: {} }));
    assert.equal(allCapabilities.total, 218);

    const summary = {
      tools: TOOLS,
      machines: info.file_counts.machines,
      institutions: info.file_counts.institutions,
      published_rate_lines: info.file_counts.published_rate_lines,
      capabilities: info.file_counts.capabilities,
      states_and_territories: info.file_counts.states_and_territories,
      headline: info.headline,
      sample_search: {
        query: "ProJet 7000HD",
        state: "SC",
        city: "Florence",
        total: searched.total,
        first: searched.machines[0],
      },
      sample_machine: {
        machine_id: machine.machine.machine_id,
        institution: machine.machine.institution,
        machine_type: machine.machine.machine_type,
        capabilities: machine.machine.capabilities,
      },
      sample_rate_machine: ratedId,
      sample_rate: rate.machine_or_service,
      confocal_in_california: california.total,
      institution_match: institution.institution.institution,
    };
    console.log(`SMOKE_SUMMARY ${JSON.stringify(summary)}`);
  } finally {
    await client.close();
  }
});

test("stdio transport answers dataset_info and search", { timeout: 120_000 }, async () => {
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: [path.join(mcpDir, "dist/index.js")],
    cwd: mcpDir,
    stderr: "inherit",
  });
  const client = new Client({ name: "machinepass-stdio-smoke", version: "0.0.0" });
  await client.connect(transport);
  try {
    const listed = await client.listTools();
    assert.equal(listed.tools.length, TOOLS.length);
    const info = parseTool(await client.callTool({ name: "dataset_info", arguments: {} }));
    assert.equal(info.headline, HEADLINE);
    assert.equal(info.file_counts.machines, 10115);
    const searched = parseTool(
      await client.callTool({
        name: "search_machines",
        arguments: { machine_type: "NMR spectrometer", state: "MA", limit: 2 },
      }),
    );
    assert.ok(searched.total >= 1);
    assert.equal(searched.machines[0].state, "MA");
    assert.equal(searched.machines[0].machinepass_url, SITE);
    console.log(
      `STDIO_SMOKE tools=${listed.tools.length} nmr_ma=${searched.total} first=${searched.machines[0].machine_id}`,
    );
  } finally {
    await client.close();
  }
});

test("streamable http transport answers a search", { timeout: 120_000 }, async () => {
  const running = await startHttp({ host: "127.0.0.1", port: 0 });
  const health = await fetch(`http://127.0.0.1:${running.port}/health`);
  assert.equal(health.status, 200);
  const healthBody = await health.json();
  assert.equal(healthBody.ok, true);
  assert.equal(healthBody.machinepass_url, SITE);

  const transport = new StreamableHTTPClientTransport(new URL(running.url));
  const client = new Client({ name: "machinepass-http-smoke", version: "0.0.0" });
  try {
    await client.connect(transport);
    const listed = await client.listTools();
    assert.equal(listed.tools.length, TOOLS.length);
    const searched = parseTool(
      await client.callTool({
        name: "search_machines",
        arguments: { query: "SEM", state: "California", limit: 3 },
      }),
    );
    assertLinked(searched);
    assert.ok(searched.total >= 1);
    assert.equal(searched.machines[0].state, "CA");
    console.log(`HTTP_SMOKE ${running.url} sem_ca=${searched.total} first=${searched.machines[0].machine_id}`);
  } finally {
    await client.close();
    await running.close();
  }
});

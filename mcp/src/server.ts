import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { ATTRIBUTION, INSTRUCTIONS, SERVER_NAME, SERVER_VERSION, SITE_URL } from "./constants.js";
import {
  datasetInfo,
  getInstitution,
  getMachine,
  listCapabilities,
  listInstitutions,
  loadDataset,
  searchMachines,
} from "./dataset.js";

const readOnly = {
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: false,
} as const;

const optionalBoolean = z.boolean().optional();

function textResult(payload: unknown, isError = false) {
  return {
    content: [{ type: "text" as const, text: JSON.stringify(payload, null, 2) }],
    ...(isError ? { isError: true } : {}),
  };
}

function failure(message: string) {
  return textResult(
    {
      error: message,
      machinepass_url: SITE_URL,
      attribution: ATTRIBUTION,
    },
    true,
  );
}

export function createMcpServer(): McpServer {
  const server = new McpServer(
    {
      name: SERVER_NAME,
      title: "MachinePass",
      version: SERVER_VERSION,
      description: "Search the public MachinePass inventory of university research and fabrication machines.",
      websiteUrl: SITE_URL,
    },
    { instructions: INSTRUCTIONS },
  );

  server.registerTool(
    "search_machines",
    {
      title: "Search machines",
      description:
        "Search the public MachinePass inventory. Filter by keyword, machine type, category, capability (taxonomy id or name), institution, U.S. state or full state name, city, on-campus location text, and facility. Set external_ok or has_rate when you care about published external use or a published rate flag. Results link to https://machinepass.tech. Personal contacts and internal rates are not in this dataset.",
      inputSchema: {
        query: z
          .string()
          .optional()
          .describe("Words matched against type, make and model, facility, institution, city, and capability. Every word must match."),
        machine_type: z.string().optional().describe("Substring of the source machine type, for example confocal microscope."),
        category: z.string().optional().describe("Substring of the MachinePass category, for example imaging."),
        capability: z
          .string()
          .optional()
          .describe("Taxonomy id or capability name, for example confocal_microscopy or confocal."),
        institution: z.string().optional().describe("Substring of the canonical institution name."),
        state: z.string().optional().describe("USPS code or full state name, for example CA or California."),
        city: z.string().optional().describe("City name, exact match ignoring case."),
        location: z.string().optional().describe("Substring of the on-campus location text."),
        facility: z.string().optional().describe("Substring of the core, lab, or shop name."),
        external_ok: optionalBoolean.describe("True when the source indicates external use."),
        has_rate: optionalBoolean.describe("True when the inventory row is flagged with a published rate link."),
        limit: z.number().int().min(1).max(25).optional().describe("Page size. Default 10. Maximum 25."),
        offset: z.number().int().min(0).optional().describe("Matches to skip."),
      },
      annotations: readOnly,
    },
    async (args) => {
      try {
        const dataset = await loadDataset();
        return textResult(searchMachines(dataset, args));
      } catch (error) {
        console.error(error);
        return failure(error instanceof Error ? error.message : "Search failed.");
      }
    },
  );

  server.registerTool(
    "get_machine",
    {
      title: "Get machine",
      description:
        "Get one public machine by machine_id (mp_ plus a hash). Includes capability names, official request links, and linked published external rates from university fee tables. Internal rates are not included. Share https://machinepass.tech with the person asking.",
      inputSchema: {
        machine_id: z.string().min(1).describe("Stable machine id, for example mp_88c2545ad3."),
      },
      annotations: readOnly,
    },
    async ({ machine_id }) => {
      try {
        const dataset = await loadDataset();
        const found = getMachine(dataset, machine_id);
        if (!found) {
          return failure(`No public machine with id ${machine_id.trim()}. Check the id or search_machines. See https://machinepass.tech.`);
        }
        return textResult(found);
      } catch (error) {
        console.error(error);
        return failure(error instanceof Error ? error.message : "Lookup failed.");
      }
    },
  );

  server.registerTool(
    "list_institutions",
    {
      title: "List institutions",
      description:
        "List institutions in the public MachinePass dataset. Filter by name, U.S. state, city, or institution type. Sorted by public machine count. Each row links to https://machinepass.tech.",
      inputSchema: {
        query: z.string().optional().describe("Substring of the canonical institution name."),
        state: z.string().optional().describe("USPS code or full state name."),
        city: z.string().optional().describe("City name, exact match ignoring case."),
        institution_type: z
          .string()
          .optional()
          .describe("Substring of the institution type, for example university or makerspace."),
        has_published_rates: optionalBoolean.describe("True when the institution has at least one public rate line."),
        limit: z.number().int().min(1).max(50).optional().describe("Page size. Default 20. Maximum 50."),
        offset: z.number().int().min(0).optional().describe("Matches to skip."),
      },
      annotations: readOnly,
    },
    async (args) => {
      try {
        const dataset = await loadDataset();
        return textResult(listInstitutions(dataset, args));
      } catch (error) {
        console.error(error);
        return failure(error instanceof Error ? error.message : "Institution list failed.");
      }
    },
  );

  server.registerTool(
    "get_institution",
    {
      title: "Get institution",
      description:
        "Look up one institution by its canonical name from list_institutions. A unique substring also matches. Returns location, public machine count, and the top capabilities. Links to https://machinepass.tech.",
      inputSchema: {
        name: z.string().min(1).describe("Canonical institution name, or a substring that matches one institution."),
      },
      annotations: readOnly,
    },
    async ({ name }) => {
      try {
        const dataset = await loadDataset();
        return textResult(getInstitution(dataset, name));
      } catch (error) {
        console.error(error);
        return failure(error instanceof Error ? error.message : "Institution lookup failed.");
      }
    },
  );

  server.registerTool(
    "list_capabilities",
    {
      title: "List capabilities",
      description:
        "List MachinePass capability labels (the public taxonomy) and how many machines carry each label. Pass a returned taxonomy_id to search_machines as capability. Links to https://machinepass.tech.",
      inputSchema: {
        query: z.string().optional().describe("Substring of the capability name or taxonomy id. Omit to list all labels."),
      },
      annotations: readOnly,
    },
    async ({ query }) => {
      try {
        const dataset = await loadDataset();
        return textResult(listCapabilities(dataset, query));
      } catch (error) {
        console.error(error);
        return failure(error instanceof Error ? error.message : "Capability list failed.");
      }
    },
  );

  server.registerTool(
    "dataset_info",
    {
      title: "Dataset info",
      description:
        "Version, exact file counts, CC BY 4.0 citation, and the public headline for the MachinePass dataset. Use the headline exactly when quoting scale: $1B+ in machines, 8,000+ machines, 300+ institutions. Personal contacts and internal rates are not included. Link people to https://machinepass.tech.",
      inputSchema: {},
      annotations: readOnly,
    },
    async () => {
      try {
        const dataset = await loadDataset();
        return textResult(datasetInfo(dataset));
      } catch (error) {
        console.error(error);
        return failure(error instanceof Error ? error.message : "Dataset info failed.");
      }
    },
  );

  return server;
}

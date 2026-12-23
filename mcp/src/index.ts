#!/usr/bin/env node
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { SERVER_VERSION } from "./constants.js";
import { startHttp } from "./http.js";
import { createMcpServer } from "./server.js";

function readFlag(name: string): string | undefined {
  const prefixed = process.argv.find((arg) => arg.startsWith(`${name}=`));
  if (prefixed) return prefixed.slice(name.length + 1);
  const index = process.argv.indexOf(name);
  if (index === -1) return undefined;
  const next = process.argv[index + 1];
  if (!next || next.startsWith("--")) return undefined;
  return next;
}

function printHelp(): void {
  console.log(`machinepass-mcp ${SERVER_VERSION}

Read-only MCP server for the MachinePass public dataset.
https://machinepass.tech

Usage:
  machinepass-mcp                 Start over stdio (Claude Desktop, Cursor, npx)
  machinepass-mcp --http          Start Streamable HTTP on 127.0.0.1:8080
  machinepass-mcp --http --host 0.0.0.0 --port 8080

Environment:
  MACHINEPASS_DATA_DIR            Directory with the public JSON files
  MACHINEPASS_TRANSPORT=http      Same as --http
  HOST, PORT                      HTTP bind address

The HTTP endpoint is /mcp. A health check is at /health.
Nothing here is deployed for you. Bind to 127.0.0.1 unless you mean to expose it.
`);
}

async function main(): Promise<void> {
  if (process.argv.includes("--help") || process.argv.includes("-h")) {
    printHelp();
    return;
  }

  const http =
    process.argv.includes("--http") || process.env.MACHINEPASS_TRANSPORT === "http";

  if (!http) {
    const server = createMcpServer();
    await server.connect(new StdioServerTransport());
    return;
  }

  const host = readFlag("--host") || process.env.HOST || "127.0.0.1";
  const portText = readFlag("--port") || process.env.PORT || "8080";
  const port = Number(portText);
  if (!Number.isInteger(port) || port < 0 || port > 65535) {
    console.error(`Invalid port: ${portText}`);
    process.exit(1);
  }

  const running = await startHttp({ host, port });
  console.error(`MachinePass MCP Streamable HTTP on ${running.url}`);
  console.error("Health check: /health. Public data only. Not deployed by this package.");
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});

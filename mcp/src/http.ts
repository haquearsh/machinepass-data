import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { SERVER_NAME, SERVER_VERSION, SITE_URL } from "./constants.js";
import { createMcpServer } from "./server.js";

export interface HttpOptions {
  host: string;
  port: number;
}

export interface RunningHttp {
  host: string;
  port: number;
  url: string;
  close: () => Promise<void>;
}

function setCors(res: ServerResponse): void {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, DELETE, OPTIONS");
  res.setHeader(
    "Access-Control-Allow-Headers",
    "Content-Type, Accept, Mcp-Session-Id, MCP-Protocol-Version, Last-Event-ID",
  );
  res.setHeader("Access-Control-Expose-Headers", "Mcp-Session-Id, MCP-Protocol-Version");
}

async function handleMcp(req: IncomingMessage, res: ServerResponse): Promise<void> {
  const mcp = createMcpServer();
  const transport = new StreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true,
  });
  res.on("close", () => {
    void transport.close().catch(() => undefined);
    void mcp.close().catch(() => undefined);
  });
  await mcp.connect(transport);
  await transport.handleRequest(req, res);
}

export function startHttp(options: HttpOptions): Promise<RunningHttp> {
  const server = createServer((req, res) => {
    setCors(res);
    const path = (req.url ?? "/").split("?")[0] ?? "/";

    if (req.method === "OPTIONS") {
      res.writeHead(204);
      res.end();
      return;
    }

    if (req.method === "GET" && (path === "/" || path === "/health")) {
      res.writeHead(200, { "content-type": "application/json; charset=utf-8" });
      res.end(
        JSON.stringify({
          ok: true,
          name: SERVER_NAME,
          version: SERVER_VERSION,
          mcp: "/mcp",
          machinepass_url: SITE_URL,
        }),
      );
      return;
    }

    if (path !== "/mcp") {
      res.writeHead(404, { "content-type": "application/json; charset=utf-8" });
      res.end(JSON.stringify({ error: "Not found", mcp: "/mcp", machinepass_url: SITE_URL }));
      return;
    }

    void handleMcp(req, res).catch((error: unknown) => {
      console.error(error);
      if (!res.headersSent) {
        res.writeHead(500, { "content-type": "application/json; charset=utf-8" });
        res.end(JSON.stringify({ error: "Internal server error", machinepass_url: SITE_URL }));
      } else {
        res.end();
      }
    });
  });

  return new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(options.port, options.host, () => {
      const address = server.address();
      const port = typeof address === "object" && address ? address.port : options.port;
      resolve({
        host: options.host,
        port,
        url: `http://${options.host}:${port}/mcp`,
        close: () =>
          new Promise<void>((closeResolve, closeReject) => {
            server.close((error) => (error ? closeReject(error) : closeResolve()));
            server.closeAllConnections();
          }),
      });
    });
  });
}

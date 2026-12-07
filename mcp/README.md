# MachinePass MCP server

Read-only [MCP](https://modelcontextprotocol.io) server for the [MachinePass](https://machinepass.tech) public inventory of university research and fabrication machines. Dataset v0.1.0, license [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

Public headline: $1B+ in machines, 8,000+ machines, 300+ institutions.

The server reads the JSON files in this repository when you run it from a checkout. An npm install that does not contain those files downloads the same public files from the `v0.1.0` tag on GitHub. `npm publish` also copies them into the package (`prepack`), so a published install works offline.

Personal contacts and internal rates are not in the public files, and this server does not add them. Responses use only the public columns. Every result includes https://machinepass.tech and the CC BY 4.0 attribution.

This package does not deploy anything.

## Tools

| Tool | What it returns |
|---|---|
| `search_machines` | Machines matching keyword, type, category, capability, institution, state, city, location text, or facility. Optional `external_ok` and `has_rate`. |
| `get_machine` | One machine by `machine_id`, plus linked published external rates. |
| `list_institutions` | Institutions, with public machine counts. Filter by name, state, city, or type. |
| `get_institution` | One institution by canonical name (a unique substring works) and its top capabilities. |
| `list_capabilities` | Taxonomy labels and how many machines use each one. |
| `dataset_info` | Version, exact file counts, citation, and the headline above. |

State filters accept a USPS code (`CA`) or a full name (`California`). City filters are exact, ignoring case. Pages are small (10 machines by default, 25 max) so a client can page with `offset`.

Send access requests through `official_request_url`, or through `source_url` or `fee_table_url` when that field is blank. Do not use the dataset for unsolicited mass outreach.

## Run locally

Requires Node.js 20 or newer.

```bash
cd mcp
npm install
npm test
npm start
```

`npm start` speaks MCP over stdio. Logs, if any, go to stderr.

Streamable HTTP (for a process you run yourself, still on this machine):

```bash
npm run start:http
```

That listens on `http://127.0.0.1:8080/mcp`. Health check: `http://127.0.0.1:8080/health`.

```bash
node dist/index.js --http --host 127.0.0.1 --port 8080
```

Use `--host 0.0.0.0` only when you intend to expose the port. The data is the same public dataset.

Override the data directory with `MACHINEPASS_DATA_DIR` (the folder that contains `machines.json`).

## Claude Desktop

After the package is on npm, add this to the Claude Desktop config file:

* macOS: `~/Library/Application Support/Claude/claude_desktop_config.json`
* Windows: `%APPDATA%\Claude\claude_desktop_config.json`
* Linux: `~/.config/Claude/claude_desktop_config.json`

```json
{
  "mcpServers": {
    "machinepass": {
      "command": "npx",
      "args": ["-y", "machinepass-mcp"]
    }
  }
}
```

Restart Claude Desktop. Before the npm publish, point `command` at a built checkout instead:

```json
{
  "mcpServers": {
    "machinepass": {
      "command": "node",
      "args": ["/absolute/path/to/machinepass-data/mcp/dist/index.js"]
    }
  }
}
```

## Cursor

Put the same `mcpServers` block in `~/.cursor/mcp.json` (all projects) or in `<project>/.cursor/mcp.json` (one project).

```json
{
  "mcpServers": {
    "machinepass": {
      "command": "npx",
      "args": ["-y", "machinepass-mcp"]
    }
  }
}
```

From a checkout, before publish:

```json
{
  "mcpServers": {
    "machinepass": {
      "command": "node",
      "args": ["/absolute/path/to/machinepass-data/mcp/dist/index.js"]
    }
  }
}
```

Other stdio clients (Claude Code, and any client that accepts a command) use the same `command` and `args`. A remote ChatGPT connector needs a public HTTPS URL. This repo does not host one. When you do host it, the Streamable HTTP path is `/mcp`.

## Docker

`Dockerfile` builds a Streamable HTTP image with no secrets. It downloads the public `v0.1.0` JSON at image build time.

```bash
docker build -t machinepass-mcp mcp
docker run --rm -p 8080:8080 machinepass-mcp
```

The endpoint inside the container is `http://0.0.0.0:8080/mcp`. This is for a later host or for Glama's build, not a deployment step in this repository.

## Attribution

When you share results, credit the dataset:

> MachinePass public university machine inventory, v0.1.0, Arsh Haque, 2026, CC BY 4.0, https://machinepass.tech

Citation:

> Haque, A. (2026). MachinePass public university machine inventory (Version 0.1.0) [Data set]. Zenodo. https://doi.org/10.5281/zenodo.24867040

Concept DOI (always the latest version): https://doi.org/10.5281/zenodo.24867039

The server code in this folder is part of the same CC BY 4.0 repository. The MachinePass name is not licensed for use as a brand.

## Publish later (maintainer only)

Do these yourself. This repository does not publish the package or submit it to a directory.

The npm name `machinepass-mcp` was unused on 2026-12-07. Check again before you publish. If you pick another name, change `package.json` `name`, `server.json` `packages[0].identifier`, `smithery.yaml`, and the `npx` snippets together. `mcpName` stays `io.github.haquearsh/machinepass` when the GitHub account that logs into the registry is `haquearsh`.

### npm

```bash
cd mcp
npm install
npm test
npm login
npm publish --access public
```

`prepack` compiles TypeScript and copies `data/*.json` into `vendor-data/` inside the tarball. Confirm the package at https://www.npmjs.com/package/machinepass-mcp and that `package.json` in the published tarball still has `"mcpName": "io.github.haquearsh/machinepass"`.

### Official MCP Registry

`server.json` in this folder matches the `2025-12-11` schema. `name` matches `mcpName`. The registry checks that the npm package at the same version exists, so publish to npm first.

Install the publisher (or `brew install mcp-publisher`):

```bash
curl -L "https://github.com/modelcontextprotocol/registry/releases/latest/download/mcp-publisher_$(uname -s | tr '[:upper:]' '[:lower:]')_$(uname -m | sed 's/x86_64/amd64/;s/aarch64/arm64/').tar.gz" | tar xz mcp-publisher
```

From `mcp/`:

```bash
./mcp-publisher validate
./mcp-publisher login github
./mcp-publisher publish
curl "https://registry.modelcontextprotocol.io/v0.1/servers?search=io.github.haquearsh/machinepass"
```

GitHub login can publish names under `io.github.haquearsh/`. The registry is in preview. Docs: https://modelcontextprotocol.io/registry/quickstart

### Smithery

`smithery.yaml` starts `npx -y machinepass-mcp` over stdio with an empty config (no API key).

Smithery shut down new submissions, accounts, and the publishing CLI on October 31, 2026. The site remains a curated public directory. See https://www.smithery.ai/future. There is no working `smithery publish` step to run. If Arcade or Smithery opens a listing path again, submit https://github.com/haquearsh/machinepass-data and point at `mcp/smithery.yaml`.

### Glama

1. Keep this GitHub repo public. `LICENSE` is already at the repo root.
2. `mcp/Dockerfile` starts Streamable HTTP on port 8080 with no secrets and no required environment variables. `GET /health` returns JSON. MCP is `POST /mcp`.
3. Open https://glama.ai/mcp/servers and choose Add MCP Server. Sign in with GitHub.
4. Submit https://github.com/haquearsh/machinepass-data. If the form asks for a subdirectory, use `mcp`. If the scanner only looks at the repository root, say so in the submission notes or copy `mcp/Dockerfile` to the root for that submission.
5. After the build is green, search Glama while logged out and confirm the MachinePass server is listed.

Glama also ingests the official MCP Registry, so the registry publish above may be enough for a listing once the npm package exists.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const sourceDir = path.resolve(here, "..", "..", "data");
const destDir = path.resolve(here, "..", "vendor-data");
const files = ["machines.json", "institutions.json", "taxonomy.json", "rates.json"];

fs.mkdirSync(destDir, { recursive: true });
for (const file of files) {
  const from = path.join(sourceDir, file);
  if (!fs.existsSync(from)) {
    console.error(`Missing public data file: ${from}`);
    process.exit(1);
  }
  fs.copyFileSync(from, path.join(destDir, file));
}
console.error(`Copied ${files.length} public data files into vendor-data/`);

/**
 * Valida que public/app-version.json coincide com src/lib/app-version.ts
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const ts = fs.readFileSync(path.join(root, "src/lib/app-version.ts"), "utf8");
const json = JSON.parse(fs.readFileSync(path.join(root, "public/app-version.json"), "utf8"));

const name = ts.match(/APP_VERSION_NAME = "([^"]+)"/)?.[1];
const code = Number(ts.match(/APP_VERSION_CODE = (\d+)/)?.[1]);

if (json.versionName !== name || json.versionCode !== code) {
  console.error("Versão dessincronizada:", { ts: { name, code }, json });
  process.exit(1);
}

console.log(`Versão OK: ${name} (${code})`);
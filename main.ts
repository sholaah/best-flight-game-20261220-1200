// main.ts — SAYAP SUBAK entry builder: copies game/ and screenshots/ into the
// output directory and writes dossier.json via the vendor buildDossier helper.

import { cpSync, mkdirSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const entryDir = dirname(fileURLToPath(import.meta.url));
const outputDir = resolve(process.env.MAKEFUN_OUTPUT_DIR || "/output");

function copyTree(name: string): void {
  const from = join(entryDir, name);
  if (!existsSync(from)) throw new Error(`missing ${name}/ next to main.ts`);
  cpSync(from, join(outputDir, name), { recursive: true });
  console.log(`copied ${name}/ -> ${join(outputDir, name)}`);
}

mkdirSync(outputDir, { recursive: true });
copyTree("game");
copyTree("screenshots");

const dossier = buildDossier(entryDir, {
  text_max_bytes: 512 * 1024,
  screenshots: { max: 8, max_bytes: 262144 },
});
writeFileSync(join(outputDir, "dossier.json"), dossier);
console.log(`wrote dossier.json (${dossier.byteLength} bytes) to ${outputDir}`);

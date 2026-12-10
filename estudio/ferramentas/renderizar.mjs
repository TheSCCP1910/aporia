#!/usr/bin/env node
// Renderiza um vídeo nos dois formatos (ou num só).
// Uso: npm run render -- <slug> [16x9|9x16]
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";

const [slug, formatoUnico] = process.argv.slice(2);
if (!slug) {
  console.error("Uso: npm run render -- <slug> [16x9|9x16]");
  process.exit(1);
}
if (!existsSync(`public/videos/${slug}/cenas.json`)) {
  console.error(`Falta public/videos/${slug}/cenas.json. Rode antes: npm run narrar -- roteiros/${slug}.md`);
  process.exit(1);
}
const formatos = formatoUnico ? [formatoUnico] : ["16x9", "9x16"];
for (const f of formatos) {
  const id = `${slug}-${f}`;
  console.log(`\n▶ ${id}`);
  const r = spawnSync("npx", ["remotion", "render", id, `out/${id}.mp4`], { stdio: "inherit", shell: process.platform === "win32" });
  if (r.status !== 0) process.exit(r.status ?? 1);
}
console.log(`\nPronto: ${formatos.map((f) => `out/${slug}-${f}.mp4`).join(", ")}`);

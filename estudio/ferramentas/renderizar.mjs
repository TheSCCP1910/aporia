#!/usr/bin/env node
// Renderiza um vídeo nos dois formatos (ou num só) e acerta o volume
// para o padrão das plataformas: -14 LUFS integrado, pico máximo -1,5 dBTP
// (loudnorm em duas passadas; o vídeo é copiado sem recodificar).
// Uso: npm run render -- <slug> [16x9|9x16] [--so-volume]
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, renameSync } from "node:fs";

const args = process.argv.slice(2);
const soVolume = args.includes("--so-volume"); // só acerta o volume de out/<slug>-*.mp4 já renderizados
const [slug, formatoUnico] = args.filter((a) => !a.startsWith("--"));
if (!slug) {
  console.error("Uso: npm run render -- <slug> [16x9|9x16]");
  process.exit(1);
}
if (!existsSync(`public/videos/${slug}/cenas.json`)) {
  console.error(`Falta public/videos/${slug}/cenas.json. Rode antes: npm run narrar -- roteiros/${slug}.md`);
  process.exit(1);
}
// A trilha (.wav) não vai para o git: se o cenas.json pede e ela não existe, compõe de novo.
const garantirTrilha = (slug) => {
  const d = JSON.parse(readFileSync(`public/videos/${slug}/cenas.json`, "utf-8"));
  if (d.musica && !existsSync(`public/${d.musica}`) && d.trilha) {
    console.log("Compondo a trilha (não estava na pasta)…");
    spawnSync("node", ["ferramentas/python.mjs", "ferramentas/trilha.py", slug], { stdio: "inherit" });
  }
};

const shell = process.platform === "win32";
const ALVO = "I=-14:TP=-1.5:LRA=11";

const ffmpeg = (args, mostrar = false) =>
  spawnSync("npx", ["remotion", "ffmpeg", "-hide_banner", "-y", ...args], { encoding: "utf-8", shell, stdio: mostrar ? "inherit" : "pipe" });

const normalizarVolume = (arquivo) => {
  const medida = ffmpeg(["-i", arquivo, "-vn", "-af", `loudnorm=${ALVO}:print_format=json`, "-f", "null", "-"]);
  const json = (medida.stderr ?? "").match(/\{[^{}]*"input_i"[^{}]*\}/);
  if (!json) {
    console.warn("Aviso: não consegui medir o volume; o arquivo fica como saiu do render.");
    return;
  }
  const m = JSON.parse(json[0]);
  const filtro =
    `loudnorm=${ALVO}:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}` +
    `:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true`;
  const temp = arquivo.replace(/\.mp4$/, ".vol.mp4");
  const r = ffmpeg(["-i", arquivo, "-af", filtro, "-ar", "48000", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", temp]);
  if (r.status !== 0) {
    console.warn("Aviso: a normalização de volume falhou; o arquivo fica como saiu do render.\n" + (r.stderr ?? "").slice(-800));
    return;
  }
  renameSync(temp, arquivo);
  console.log(`Volume: ${m.input_i} LUFS → -14 LUFS (pico ≤ -1,5 dBTP)`);
};

garantirTrilha(slug);
const formatos = formatoUnico ? [formatoUnico] : ["16x9", "9x16"];
for (const f of formatos) {
  const id = `${slug}-${f}`;
  console.log(`\n▶ ${id}`);
  if (!soVolume) {
    const r = spawnSync("npx", ["remotion", "render", id, `out/${id}.mp4`], { stdio: "inherit", shell });
    if (r.status !== 0) process.exit(r.status ?? 1);
  }
  normalizarVolume(`out/${id}.mp4`);
}
console.log(`\nPronto: ${formatos.map((f) => `out/${slug}-${f}.mp4`).join(", ")}`);

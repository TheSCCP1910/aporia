#!/usr/bin/env node
// Controle de qualidade antes do render: tira fotos (stills) de momentos-chave
// de cada cena, inclusive no meio das transições, e monta uma folha de contato.
// Uso: npm run conferir -- <slug> [16x9|9x16]
// Saída: out/qc/<slug>-<formato>/*.png e out/qc/<slug>-<formato>.png (folha)
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync } from "node:fs";
import path from "node:path";

const [slug, formatoUnico] = process.argv.slice(2);
if (!slug) {
  console.error("Uso: npm run conferir -- <slug> [16x9|9x16]");
  process.exit(1);
}
const arq = `public/videos/${slug}/cenas.json`;
if (!existsSync(arq)) {
  console.error(`Falta ${arq}. Rode antes: npm run narrar -- roteiros/${slug}.md`);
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
garantirTrilha(slug);
const dados = JSON.parse(readFileSync(arq, "utf-8"));
const FPS = 30;
const TRANSICAO = 4; // quadros depois do corte: pega a transição no meio

// Momentos: começo, meio e fim da fala de cada cena + o meio de cada transição.
const momentos = [];
dados.cenas.forEach((c, i) => {
  const ultima = c.frases.at(-1);
  const fimFala = ultima ? ultima.fim : c.inicio + c.duracao;
  if (i > 0) momentos.push({ t: c.inicio, extra: TRANSICAO, rotulo: `${c.id} · transição` });
  momentos.push({ t: c.inicio + 0.5, rotulo: `${c.id} · início` });
  momentos.push({ t: c.inicio + (fimFala - c.inicio) * 0.55, rotulo: `${c.id} · meio` });
  momentos.push({ t: Math.max(c.inicio + 0.6, fimFala - 0.15), rotulo: `${c.id} · fim` });
});

console.log("Empacotando o projeto…");
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const formatos = formatoUnico ? [formatoUnico] : ["16x9", "9x16"];
for (const f of formatos) {
  const id = `${slug}-${f}`;
  const composition = await selectComposition({ serveUrl, id, inputProps: {} });
  const pasta = `out/qc/${id}`;
  rmSync(pasta, { recursive: true, force: true });
  mkdirSync(pasta, { recursive: true });
  const lista = [];
  for (const [n, m] of momentos.entries()) {
    const frame = Math.min(composition.durationInFrames - 1, Math.round(m.t * FPS) + (m.extra ?? 0));
    const saida = `${pasta}/${String(n).padStart(3, "0")}.png`;
    await renderStill({ composition, serveUrl, output: saida, frame, scale: 0.5, inputProps: {} });
    lista.push(`${saida}\t${m.rotulo} · ${(frame / FPS).toFixed(1)} s`);
    process.stdout.write(`\r${id}: ${n + 1}/${momentos.length}`);
  }
  console.log();
  const r = spawnSync("node", ["ferramentas/python.mjs", "ferramentas/folha_contato.py", `out/qc/${id}.png`, ...lista], { stdio: "inherit" });
  if (r.status !== 0) process.exit(r.status ?? 1);
}

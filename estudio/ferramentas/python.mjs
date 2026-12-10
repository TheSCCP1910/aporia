#!/usr/bin/env node
// Roda um script Python com o ambiente .venv do estúdio, se existir.
// Uso: node ferramentas/python.mjs <script.py> [args...]
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";

const candidatos = [".venv/bin/python", ".venv/Scripts/python.exe", "python3", "python"];
const py = candidatos.find((c) => !c.includes("/") || existsSync(c));
const r = spawnSync(py, process.argv.slice(2), { stdio: "inherit" });
if (r.error) {
  console.error(`Não consegui rodar ${py}: ${r.error.message}. Veja "Instalação" no README.`);
  process.exit(1);
}
process.exit(r.status ?? 1);

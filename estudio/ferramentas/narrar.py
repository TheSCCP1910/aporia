#!/usr/bin/env python3
"""Gera a narração de um roteiro com o Kokoro TTS e a linha do tempo das cenas.

Uso:
    python ferramentas/narrar.py roteiros/<slug>.md [--voz pm_alex] [--velocidade 1.0]

Lê o roteiro (formato descrito em roteiros/MODELO.md) e escreve:
    public/videos/<slug>/narracao.wav   áudio completo, 24 kHz mono
    public/videos/<slug>/cenas.json     início, duração e frases de cada cena

O Remotion lê o cenas.json para saber quanto dura cada cena e quando
mostrar cada legenda. Nada de tempo é digitado à mão.
"""
from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
import yaml
from num2words import num2words

RAIZ = Path(__file__).resolve().parent.parent
TAXA = 24_000  # Kokoro gera áudio a 24 kHz
VOZES_PT = {"pm_alex", "pm_santa", "pf_dora"}


def ler_roteiro(caminho: Path) -> dict:
    texto = caminho.read_text(encoding="utf-8")
    m = re.match(r"^---\n(.*?)\n---\n(.*)$", texto, re.S)
    if not m:
        sys.exit(f"{caminho}: falta o cabeçalho YAML entre linhas '---'.")
    meta = yaml.safe_load(m.group(1)) or {}
    corpo = m.group(2)

    cenas = []
    # Cada cena começa com "## id | Componente" (o componente é opcional).
    blocos = re.split(r"^## +", corpo, flags=re.M)[1:]
    for bloco in blocos:
        cabecalho, _, resto = bloco.partition("\n")
        partes = [p.strip() for p in cabecalho.split("|")]
        cena_id = partes[0]
        componente = partes[1] if len(partes) > 1 and partes[1] else "Cartela"
        if not re.fullmatch(r"[a-z0-9-]+", cena_id):
            sys.exit(f"id de cena inválido: '{cena_id}' (use minúsculas, números e hífen)")
        notas, narracao, apartes = [], [], []
        for linha in resto.splitlines():
            s = linha.strip()
            if not s or s.startswith("<!--"):
                continue
            if s.startswith("!"):
                # Aparte: piada ou nota na tela, não narrada. "! [2] texto" = entra na 2ª frase.
                m = re.match(r"!\s*(?:\[(\d+)\])?\s*(.+)", s)
                apartes.append({"frase": int(m.group(1)) if m.group(1) else None, "texto": m.group(2).strip()})
            elif s.startswith(">"):
                notas.append(s.lstrip("> ").strip())
            else:
                narracao.append(s)
        cenas.append(
            {
                "id": cena_id,
                "componente": componente,
                "texto": " ".join(narracao),
                "notas": notas,
                "apartes": apartes,
            }
        )
    if not cenas:
        sys.exit("O roteiro não tem cenas (## id | Componente).")
    return {"meta": meta, "cenas": cenas}


def frases_de(texto: str) -> list[str]:
    # Corta em fim de frase sem quebrar abreviações comuns e números decimais.
    texto = re.sub(r"\s+", " ", texto).strip()
    if not texto:
        return []
    partes = re.split(r"(?<=[.!?…])\s+(?=[A-ZÁÉÍÓÚÂÊÔÃÕÇ0-9\"“(])", texto)
    return [p.strip() for p in partes if p.strip()]


def para_fala(frase: str) -> str:
    """Ajusta o que o TTS lê, sem mudar a legenda."""
    f = frase
    f = re.sub(r"\ba\.C\.", "antes de Cristo", f)
    f = re.sub(r"\bd\.C\.", "depois de Cristo", f)
    f = re.sub(r"\bséc\.", "século", f)
    f = re.sub(r"\bc\. ", "cerca de ", f)
    f = re.sub(r"(\d+)/(\d+)", r"\1 sobre \2", f)
    f = f.replace("≈", "aproximadamente ")
    f = f.replace("%", " por cento")
    # Números por extenso: o fonemizador lê "3,7" como "três, sete".
    f = re.sub(r"(?<=\d)\.(?=\d{3}\b)", "", f)  # 12.742 -> 12742
    f = re.sub(
        r"\d+(?:,\d+)?",
        lambda m: num2words(float(m.group().replace(",", ".")) if "," in m.group() else int(m.group()), lang="pt_BR"),
        f,
    )
    return f


def corrigir_espeak_caminho_com_acento() -> None:
    """O espeak-ng (DLL) não abre pastas com acento (ex.: C:\\Users\\Fulano de Bênças).
    Nesse caso copia os dados dele para uma pasta só com ASCII e aponta para lá."""
    import os
    import shutil

    import espeakng_loader

    origem = espeakng_loader.get_data_path()
    if origem.isascii():
        return
    destino = os.environ.get("ESPEAK_DATA_ASCII") or (
        os.path.join(os.environ.get("SystemDrive", "C:") + "\\", "uv", "espeak-ng-data")
        if os.name == "nt"
        else "/tmp/espeak-ng-data"
    )
    if not os.path.exists(os.path.join(destino, "phontab")):
        shutil.copytree(origem, destino, dirs_exist_ok=True)
    espeakng_loader.get_data_path = lambda: destino


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("roteiro", type=Path)
    ap.add_argument("--voz", help="voz Kokoro (pm_alex, pm_santa, pf_dora)")
    ap.add_argument("--velocidade", type=float)
    ap.add_argument("--pausa", type=float, help="silêncio entre cenas, em segundos")
    args = ap.parse_args()

    roteiro = ler_roteiro(args.roteiro)
    meta = roteiro["meta"]
    slug = meta.get("slug") or args.roteiro.stem
    voz = args.voz or meta.get("voz", "pm_alex")
    velocidade = args.velocidade or float(meta.get("velocidade", 1.0))
    pausa = args.pausa if args.pausa is not None else float(meta.get("pausa", 0.6))
    pausa_frase = float(meta.get("pausa_frase", 0.25))
    if voz not in VOZES_PT:
        print(f"Aviso: '{voz}' não é uma das vozes pt-BR conhecidas {sorted(VOZES_PT)}.")

    corrigir_espeak_caminho_com_acento()
    from kokoro import KPipeline  # import tardio: o --help funciona sem o modelo

    pipeline = KPipeline(lang_code="p", repo_id="hexgrad/Kokoro-82M")

    def sintetizar(frase: str) -> np.ndarray:
        pedacos = [
            np.asarray(audio, dtype=np.float32)
            for _, _, audio in pipeline(para_fala(frase), voice=voz, speed=velocidade, split_pattern=None)
            if audio is not None
        ]
        return np.concatenate(pedacos) if pedacos else np.zeros(0, dtype=np.float32)

    faixa: list[np.ndarray] = []
    t = 0.0
    cenas_saida = []
    for i, cena in enumerate(roteiro["cenas"]):
        inicio = t
        frases_saida = []
        for frase in frases_de(cena["texto"]):
            audio = sintetizar(frase)
            dur = len(audio) / TAXA
            frases_saida.append({"texto": frase, "inicio": round(t, 3), "fim": round(t + dur, 3)})
            faixa.append(audio)
            faixa.append(np.zeros(int(pausa_frase * TAXA), dtype=np.float32))
            t += dur + pausa_frase
            print(f"  [{cena['id']}] {dur:5.2f}s  {frase[:70]}")
        # Cena sem narração (ex.: cartela de fontes) dura o que o roteiro pedir.
        minimo = float(meta.get("duracao_minima_cena", 2.5))
        if t - inicio < minimo:
            extra = minimo - (t - inicio)
            faixa.append(np.zeros(int(extra * TAXA), dtype=np.float32))
            t += extra
        if i < len(roteiro["cenas"]) - 1:
            faixa.append(np.zeros(int(pausa * TAXA), dtype=np.float32))
            t += pausa
        # Tempo de cada aparte: início da frase indicada, ou o meio da cena.
        apartes_saida = []
        for a in cena["apartes"]:
            if a["frase"] and 1 <= a["frase"] <= len(frases_saida):
                inicio_ap = frases_saida[a["frase"] - 1]["inicio"]
            else:
                inicio_ap = inicio + (t - inicio) * 0.45
            apartes_saida.append({"texto": a["texto"], "inicio": round(inicio_ap, 3)})
        cenas_saida.append(
            {
                "id": cena["id"],
                "componente": cena["componente"],
                "inicio": round(inicio, 3),
                "duracao": round(t - inicio, 3),
                "texto": cena["texto"],
                "notas": cena["notas"],
                "frases": frases_saida,
                "apartes": apartes_saida,
            }
        )

    final = float(meta.get("respiro_final", 1.0))
    faixa.append(np.zeros(int(final * TAXA), dtype=np.float32))
    t += final

    destino = RAIZ / "public" / "videos" / slug
    destino.mkdir(parents=True, exist_ok=True)
    sf.write(destino / "narracao.wav", np.concatenate(faixa), TAXA, subtype="PCM_16")

    musica = next((f"videos/{slug}/{p.name}" for p in sorted(destino.glob("musica.*"))), None)
    dados = {
        "slug": slug,
        "titulo": meta.get("titulo", slug),
        "subtitulo": meta.get("subtitulo", ""),
        "voz": voz,
        "velocidade": velocidade,
        "duracao": round(t, 3),
        "audio": f"videos/{slug}/narracao.wav",
        "musica": musica,
        "volume_musica": float(meta.get("volume_musica", 0.12)),
        "fontes": meta.get("fontes", []) or [],
        "cenas": cenas_saida,
    }
    (destino / "cenas.json").write_text(json.dumps(dados, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"\nOK: {t:.1f}s de vídeo → {destino.relative_to(RAIZ)}/narracao.wav + cenas.json")
    if not musica:
        print("(sem trilha: coloque public/videos/%s/musica.mp3 e rode de novo para incluí-la)" % slug)


if __name__ == "__main__":
    main()

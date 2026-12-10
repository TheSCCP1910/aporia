#!/usr/bin/env python3
"""Copia os efeitos sonoros do canal para public/sons/ (WAV, nível igualado).

Fonte: SFX Kit by Wyzowl, via o pacote npm @fastmotion/sfx (sons em CC0 1.0:
uso livre, inclusive comercial, sem crédito). Rode depois de `npm install`:

    python ferramentas/sons.py

Os nomes da esquerda são os que o Remotion usa (<Som nome="..."/>). Para trocar
um som, mude o id da direita (a lista completa está em
node_modules/@fastmotion/sfx/sounds.json, com descrição e uso recomendado).
"""
from __future__ import annotations

import json
from pathlib import Path

import numpy as np
import soundfile as sf

RAIZ = Path(__file__).resolve().parent.parent
KIT = RAIZ / "node_modules" / "@fastmotion" / "sfx"
ALVO_LUFS = -20.0  # todos ficam no mesmo nível; o volume final é dado no Remotion

SONS = {
    "whoosh": "whoosh-fast-medium",  # transição comum
    "whoosh-forte": "whoosh-medium-hard",  # transição de impacto
    "zoom": "move-zoom-in",  # mergulho da câmera
    "pop": "pop-medium-in",  # aparte saltando na tela
    "batida": "impact-medium-firm",  # algo pousando
    "impacto": "boom-hit-strong",  # gancho, revelação
    "carimbo": "impact-heavy-hard",  # carimbo, veredito
    "marca-texto": "writing-highlighter",
    "caneta": "writing-marker-draw",
    "contador": "data-countup-medium",
    "numero": "data-number-land",
    "brilho": "shimmer-medium-soft",
    "digitar": "keyboard-typing-quick-short",
    "festa": "celebration-popper",
    "subida": "riser-1s-soft",
    "fiasco": "notification-failure-deflate",
    # ritmo de short: viradas a cada 3-4 s
    "relogio": "time-clock-fast",  # contagem regressiva, "chuta aí"
    "acerto": "notification-success-ding-ding",  # resposta revelada
    "ding": "tone-ding-mid",  # destaque leve
    "glitch": "digital-glitch-clear",  # corte seco, "pausa"
    "swipe": "swipe-fast-firm",  # elemento passando rápido
    "tambor": "cinematic-drum-big",  # revelação grande
    "faisca": "shimmer-short-sparkle",  # figurinha aparecendo
    "clique": "click-button-medium",  # botão, cursor
    "alerta": "notification-attention-clear",  # atenção, plot twist
}


def main() -> None:
    if not KIT.exists():
        raise SystemExit("Falta node_modules/@fastmotion/sfx. Rode `npm install` antes.")
    catalogo = {s["id"]: s for s in json.loads((KIT / "sounds.json").read_text())["sounds"]}
    destino = RAIZ / "public" / "sons"
    destino.mkdir(parents=True, exist_ok=True)
    for nome, sid in SONS.items():
        s = catalogo[sid]
        audio, sr = sf.read(KIT / s["file"], dtype="float32")
        if audio.ndim > 1:
            audio = audio.mean(axis=1)
        ganho = 10 ** ((ALVO_LUFS - float(s["level"]["lufs"])) / 20)
        audio = np.clip(audio * ganho, -0.98, 0.98)
        sf.write(destino / f"{nome}.wav", audio, sr, subtype="PCM_16")
    (destino / "CREDITOS.txt").write_text(
        "Efeitos sonoros: SFX Kit by Wyzowl (https://github.com/wyzowl/sfx-kit), CC0 1.0.\n"
        "Uso livre, inclusive comercial, sem obrigação de crédito.\n"
        + "\n".join(f"{n}.wav <- {i}" for n, i in SONS.items())
        + "\n",
        encoding="utf-8",
    )
    print(f"OK: {len(SONS)} efeitos em public/sons/")


if __name__ == "__main__":
    main()

#!/usr/bin/env python3
"""Confere a narração pronta: o Whisper ouve cada frase do narracao.wav e compara com o roteiro.

Uso:
    python ferramentas/ouvir.py <slug>

Mostra, frase por frase, o que foi ouvido, os erros e a duração. Frases com erro
ou com tempo estranho (rápido ou lento demais para o tamanho) saem marcadas com "??".
Para regravar uma frase: npm run narrar -- roteiros/<slug>.md --refazer "trecho da frase"
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from narrar import RAIZ, no_ambiente_do_chatterbox, para_fala  # noqa: E402


def main() -> None:
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    no_ambiente_do_chatterbox()  # o Whisper mora no .venv-chatterbox
    import numpy as np
    import soundfile as sf

    from motores_voz import TAXA, Ouvinte

    slug = sys.argv[1]
    pasta = RAIZ / "public" / "videos" / slug
    dados = json.loads((pasta / "cenas.json").read_text(encoding="utf-8"))
    audio, sr = sf.read(pasta / "narracao.wav", dtype="float32")
    assert sr == TAXA
    ouvinte = Ouvinte()
    suspeitas = 0
    for c in dados["cenas"]:
        for f in c["frases"]:
            trecho = audio[int(f["inicio"] * sr) : int(f["fim"] * sr)]
            erros, ouvido, _ = ouvinte.erros(np.asarray(trecho), para_fala(f["texto"]))
            dur = f["fim"] - f["inicio"]
            palavras = max(1, len(f["texto"].split()))
            ritmo = palavras / dur  # palavras por segundo; fala corrida fica entre ~2 e ~4,5
            ruim = erros > 0 or ritmo > 5 or ritmo < 1.2
            suspeitas += ruim
            print(f"{'??' if ruim else 'ok'} [{c['id']}] {dur:4.1f}s {ritmo:3.1f} p/s | {f['texto']}")
            if ruim:
                print(f"      ouvi: {ouvido}  ({erros} erro(s))")
    print(f"\n{suspeitas} frase(s) para ouvir.")


if __name__ == "__main__":
    main()

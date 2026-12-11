#!/usr/bin/env python3
"""Compõe a trilha de um vídeo, 100% por código.

Uso:
    python ferramentas/trilha.py <slug> [--bpm 104] [--semente 7] [--estilo curioso|misterio|solene]
    python ferramentas/trilha.py <slug> --partes "gancho:misterio:7,cap1:curioso,bruno:solene:3"

Com --partes (vídeos longos), cada trecho começa na cena indicada e tem estilo e
semente próprios, com transição suave entre eles: 20 minutos do mesmo laço cansam,
e cena séria pede trilha séria. Os parâmetros ficam no cenas.json.

A trilha tem a duração exata do vídeo (lida do cenas.json), com introdução,
duas seções que se alternam e final. Como é sintetizada aqui, não tem dono
além do canal: sem Content ID, sem licença a pagar.

Instrumentos: pizzicato (Karplus-Strong), marimba, baixo, palmas, bumbo e
chocalho. O volume é baixo de propósito; o Remotion ainda abaixa a trilha
enquanto o narrador fala.
"""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

import numpy as np
import soundfile as sf

RAIZ = Path(__file__).resolve().parent.parent
SR = 44_100

# Progressões (graus em semitons a partir da tônica) e escalas por estilo.
ESTILOS = {
    # vi-IV-I-V em dó maior: leve, curioso, "aula divertida"
    "curioso": {"tonica": 60, "acordes": [[9, 12, 16], [5, 9, 12], [0, 4, 7], [7, 11, 14]], "escala": [0, 2, 4, 7, 9, 12, 14, 16]},
    # i-VI-III-VII em ré menor: mistério com balanço
    "misterio": {"tonica": 62, "acordes": [[0, 3, 7], [-4, 0, 3], [3, 7, 10], [-2, 2, 5]], "escala": [0, 3, 5, 7, 10, 12, 15]},
    # i-VI-iv-V em lá menor, mais lento, sem bateria, com colchão de cordas: cenas sérias
    "solene": {"tonica": 57, "acordes": [[0, 3, 7], [-4, 0, 3], [5, 8, 12], [7, 11, 14]], "escala": [0, 2, 3, 7, 8, 12],
               "calmo": True, "andamento": 0.7, "nivel": 0.75},
}


def hz(midi: float) -> float:
    return 440.0 * 2 ** ((midi - 69) / 12)


def envelope(n: int, ataque: float, queda: float) -> np.ndarray:
    t = np.arange(n) / SR
    a = np.clip(t / max(ataque, 1e-4), 0, 1)
    return a * np.exp(-t / queda)


def pizzicato(freq: float, dur: float, rng: np.random.Generator) -> np.ndarray:
    """Corda pinçada (Karplus-Strong)."""
    n = int(dur * SR)
    periodo = max(2, int(SR / freq))
    buf = rng.uniform(-1, 1, periodo)
    saida = np.empty(n)
    for i in range(n):
        saida[i] = buf[i % periodo]
        buf[i % periodo] = 0.5 * (buf[i % periodo] + buf[(i + 1) % periodo]) * 0.994
    return saida * envelope(n, 0.002, dur * 0.6)


def marimba(freq: float, dur: float) -> np.ndarray:
    n = int(dur * SR)
    t = np.arange(n) / SR
    corpo = np.sin(2 * np.pi * freq * t) + 0.25 * np.sin(2 * np.pi * freq * 4 * t) * np.exp(-t / 0.03)
    return corpo * envelope(n, 0.003, 0.18)


def baixo(freq: float, dur: float) -> np.ndarray:
    n = int(dur * SR)
    t = np.arange(n) / SR
    s = np.sin(2 * np.pi * freq * t) + 0.3 * np.sin(2 * np.pi * freq * 2 * t)
    return np.tanh(1.6 * s) * envelope(n, 0.005, 0.35)


def colchao(freq: float, dur: float) -> np.ndarray:
    """Pad suave: senoides levemente desafinadas, ataque e saída lentos."""
    n = int(dur * SR)
    t = np.arange(n) / SR
    s = sum(np.sin(2 * np.pi * freq * (1 + d) * t) for d in (-0.004, 0.0, 0.004)) / 3
    s += 0.25 * np.sin(2 * np.pi * freq * 2 * t)
    env = np.clip(t / 0.7, 0, 1) * np.clip((dur - t) / 0.9, 0, 1)
    return s * env


def bumbo() -> np.ndarray:
    n = int(0.35 * SR)
    t = np.arange(n) / SR
    f = 50 + 90 * np.exp(-t / 0.04)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.12)


def ruido_filtrado(n: int, rng: np.random.Generator, corte: float, passa_alta: bool) -> np.ndarray:
    r = rng.uniform(-1, 1, n)
    espectro = np.fft.rfft(r)
    freqs = np.fft.rfftfreq(n, 1 / SR)
    mascara = (freqs > corte) if passa_alta else (freqs < corte)
    return np.fft.irfft(espectro * mascara, n)


def palma(rng: np.random.Generator) -> np.ndarray:
    n = int(0.18 * SR)
    r = ruido_filtrado(n, rng, 900, True)
    t = np.arange(n) / SR
    # três batidinhas quase juntas: soa como palma, não como caixa
    env = sum(np.exp(-np.clip(t - d, 0, None) / 0.012) * (t >= d) for d in (0, 0.008, 0.017))
    return r * env * 0.6


def chocalho(rng: np.random.Generator) -> np.ndarray:
    n = int(0.06 * SR)
    return ruido_filtrado(n, rng, 6000, True) * envelope(n, 0.004, 0.02)


def colocar(faixa: np.ndarray, som: np.ndarray, inicio: float, ganho: float) -> None:
    i = int(inicio * SR)
    if i >= len(faixa):
        return
    fim = min(len(faixa), i + len(som))
    faixa[i:fim] += som[: fim - i] * ganho


def compor(duracao: float, bpm: float, semente: int, estilo: str) -> np.ndarray:
    rng = np.random.default_rng(semente)
    cfg = ESTILOS[estilo]
    tonica, acordes, escala = cfg["tonica"], cfg["acordes"], cfg["escala"]
    calmo = cfg.get("calmo", False)
    batida = 60 / (bpm * cfg.get("andamento", 1.0))
    compasso = 4 * batida
    total = int((duracao + 0.5) * SR)
    faixa = np.zeros(total)

    # Dois motivos de melodia (colcheias; None = pausa). Gerados com a semente e repetidos:
    # repetição é o que torna uma melodia "grudenta".
    def motivo() -> list[int | None]:
        notas: list[int | None] = []
        for i in range(8):
            if i in (3, 7) and rng.random() < 0.6:
                notas.append(None)
            else:
                notas.append(int(rng.integers(0, len(escala))))
        return notas

    motivos = [motivo(), motivo()]
    cache: dict[tuple, np.ndarray] = {}

    def nota(tipo: str, midi: float, dur: float) -> np.ndarray:
        chave = (tipo, round(midi, 2), round(dur, 3))
        if chave not in cache:
            f = hz(midi)
            cache[chave] = (pizzicato(f, dur, rng) if tipo == "pz" else marimba(f, dur) if tipo == "ma"
                            else colchao(f, dur) if tipo == "cx" else baixo(f, dur))
        return cache[chave]

    k, p, c = bumbo(), palma(rng), chocalho(rng)
    n_compassos = int(np.ceil(duracao / compasso))
    for b in range(n_compassos):
        t0 = b * compasso
        acorde = acordes[b % len(acordes)]
        secao = (b // 8) % 2  # alterna seções A e B a cada 8 compassos
        intro = b < 2
        fim = b >= n_compassos - 1
        if calmo:
            # colchão com o acorde inteiro, arpejo em semínimas, baixo longo, melodia rara
            for g in acorde:
                colocar(faixa, nota("cx", tonica + g, compasso + 0.6), t0, 0.22)
            for i in range(4):
                colocar(faixa, nota("ma", tonica + acorde[i % 3] + 12, 0.6), t0 + i * batida, 0.10)
            colocar(faixa, nota("bx", tonica - 24 + acorde[0], compasso * 0.95), t0, 0.18)
            if not intro and not fim and secao == 1 and b % 2 == 0:
                for i, g in enumerate(motivos[0][:4]):
                    if g is not None:
                        colocar(faixa, nota("pz", tonica + 12 + escala[g], 0.8), t0 + i * batida, 0.18)
            continue
        # marimba: arpejo em colcheias
        for i in range(8):
            grau = acorde[i % 3] + (12 if i in (3, 7) else 0)
            colocar(faixa, nota("ma", tonica + grau, 0.4), t0 + i * batida / 2, 0.16)
        if intro:
            continue
        # baixo: tônica do acorde com salto de oitava
        for i, oit in enumerate((0, 0, 12, 0)):
            colocar(faixa, nota("bx", tonica - 24 + acorde[0] + oit, batida * 0.9), t0 + i * batida, 0.32)
        # bateria leve
        if not fim:
            for i in range(4):
                if i in (0, 2) or (secao == 1 and i == 3 and b % 2):
                    colocar(faixa, k, t0 + i * batida, 0.55)
                if i in (1, 3):
                    colocar(faixa, p, t0 + i * batida, 0.35)
            for i in range(16):
                colocar(faixa, c, t0 + i * batida / 4, 0.10 if i % 2 else 0.16)
        # melodia em pizzicato (só na seção A, e na B uma oitava acima, metade das vezes)
        if secao == 0 or b % 2 == 0:
            m = motivos[(b // 2) % 2]
            for i, g in enumerate(m):
                if g is None:
                    continue
                altura = tonica + 12 + escala[g] + (12 if secao == 1 else 0)
                colocar(faixa, nota("pz", altura, 0.5), t0 + i * batida / 2, 0.30)

    # final: acorde de tônica sustentado e fade-out
    fade = int(2.0 * SR)
    faixa[-fade:] *= np.linspace(1, 0, fade)
    faixa[: int(0.3 * SR)] *= np.linspace(0, 1, int(0.3 * SR))
    pico = np.max(np.abs(faixa)) or 1
    return (faixa / pico * 0.8).astype(np.float32)


def compor_partes(dados: dict, partes: list[dict], bpm: float) -> np.ndarray:
    """Um trecho por parte (começa na cena indicada), com volume igualado e transição de 1,5 s."""
    inicio_de = {c["id"]: float(c["inicio"]) for c in dados["cenas"]}
    duracao = float(dados["duracao"])
    for p in partes:
        if p["cena"] not in inicio_de:
            sys.exit(f"--partes: cena desconhecida '{p['cena']}'")
    marcos = sorted(([0.0 if i == 0 else inicio_de[p["cena"]], p] for i, p in enumerate(partes)), key=lambda m: m[0])
    xf = 1.5
    faixa = np.zeros(int((duracao + 0.5) * SR))
    for k, (ini, p) in enumerate(marcos):
        fim = marcos[k + 1][0] if k + 1 < len(marcos) else duracao
        ultimo = k + 1 == len(marcos)
        trecho = compor(fim - ini + (0 if ultimo else xf), p.get("bpm", bpm), p["semente"], p["estilo"]).astype(np.float64)
        rms = np.sqrt(np.mean(trecho**2)) or 1
        trecho *= 0.16 * ESTILOS[p["estilo"]].get("nivel", 1.0) / rms
        if k:
            n = int(xf * SR)
            trecho[:n] *= np.linspace(0, 1, n)
        colocar(faixa, trecho, ini, 1.0)
    pico = np.max(np.abs(faixa)) or 1
    return (faixa * min(1.0, 0.9 / pico)).astype(np.float32)


def ler_partes(texto: str, semente: int) -> list[dict]:
    partes = []
    for item in filter(None, (x.strip() for x in texto.split(","))):
        campos = item.split(":")
        if len(campos) < 2 or campos[1] not in ESTILOS:
            sys.exit(f"--partes: use cena:estilo[:semente], estilos {sorted(ESTILOS)} (recebi '{item}')")
        partes.append({"cena": campos[0], "estilo": campos[1], "semente": int(campos[2]) if len(campos) > 2 else semente})
    return partes


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("slug", nargs="?")
    ap.add_argument("--bpm", type=float, help="padrão: o último usado neste vídeo, ou 104")
    ap.add_argument("--semente", type=int, help="mude para ouvir outra melodia (padrão: a última, ou 7)")
    ap.add_argument("--estilo", choices=sorted(ESTILOS), help="padrão: o último usado, ou curioso")
    ap.add_argument("--partes", help='trilha por trechos: "cena:estilo[:semente],..." (a 1ª parte começa em 0); "" volta a uma só')
    args = ap.parse_args()
    if not args.slug:
        sys.exit("Informe o slug do vídeo.")
    pasta = RAIZ / "public" / "videos" / args.slug
    cenas = pasta / "cenas.json"
    if not cenas.exists():
        sys.exit(f"Falta {cenas.relative_to(RAIZ)}. Rode a narração antes (npm run narrar).")
    dados = json.loads(cenas.read_text(encoding="utf-8"))
    # os parâmetros ficam no cenas.json: a trilha pode ser refeita igual (o .wav não vai para o git)
    antes = dados.get("trilha") or {}
    args.bpm = args.bpm or antes.get("bpm", 104)
    args.semente = args.semente if args.semente is not None else antes.get("semente", 7)
    args.estilo = args.estilo or antes.get("estilo", "curioso")
    partes = ler_partes(args.partes, args.semente) if args.partes is not None else antes.get("partes")
    if partes:
        audio = compor_partes(dados, partes, args.bpm)
    else:
        audio = compor(float(dados["duracao"]), args.bpm, args.semente, args.estilo)
    sf.write(pasta / "musica.wav", audio, SR, subtype="PCM_16")
    dados["musica"] = f"videos/{args.slug}/musica.wav"
    dados["trilha"] = {"estilo": args.estilo, "bpm": args.bpm, "semente": args.semente}
    if partes:
        dados["trilha"]["partes"] = partes
    dados.setdefault("volume_musica", 0.12)
    cenas.write_text(json.dumps(dados, ensure_ascii=False, indent=2), encoding="utf-8")
    resumo = f"{len(partes)} partes" if partes else f"{args.estilo}, semente {args.semente}"
    print(f"OK: trilha de {dados['duracao']:.1f}s ({resumo}, {args.bpm:.0f} bpm) → {pasta.relative_to(RAIZ)}/musica.wav")


if __name__ == "__main__":
    main()

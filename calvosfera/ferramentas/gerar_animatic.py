#!/usr/bin/env python3
"""Gera um animatic (vídeo-rascunho) e legendas .srt a partir dos roteiros.

Uso:
    python3 ferramentas/gerar_animatic.py [--saida DIR] [--wpm 150]

Requisitos: Python 3, Pillow, ffmpeg no PATH.

Cada cena (### ...) dos arquivos em roteiros/ vira uma ou mais cartelas
com a narração ao centro e as indicações de VISUAL e SOM/MEME no rodapé.
A duração de cada cartela segue a velocidade de leitura da narração.
"""
from __future__ import annotations

import argparse
import random
import re
import shutil
import subprocess
import sys
import tempfile
from dataclasses import dataclass, field
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

RAIZ = Path(__file__).resolve().parent.parent
ROTEIROS = RAIZ / "roteiros"
W, H = 1280, 720
FONTES_DIR = Path("/usr/share/fonts/truetype/dejavu")


def fonte(nome: str, tam: int) -> ImageFont.FreeTypeFont:
    # Itálico/negrito ausentes caem para a serifa regular (mantém acentos).
    for cand in (FONTES_DIR / nome, Path(nome), FONTES_DIR / "DejaVuSerif.ttf"):
        if cand.exists():
            return ImageFont.truetype(str(cand), tam)
    return ImageFont.load_default(size=tam)


SERIF = "DejaVuSerif.ttf"
SERIF_B = "DejaVuSerif-Bold.ttf"
SERIF_I = "DejaVuSerif-Italic.ttf"
MONO = "DejaVuSansMono.ttf"

DOURADO = (214, 178, 102)
CREME = (238, 228, 205)
AMBAR = (200, 150, 80)
CINZA = (150, 140, 125)
VERMELHO = (190, 30, 30)


@dataclass
class Cena:
    codigo: str
    titulo: str
    campos: dict[str, str] = field(default_factory=dict)


@dataclass
class Capitulo:
    titulo: str
    periodo: str
    cenas: list[Cena]


CAMPO_RE = re.compile(r"^\*\*(Visual|Narração|Som/Meme|Selo):\*\*\s*(.*)$")


def ler_capitulo(caminho: Path) -> Capitulo:
    titulo, periodo, cenas = "", "", []
    atual: Cena | None = None
    campo: str | None = None
    for linha in caminho.read_text(encoding="utf-8").splitlines():
        if linha.startswith("# "):
            titulo = linha[2:].strip()
        elif not periodo and re.fullmatch(r"\*[^*].*\*", linha.strip()):
            periodo = linha.strip().strip("*")
        elif linha.startswith("### "):
            cab = linha[4:].strip()
            cod, _, tit = cab.partition("—")
            atual = Cena(cod.strip(), tit.strip())
            cenas.append(atual)
            campo = None
        elif linha.startswith("## "):
            atual, campo = None, None  # seção de fontes: ignorada
        elif atual is not None:
            m = CAMPO_RE.match(linha)
            if m:
                campo = m.group(1)
                atual.campos[campo] = m.group(2).strip()
            elif campo and linha.strip():
                atual.campos[campo] += " " + linha.strip()
    return Capitulo(titulo, periodo, cenas)


def limpar_md(txt: str) -> str:
    txt = re.sub(r"\*\*(.+?)\*\*", r"\1", txt)
    txt = re.sub(r"\*(.+?)\*", r"\1", txt)
    txt = re.sub(r"`(.+?)`", r"\1", txt)
    return txt


def quebrar(draw: ImageDraw.ImageDraw, texto: str, f, largura: int) -> list[str]:
    linhas, atual = [], ""
    for palavra in texto.split():
        teste = f"{atual} {palavra}".strip()
        if draw.textlength(teste, font=f) <= largura:
            atual = teste
        else:
            if atual:
                linhas.append(atual)
            atual = palavra
    if atual:
        linhas.append(atual)
    return linhas


def dividir_narracao(texto: str, max_palavras: int = 48) -> list[str]:
    frases = re.split(r"(?<=[.!?])\s+", texto.strip())
    blocos, atual = [], []
    for fr in frases:
        if atual and len(" ".join(atual + [fr]).split()) > max_palavras:
            blocos.append(" ".join(atual))
            atual = []
        atual.append(fr)
    if atual:
        blocos.append(" ".join(atual))
    return blocos


_FUNDO: Image.Image | None = None


def fundo() -> Image.Image:
    """Fundo sépia escuro com vinheta e granulação (gerado uma vez)."""
    global _FUNDO
    if _FUNDO is None:
        rnd = random.Random(1910)
        img = Image.new("RGB", (W, H), (28, 22, 16))
        grao = Image.effect_noise((W, H), 18).convert("L")
        sepia = Image.merge("RGB", (grao.point(lambda v: v * 0.35 + 10),
                                    grao.point(lambda v: v * 0.28 + 8),
                                    grao.point(lambda v: v * 0.20 + 5)))
        img = Image.blend(img, sepia, 0.5)
        vinheta = Image.new("L", (W, H), 0)
        d = ImageDraw.Draw(vinheta)
        d.ellipse((-W * 0.15, -H * 0.25, W * 1.15, H * 1.25), fill=255)
        vinheta = vinheta.filter(ImageFilter.GaussianBlur(160))
        img = Image.composite(img, Image.new("RGB", (W, H), (6, 4, 3)), vinheta)
        d = ImageDraw.Draw(img)
        for _ in range(10):  # arranhões de película
            x = rnd.randint(0, W)
            d.line((x, 0, x + rnd.randint(-8, 8), H), fill=(44, 36, 28), width=1)
        _FUNDO = img
    return _FUNDO.copy()


def carimbo(img: Image.Image, texto: str) -> None:
    f = fonte(SERIF_B, 26)
    tmp = Image.new("RGBA", (360, 80), (0, 0, 0, 0))
    d = ImageDraw.Draw(tmp)
    d.rectangle((4, 4, 355, 75), outline=VERMELHO + (230,), width=4)
    tw = d.textlength(texto, font=f)
    d.text(((360 - tw) / 2, 22), texto, font=f, fill=VERMELHO + (230,))
    tmp = tmp.rotate(8, expand=True, resample=Image.BICUBIC)
    img.paste(tmp, (W - tmp.width - 30, 30), tmp)


def cartela_capitulo(cap: Capitulo) -> Image.Image:
    img = fundo()
    d = ImageDraw.Draw(img)
    rotulo, _, nome = cap.titulo.partition("—")
    for txt, f, cor, y in ((rotulo.strip().upper(), fonte(SERIF, 34), DOURADO, 250),
                           (nome.strip(), fonte(SERIF_B, 60), CREME, 310),
                           (cap.periodo, fonte(SERIF_I, 28), CINZA, 410)):
        tw = d.textlength(txt, font=f)
        d.text(((W - tw) / 2, y), txt, font=f, fill=cor)
    d.line((W / 2 - 160, 395, W / 2 + 160, 395), fill=DOURADO, width=2)
    return img


def cartela_cena(cap: Capitulo, cena: Cena, narr: str, parte: str) -> Image.Image:
    img = fundo()
    d = ImageDraw.Draw(img)
    d.text((40, 30), f"{cap.titulo}  ·  {cena.codigo} {cena.titulo}{parte}",
           font=fonte(SERIF_I, 20), fill=DOURADO)
    if cena.campos.get("Selo"):
        carimbo(img, cena.campos["Selo"])

    # Narração ao centro, reduzindo a fonte até caber
    area_h = 400
    for tam in (40, 36, 33, 30, 27):
        f = fonte(SERIF, tam)
        linhas = quebrar(d, narr, f, W - 200)
        alt = len(linhas) * int(tam * 1.4)
        if alt <= area_h:
            break
    y = 110 + (area_h - alt) / 2
    for ln in linhas:
        tw = d.textlength(ln, font=f)
        d.text(((W - tw) / 2 + 2, y + 2), ln, font=f, fill=(0, 0, 0))
        d.text(((W - tw) / 2, y), ln, font=f, fill=CREME)
        y += int(tam * 1.4)

    # Rodapé de direção
    d.line((40, 560, W - 40, 560), fill=(90, 75, 55), width=1)
    fm = fonte(MONO, 15)
    y = 572
    for rot, chave in (("VISUAL", "Visual"), ("SOM/MEME", "Som/Meme")):
        txt = limpar_md(cena.campos.get(chave, ""))
        if not txt:
            continue
        linhas = quebrar(d, f"{rot}: {txt}", fm, W - 80)
        if len(linhas) > 3:
            linhas = linhas[:3]
            linhas[-1] = linhas[-1].rstrip(" .,;") + " …"
        for ln in linhas:
            d.text((40, y), ln, font=fm, fill=AMBAR if rot == "VISUAL" else CINZA)
            y += 20
        y += 6
    return img


def ts(seg: float) -> str:
    ms = int(round(seg * 1000))
    h, ms = divmod(ms, 3_600_000)
    m, ms = divmod(ms, 60_000)
    s, ms = divmod(ms, 1000)
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--saida", type=Path, default=RAIZ / "saida")
    ap.add_argument("--wpm", type=float, default=150.0, help="palavras por minuto")
    ap.add_argument("--cartela", type=float, default=4.0, help="segundos por cartela de capítulo")
    args = ap.parse_args()

    if not shutil.which("ffmpeg"):
        print("ffmpeg não encontrado no PATH.", file=sys.stderr)
        return 1

    capitulos = [ler_capitulo(p) for p in sorted(ROTEIROS.glob("*.md"))]
    args.saida.mkdir(parents=True, exist_ok=True)
    pps = args.wpm / 60.0

    with tempfile.TemporaryDirectory() as tmp:
        tmp = Path(tmp)
        lista, srt, t, n = [], [], 0.0, 0
        for cap in capitulos:
            quadros = [(cartela_capitulo(cap), args.cartela, None)]
            for cena in cap.cenas:
                narr = limpar_md(cena.campos.get("Narração", ""))
                blocos = dividir_narracao(narr)
                for i, bloco in enumerate(blocos):
                    parte = f" ({i + 1}/{len(blocos)})" if len(blocos) > 1 else ""
                    dur = max(3.5, len(bloco.split()) / pps + 0.8)
                    quadros.append((cartela_cena(cap, cena, bloco, parte), dur, bloco))
            for img, dur, legenda in quadros:
                n += 1
                arq = tmp / f"q{n:04d}.png"
                img.save(arq)
                lista.append(f"file '{arq}'\nduration {dur:.3f}")
                if legenda:
                    srt.append(f"{len(srt) + 1}\n{ts(t)} --> {ts(t + dur - 0.3)}\n{legenda}\n")
                t += dur
        lista.append(f"file '{tmp / f'q{n:04d}.png'}'")  # exigência do concat demuxer
        (tmp / "lista.txt").write_text("\n".join(lista), encoding="utf-8")

        video = args.saida / "calvosfera-animatic.mp4"
        cmd = ["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0",
               "-i", str(tmp / "lista.txt"),
               "-f", "lavfi", "-i", "anullsrc=channel_layout=stereo:sample_rate=48000",
               "-shortest", "-vf", "fps=24,format=yuv420p",
               "-c:v", "libx264", "-tune", "stillimage", "-crf", "28",
               "-c:a", "aac", "-b:a", "64k", "-movflags", "+faststart", str(video)]
        subprocess.run(cmd, check=True)

    (args.saida / "calvosfera-narracao.srt").write_text("\n".join(srt), encoding="utf-8")
    print(f"{video}  ({t / 60:.1f} min, {n} cartelas)")
    print(args.saida / "calvosfera-narracao.srt")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

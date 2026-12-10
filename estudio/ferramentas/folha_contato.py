#!/usr/bin/env python3
"""Monta uma folha de contato a partir de stills.

Uso: python ferramentas/folha_contato.py <saida.png> "<arquivo.png>\t<rótulo>" ...
Chamado pelo ferramentas/conferir.mjs.
"""
import math
import sys

from PIL import Image, ImageDraw, ImageFont


def main() -> None:
    saida, itens = sys.argv[1], [a.split("\t", 1) for a in sys.argv[2:]]
    fotos = [(Image.open(p).convert("RGB"), r) for p, r in itens]
    w, h = fotos[0][0].size
    escala = 480 / max(w, h)
    tw, th = int(w * escala), int(h * escala)
    colunas = 6 if w > h else 8
    linhas = math.ceil(len(fotos) / colunas)
    faixa = 26
    folha = Image.new("RGB", (colunas * tw, linhas * (th + faixa)), "#111")
    desenho = ImageDraw.Draw(folha)
    try:
        fonte = ImageFont.truetype("DejaVuSans.ttf", 16)
    except OSError:
        fonte = ImageFont.load_default()
    for i, (foto, rotulo) in enumerate(fotos):
        x, y = (i % colunas) * tw, (i // colunas) * (th + faixa)
        folha.paste(foto.resize((tw, th)), (x, y))
        desenho.text((x + 6, y + th + 4), rotulo, fill="#eee", font=fonte)
    folha.save(saida)
    print(f"Folha de contato: {saida}")


if __name__ == "__main__":
    main()

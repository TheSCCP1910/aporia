#!/usr/bin/env python3
"""Extrai os contornos dos símbolos musicais da fonte Bravura (SMuFL) e grava
js/glyphs.js com caminhos SVG em unidades de "espaço de pauta" (eixo y para baixo).

Uso:
    pip install fonttools
    npm pack @vexflow-fonts/bravura && tar xzf vexflow-fonts-bravura-*.tgz
    python3 tools/gerar_glifos.py package/bravura.otf package/metadata.json

A Bravura é da Steinberg Media Technologies, sob a SIL Open Font License 1.1
(ver licencas/Bravura-OFL.txt). Os contornos extraídos continuam sob a OFL.
Os nomes dos glifos seguem o SMuFL; o ponto de código de cada um é confirmado
comparando a caixa delimitadora do contorno com a que o metadata.json declara.
"""
import json
import sys
from pathlib import Path

from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

# Nome SMuFL -> ponto de código esperado (conferido abaixo pela caixa delimitadora).
GLIFOS = {
    "gClef": 0xE050, "gClef8vb": 0xE052, "cClef": 0xE05C, "fClef": 0xE062,
    "noteheadWhole": 0xE0A2, "noteheadHalf": 0xE0A3, "noteheadBlack": 0xE0A4,
    "flag8thUp": 0xE240, "flag8thDown": 0xE241, "flag16thUp": 0xE242, "flag16thDown": 0xE243,
    "restWhole": 0xE4E3, "restHalf": 0xE4E4, "restQuarter": 0xE4E5, "rest8th": 0xE4E6, "rest16th": 0xE4E7,
    "accidentalFlat": 0xE260, "accidentalNatural": 0xE261, "accidentalSharp": 0xE262,
    "augmentationDot": 0xE1E7, "brace": 0xE000, "fermataAbove": 0xE4C0,
    "timeSigCommon": 0xE08A, "timeSigCutCommon": 0xE08B,
    **{f"timeSig{i}": 0xE080 + i for i in range(10)},
}
# Glifos de canto gregoriano: o ponto de código é procurado pela caixa delimitadora.
CANTO = [
    "chantPunctum", "chantPunctumVirga", "chantPunctumInclinatum", "chantPodatusLower",
    "chantPodatusUpper", "chantCclef", "chantFclef", "chantDivisioMinima", "chantDivisioMaior",
    "chantDivisioMaxima", "chantDivisioFinalis", "chantCustosStemUpPosMiddle",
    "chantCustosStemDownPosMiddle", "chantAugmentum", "chantEpisema", "medRenFlatSoftB",
]

ESPACO = 250.0  # unidades da fonte por espaço de pauta (1000 UPM / 4)


def caixa(glyphset, nome):
    pen = BoundsPen(glyphset)
    glyphset[nome].draw(pen)
    return pen.bounds


def confere(b, meta):
    if b is None or meta is None:
        return False
    sw, ne = meta["bBoxSW"], meta["bBoxNE"]
    alvo = (sw[0], sw[1], ne[0], ne[1])
    return all(abs(x / ESPACO - y) < 0.01 for x, y in zip(b, alvo))


def caminho(glyphset, nome):
    pen = SVGPathPen(glyphset, ntos=lambda v: f"{v:.3f}".rstrip("0").rstrip("."))
    tpen = TransformPen(pen, (1 / ESPACO, 0, 0, -1 / ESPACO, 0, 0))
    glyphset[nome].draw(tpen)
    return pen.getCommands()


def main(otf, metadata, saida):
    fonte = TTFont(otf)
    meta = json.loads(Path(metadata).read_text())
    caixas = meta["glyphBBoxes"]
    cmap = fonte.getBestCmap()
    gs = fonte.getGlyphSet()

    resolvidos = {}
    for nome, cp in GLIFOS.items():
        g = cmap[cp]
        if not confere(caixa(gs, g), caixas.get(nome)):
            sys.exit(f"Caixa de {nome} (U+{cp:04X}) não confere com o metadata")
        resolvidos[nome] = g
    for nome in CANTO:
        candidatos = [cmap[cp] for cp in range(0xE800, 0xEA80)
                      if cp in cmap and confere(caixa(gs, cmap[cp]), caixas.get(nome))]
        if not candidatos:
            sys.exit(f"Não achei {nome}")
        resolvidos[nome] = candidatos[0]

    largura = meta["glyphAdvanceWidths"]
    dados = {}
    for nome, g in resolvidos.items():
        b = caixa(gs, g)
        dados[nome] = {
            "d": caminho(gs, g),
            "w": round(largura.get(nome, (b[2]) / ESPACO), 3),
            "b": [round(b[0] / ESPACO, 3), round(-b[3] / ESPACO, 3),
                  round(b[2] / ESPACO, 3), round(-b[1] / ESPACO, 3)],
        }
    anc = meta["glyphsWithAnchors"]
    ancoras = {k: anc[k] for k in ("noteheadBlack", "noteheadHalf", "flag8thUp", "flag8thDown",
                                    "flag16thUp", "flag16thDown") if k in anc}
    js = ("/* Gerado por tools/gerar_glifos.py a partir da fonte Bravura (Steinberg, SIL OFL 1.1).\n"
          "   Coordenadas em espaços de pauta; y cresce para baixo. Não edite à mão. */\n"
          "window.PV = window.PV || {};\n"
          f"PV.GLYPHS = {json.dumps(dados, separators=(',', ':'))};\n"
          f"PV.ANCHORS = {json.dumps(ancoras, separators=(',', ':'))};\n"
          f"PV.ENGRAVING = {json.dumps(meta['engravingDefaults'], separators=(',', ':'))};\n")
    Path(saida).write_text(js)
    print(f"{len(dados)} glifos -> {saida} ({len(js) // 1024} KB)")


if __name__ == "__main__":
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    raiz = Path(__file__).resolve().parent.parent
    main(sys.argv[1], sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else raiz / "js" / "glyphs.js")

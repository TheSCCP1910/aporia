// Legendas queimadas, palavra a palavra: blocos curtos e a palavra falada em amarelo.
// O tempo de cada palavra é estimado dentro da frase (proporcional ao número de letras,
// com folga para vírgulas), a partir das frases cronometradas do cenas.json.
import React, { useMemo } from "react";
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { DadosVideo } from "../tipos";
import { cores, fontes, useLayout } from "./tema";

type PalavraT = { texto: string; inicio: number; fim: number };
type Bloco = { palavras: PalavraT[]; inicio: number; fim: number };

const peso = (p: string) => p.replace(/[^\p{L}\p{N}]/gu, "").length + 2 + (/[,;:]$/.test(p) ? 4 : 0) + (/[.?!…]$/.test(p) ? 6 : 0);

const blocosDe = (dados: DadosVideo, maxPalavras: number): Bloco[] => {
  const blocos: Bloco[] = [];
  for (const cena of dados.cenas) {
    for (const frase of cena.frases) {
      const ps = frase.texto.split(/\s+/).filter(Boolean);
      const total = ps.reduce((s, p) => s + peso(p), 0);
      let t = frase.inicio;
      const tempos: PalavraT[] = ps.map((p) => {
        const d = ((frase.fim - frase.inicio) * peso(p)) / total;
        const w = { texto: p, inicio: t, fim: t + d };
        t += d;
        return w;
      });
      // quebra em blocos curtos, preferindo cortar depois de pontuação
      let atual: PalavraT[] = [];
      for (const w of tempos) {
        atual.push(w);
        if (atual.length >= maxPalavras || (/[,;:.?!…]$/.test(w.texto) && atual.length >= 2)) {
          blocos.push({ palavras: atual, inicio: atual[0].inicio, fim: atual[atual.length - 1].fim });
          atual = [];
        }
      }
      if (atual.length) blocos.push({ palavras: atual, inicio: atual[0].inicio, fim: atual[atual.length - 1].fim });
    }
  }
  return blocos;
};

export const Legenda: React.FC<{ dados: DadosVideo }> = ({ dados }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { u, vertical } = useLayout();
  const blocos = useMemo(() => blocosDe(dados, vertical ? 3 : 5), [dados, vertical]);
  const t = frame / fps;
  const atual = blocos.find((b) => t >= b.inicio && t < b.fim + 0.15);
  if (!atual) return null;
  const entrada = spring({ frame: frame - atual.inicio * fps, fps, config: { damping: 12, stiffness: 260, mass: 0.5 } });
  return (
    <AbsoluteFill
      style={{
        justifyContent: "flex-end",
        alignItems: "center",
        paddingBottom: (vertical ? 470 : 80) * u,
        paddingLeft: 70 * u,
        paddingRight: 70 * u,
      }}
    >
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: `0 ${(vertical ? 30 : 22) * u}px`,
          transform: `scale(${0.85 + 0.15 * entrada})`,
          fontFamily: fontes.texto,
          fontWeight: 600,
          fontSize: (vertical ? 76 : 54) * u,
          lineHeight: 1.15,
          textTransform: vertical ? "uppercase" : "none",
        }}
      >
        {atual.palavras.map((w, i) => {
          const falando = t >= w.inicio && t < w.fim + 0.05;
          const jaFalou = t >= w.fim;
          return (
            <span
              key={i}
              style={{
                display: "inline-block",
                color: falando ? cores.destaque : jaFalou ? "#ffffff" : "rgba(255,255,255,0.9)",
                transform: `scale(${falando ? 1.06 : 1})`,
                WebkitTextStroke: `${(vertical ? 9 : 7) * u}px #0b0a14`,
                paintOrder: "stroke fill",
                textShadow: `0 ${5 * u}px ${12 * u}px rgba(0,0,0,0.45)`,
              }}
            >
              {w.texto}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// Legendas queimadas no vídeo, a partir das frases cronometradas do cenas.json.
// O Kokoro não dá tempo por palavra em português, então cada frase é cortada
// em blocos curtos e o tempo é repartido pelo número de letras.
import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import type { DadosVideo } from "../tipos";
import { cores, fontes, useLayout } from "./tema";

type Bloco = { texto: string; inicio: number; fim: number };

const blocosDe = (dados: DadosVideo, maxPalavras: number): Bloco[] => {
  const blocos: Bloco[] = [];
  for (const cena of dados.cenas) {
    for (const frase of cena.frases) {
      const palavras = frase.texto.split(/\s+/);
      const n = Math.ceil(palavras.length / maxPalavras);
      const porBloco = Math.ceil(palavras.length / n); // blocos de tamanho parecido
      const partes: string[] = [];
      for (let i = 0; i < palavras.length; i += porBloco) {
        partes.push(palavras.slice(i, i + porBloco).join(" "));
      }
      const total = partes.reduce((s, p) => s + p.length, 0);
      let t = frase.inicio;
      for (const p of partes) {
        const d = ((frase.fim - frase.inicio) * p.length) / total;
        blocos.push({ texto: p, inicio: t, fim: t + d });
        t += d;
      }
    }
  }
  return blocos;
};

export const Legenda: React.FC<{ dados: DadosVideo }> = ({ dados }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { u, vertical } = useLayout();
  const blocos = useMemo(() => blocosDe(dados, vertical ? 5 : 9), [dados, vertical]);
  const t = frame / fps;
  const atual = blocos.find((b) => t >= b.inicio && t < b.fim);
  if (!atual) return null;
  return (
    <AbsoluteFill
      style={{
        justifyContent: "flex-end",
        alignItems: "center",
        paddingBottom: (vertical ? 420 : 90) * u,
        paddingLeft: 80 * u,
        paddingRight: 80 * u,
      }}
    >
      <div
        style={{
          fontFamily: fontes.texto,
          fontWeight: 600,
          fontSize: (vertical ? 58 : 44) * u,
          lineHeight: 1.25,
          color: cores.pergaminho,
          textAlign: "center",
          background: "rgba(5, 7, 15, 0.72)",
          padding: `${12 * u}px ${26 * u}px`,
          borderRadius: 14 * u,
        }}
      >
        {atual.texto}
      </div>
    </AbsoluteFill>
  );
};

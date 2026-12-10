// Utilidades de cena reaproveitáveis em qualquer vídeo.
import React from "react";
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { falaDaCena, type Cena } from "../tipos";
import { Personagem, type Expressao, type Pose, type Visual } from "./Personagem";
import { cores, fontes, useLayout } from "./tema";

// 0 → 1 a partir de um instante (segundos, relativo à cena).
export const useAparece = (segundos: number) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - segundos * fps, fps, config: { damping: 200 } });
};

// Palco que encaixa um desenho de proporção fixa em 16:9 e em 9:16.
// (x0, y0) recortam o desenho. comPersonagem reserva espaço para o personagem do canto.
export const Palco: React.FC<{
  largura: number;
  altura: number;
  x0?: number;
  y0?: number;
  comPersonagem?: boolean;
  children: React.ReactNode;
}> = ({ largura, altura, x0 = 0, y0 = 0, comPersonagem = false, children }) => {
  const { u, width, height, vertical } = useLayout();
  const reservaV = comPersonagem ? 430 : 0;
  const reservaH = comPersonagem ? 380 : 0;
  const w = width - (vertical ? 100 : 160 + reservaH) * u;
  const h = vertical ? height - (900 + reservaV) * u : height - 320 * u;
  const escala = Math.min(w / largura, h / altura);
  return (
    <AbsoluteFill
      style={{
        alignItems: "center",
        justifyContent: "center",
        paddingTop: vertical ? 120 * u : 0,
        paddingBottom: vertical ? (480 + reservaV) * u : 0,
        paddingLeft: vertical ? 0 : reservaH * u,
      }}
    >
      <svg width={largura * escala} height={altura * escala} viewBox={`${x0} ${y0} ${largura} ${altura}`} style={{ overflow: "visible" }}>
        {children}
      </svg>
    </AbsoluteFill>
  );
};

// Personagem no canto de uma cena de diagrama: embaixo à esquerda no 16:9,
// acima da legenda e centralizado no 9:16. A boca acompanha a narração.
export const PersonagemNoCanto: React.FC<{
  cena: Cena;
  visual: Visual;
  poses?: { t: number; valor: Pose }[];
  expressoes?: { t: number; valor: Expressao }[];
  olhar?: number;
  falando?: boolean;
  soHorizontal?: boolean; // some no 9:16 quando o diagrama precisa da tela toda
}> = ({ cena, visual, poses, expressoes, olhar = 1, falando = false, soHorizontal = false }) => {
  const { u, width, height, vertical } = useLayout();
  if (soHorizontal && vertical) return null;
  const altura = (vertical ? 420 : 560) * u;
  const x = vertical ? width / 2 : 230 * u;
  const y = vertical ? height - 470 * u : height - 40 * u;
  return (
    <AbsoluteFill>
      <svg width={width} height={height}>
        <Personagem
          visual={visual}
          altura={altura}
          x={x}
          y={y}
          poses={poses}
          expressoes={expressoes}
          olhar={olhar}
          fala={falando ? falaDaCena(cena) : []}
          semente={cena.id}
        />
      </svg>
    </AbsoluteFill>
  );
};

// Rótulo de cena no topo (o "do que estamos falando agora").
export const Rotulo: React.FC<{ texto: string; opacidade?: number }> = ({ texto, opacidade = 1 }) => {
  const { u, vertical } = useLayout();
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: (vertical ? 170 : 70) * u }}>
      <div
        style={{
          fontFamily: fontes.titulo,
          fontWeight: 600,
          fontSize: (vertical ? 66 : 62) * u,
          color: cores.pergaminho,
          opacity: opacidade,
          textAlign: "center",
          padding: `0 ${80 * u}px`,
          textShadow: `0 ${4 * u}px ${18 * u}px rgba(0,0,0,0.5)`,
        }}
      >
        {texto}
      </div>
    </AbsoluteFill>
  );
};

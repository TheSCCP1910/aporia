// Peças visuais comuns a todos os vídeos do canal.
import React, { useMemo } from "react";
import {
  AbsoluteFill,
  interpolate,
  random,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import type { PropsCena } from "../tipos";
import { cores, fontes, useLayout } from "./tema";

// Céu noturno com estrelas fixas (sementes determinísticas: render reproduzível).
export const Fundo: React.FC<{ estrelas?: number }> = ({ estrelas = 140 }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const pontos = useMemo(
    () =>
      new Array(estrelas).fill(0).map((_, i) => ({
        x: random(`x${i}`) * width,
        y: random(`y${i}`) * height,
        r: 0.6 + random(`r${i}`) * 1.8,
        fase: random(`f${i}`) * Math.PI * 2,
      })),
    [estrelas, width, height],
  );
  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(180deg, ${cores.noite} 0%, ${cores.noiteClara} 70%, #3a2a55 100%)`,
      }}
    >
      <svg width={width} height={height}>
        {pontos.map((p, i) => (
          <circle
            key={i}
            cx={p.x}
            cy={p.y}
            r={p.r}
            fill={cores.pergaminho}
            opacity={0.25 + 0.35 * (0.5 + 0.5 * Math.sin(frame / 25 + p.fase))}
          />
        ))}
      </svg>
    </AbsoluteFill>
  );
};

// Entrada suave padrão (0 → 1).
export const useEntrada = (atrasoFrames = 0) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - atrasoFrames, fps, config: { damping: 200 } });
};

// Desvanece no fim da cena para emendar com a próxima.
// Com as transições do Video.tsx, a saída é quase um corte: o fade é curtíssimo.
export const useSaida = (duracaoSegundos: number, fadeSegundos = 0.05) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fim = duracaoSegundos * fps;
  return interpolate(frame, [fim - fadeSegundos * fps, fim], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
};

export const Lua: React.FC<{ raio: number; brilho?: number }> = ({ raio, brilho = 1 }) => (
  <svg width={raio * 2} height={raio * 2} style={{ overflow: "visible" }}>
    <defs>
      <radialGradient id={`lua-${raio}`} cx="40%" cy="35%" r="70%">
        <stop offset="0%" stopColor="#f4f2ea" />
        <stop offset="100%" stopColor="#9c9a92" />
      </radialGradient>
    </defs>
    <circle
      cx={raio}
      cy={raio}
      r={raio}
      fill={`url(#lua-${raio})`}
      style={{ filter: `drop-shadow(0 0 ${raio * 0.35 * brilho}px rgba(236,220,180,0.45))` }}
    />
    {[
      [0.62, 0.4, 0.16],
      [0.38, 0.62, 0.11],
      [0.55, 0.7, 0.08],
      [0.32, 0.35, 0.07],
    ].map(([x, y, r], i) => (
      <circle key={i} cx={raio * 2 * x} cy={raio * 2 * y} r={raio * r} fill="rgba(90,88,80,0.28)" />
    ))}
  </svg>
);

// Cartela de título: componente "Titulo" no roteiro.
export const Titulo: React.FC<PropsCena> = ({ cena, dados }) => {
  const { u, vertical } = useLayout();
  const lua = useEntrada(0);
  const texto = useEntrada(12);
  const saida = useSaida(cena.duracao);
  return (
    <AbsoluteFill style={{ opacity: saida }}>
      <Fundo />
      <AbsoluteFill
        style={{
          flexDirection: vertical ? "column" : "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 70 * u,
          padding: 100 * u,
        }}
      >
        <div style={{ transform: `scale(${0.85 + 0.15 * lua})`, opacity: lua }}>
          <Lua raio={(vertical ? 220 : 190) * u} />
        </div>
        <div
          style={{
            maxWidth: (vertical ? 900 : 1000) * u,
            opacity: texto,
            transform: `translateY(${(1 - texto) * 30 * u}px)`,
            textAlign: vertical ? "center" : "left",
          }}
        >
          <div style={{ fontFamily: fontes.titulo, fontSize: 92 * u, lineHeight: 1.05, color: cores.pergaminho, fontWeight: 600 }}>
            {dados.titulo}
          </div>
          {dados.subtitulo ? (
            <div style={{ fontFamily: fontes.texto, fontSize: 36 * u, color: cores.ouro, marginTop: 28 * u, letterSpacing: 2 * u }}>
              {dados.subtitulo}
            </div>
          ) : null}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// Cena genérica: a narração em destaque. É o padrão quando o roteiro não
// diz o componente, e serve de rascunho até a cena ganhar animação própria.
export const Cartela: React.FC<PropsCena> = ({ cena }) => {
  const { u } = useLayout();
  const e = useEntrada(0);
  const saida = useSaida(cena.duracao);
  return (
    <AbsoluteFill style={{ opacity: saida }}>
      <Fundo />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", padding: 120 * u }}>
        <div
          style={{
            fontFamily: fontes.titulo,
            fontSize: 64 * u,
            lineHeight: 1.25,
            color: cores.pergaminho,
            textAlign: "center",
            opacity: e,
          }}
        >
          {cena.texto || cena.notas.join(" ")}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// Cartela de fontes: lista o campo "fontes" do roteiro.
export const Fontes: React.FC<PropsCena> = ({ cena, dados }) => {
  const { u } = useLayout();
  const saida = useSaida(cena.duracao, 0.6);
  return (
    <AbsoluteFill style={{ opacity: saida }}>
      <Fundo estrelas={60} />
      <AbsoluteFill style={{ justifyContent: "center", padding: 120 * u }}>
        <div style={{ fontFamily: fontes.titulo, fontSize: 72 * u, color: cores.ouro, marginBottom: 40 * u }}>Fontes</div>
        {dados.fontes.map((f, i) => (
          <FonteItem key={i} texto={f} atraso={6 + i * 6} />
        ))}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const FonteItem: React.FC<{ texto: string; atraso: number }> = ({ texto, atraso }) => {
  const { u } = useLayout();
  const e = useEntrada(atraso);
  return (
    <div
      style={{
        fontFamily: fontes.texto,
        fontSize: 34 * u,
        lineHeight: 1.4,
        color: cores.pergaminho,
        opacity: e,
        marginBottom: 22 * u,
        borderLeft: `${4 * u}px solid ${cores.ouro}`,
        paddingLeft: 24 * u,
      }}
    >
      {texto}
    </div>
  );
};

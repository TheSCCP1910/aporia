// Aparte: a piada ou o comentário que aparece na tela sem ser narrado.
// Entra com um "pop", fica alguns segundos e sai. Vem das linhas "!" do roteiro.
import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { Cena } from "../tipos";
import { Som } from "./efeitos";
import { cores, fontes, useLayout } from "./tema";

const DURACAO = 3.4; // segundos na tela

export const Apartes: React.FC<{ cena: Cena }> = ({ cena }) => {
  return (
    <>
      {cena.apartes.map((a, i) => (
        <React.Fragment key={i}>
          <UmAparte texto={a.texto} inicio={a.inicio - cena.inicio} indice={i} />
          <Som nome="pop" em={a.inicio - cena.inicio} volume={0.4} />
        </React.Fragment>
      ))}
    </>
  );
};

const UmAparte: React.FC<{ texto: string; inicio: number; indice: number }> = ({ texto, inicio, indice }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { u, vertical } = useLayout();
  const f = frame - inicio * fps;
  if (f < 0 || f > DURACAO * fps) return null;
  const pop = spring({ frame: f, fps, config: { damping: 9, stiffness: 160 } });
  const saida = interpolate(f, [(DURACAO - 0.3) * fps, DURACAO * fps], [1, 0], { extrapolateLeft: "clamp" });
  const giro = (indice % 2 ? 2.5 : -2.5) + Math.sin(f / 9) * 0.6;
  return (
    <AbsoluteFill
      style={{
        alignItems: vertical ? "center" : "flex-end",
        justifyContent: "flex-start",
        paddingTop: (vertical ? 300 : 170) * u,
        paddingRight: vertical ? 0 : 80 * u,
      }}
    >
      <div
        style={{
          maxWidth: (vertical ? 860 : 620) * u,
          transform: `scale(${pop}) rotate(${giro}deg)`,
          opacity: saida,
          background: cores.destaque,
          color: "#1a1424",
          fontFamily: fontes.texto,
          fontWeight: 600,
          fontSize: (vertical ? 46 : 36) * u,
          lineHeight: 1.25,
          padding: `${16 * u}px ${26 * u}px`,
          borderRadius: 10 * u,
          boxShadow: `${6 * u}px ${8 * u}px 0 rgba(0,0,0,0.35)`,
        }}
      >
        {texto}
      </div>
    </AbsoluteFill>
  );
};

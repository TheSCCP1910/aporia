// Cenários em camadas, vetor plano: céu em degradê, relevo e arquitetura em silhueta.
import React, { useMemo } from "react";
import { AbsoluteFill, random, useCurrentFrame, useVideoConfig } from "remotion";

export type TipoCenario = "noite-mar" | "crepusculo" | "interior";

const ceus: Record<TipoCenario, [string, string, string]> = {
  "noite-mar": ["#0d1230", "#2a2560", "#6b4a7a"],
  crepusculo: ["#1e2350", "#7a3f6b", "#f0a35e"],
  interior: ["#3a2a22", "#5a4032", "#7a5840"],
};

// Desenha em 1920×1080 e recorta pelo centro no 9:16 (xMidYMax slice).
export const Cenario: React.FC<{ tipo: TipoCenario; lua?: boolean; children?: React.ReactNode }> = ({ tipo, lua = true, children }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const [c1, c2, c3] = ceus[tipo];
  const estrelas = useMemo(
    () => new Array(90).fill(0).map((_, i) => ({ x: random(`cx${i}`) * 1920, y: random(`cy${i}`) * 600, r: 0.8 + random(`cr${i}`) * 2 })),
    [],
  );
  if (tipo === "interior") {
    return (
      <AbsoluteFill>
        <svg width={width} height={height} viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMax slice">
          <rect width={1920} height={1080} fill={c2} />
          <rect y={760} width={1920} height={320} fill={c1} />
          {/* janela com a Lua */}
          <rect x={1440} y={170} width={340} height={420} rx={170} fill="#141a3a" stroke={c3} strokeWidth={24} />
          <circle cx={1610} cy={330} r={64} fill="#e8e4d8" />
          {/* colunas da parede */}
          {[180, 620, 1340].map((x) => (
            <rect key={x} x={x} y={80} width={70} height={680} fill={c3} opacity={0.5} />
          ))}
          {children}
        </svg>
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill>
      <svg width={width} height={height} viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMax slice">
        <defs>
          <linearGradient id={`ceu-${tipo}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={c1} />
            <stop offset="60%" stopColor={c2} />
            <stop offset="100%" stopColor={c3} />
          </linearGradient>
        </defs>
        <rect width={1920} height={1080} fill={`url(#ceu-${tipo})`} />
        {estrelas.map((s, i) => (
          <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#fff" opacity={0.35 + 0.3 * Math.sin(frame / 20 + i)} />
        ))}
        {lua ? (
          <g>
            <circle cx={1480} cy={230} r={110} fill="#efeadc" style={{ filter: "drop-shadow(0 0 40px rgba(255,240,210,0.6))" }} />
            <circle cx={1450} cy={200} r={18} fill="#d6d0c0" />
            <circle cx={1515} cy={260} r={26} fill="#d6d0c0" />
          </g>
        ) : null}
        {/* mar */}
        <rect y={720} width={1920} height={360} fill="#1b2a52" />
        {[0, 1, 2, 3].map((i) => (
          <path
            key={i}
            d={`M${-200 + ((frame * 0.6 + i * 500) % 2400)} ${760 + i * 40} h220`}
            stroke="#3a5490"
            strokeWidth={4}
            strokeLinecap="round"
            opacity={0.6}
          />
        ))}
        {/* colinas e templo em silhueta */}
        <path d="M0 760 Q300 600 620 700 Q900 780 1100 760 L1100 1080 L0 1080Z" fill="#2c2448" />
        <g fill="#3a2f58">
          <rect x={230} y={560} width={320} height={22} />
          <path d="M220 560 L390 500 L560 560Z" />
          {[250, 310, 370, 430, 490].map((x) => (
            <rect key={x} x={x} y={582} width={24} height={120} />
          ))}
          <rect x={220} y={700} width={340} height={20} />
        </g>
        <path d="M0 860 Q500 800 1000 850 Q1500 900 1920 830 L1920 1080 L0 1080Z" fill="#41355e" />
        {children}
      </svg>
    </AbsoluteFill>
  );
};

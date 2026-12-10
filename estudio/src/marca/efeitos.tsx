// Efeitos de "impacto" do canal: som sincronizado, entradas que batem na tela,
// marca-texto, círculo de caneta, contador, texto gigante e carimbo.
// Regra: nada entra com fade lento. Entra batendo (1.15 → 0.97 → 1).
import { Audio } from "@remotion/media";
import React from "react";
import { AbsoluteFill, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { cores, fontes, useLayout } from "./tema";

export type NomeSom =
  | "whoosh"
  | "whoosh-forte"
  | "zoom"
  | "pop"
  | "batida"
  | "impacto"
  | "carimbo"
  | "marca-texto"
  | "caneta"
  | "contador"
  | "numero"
  | "brilho"
  | "digitar"
  | "festa"
  | "subida"
  | "fiasco"
  | "relogio"
  | "acerto"
  | "ding"
  | "glitch"
  | "swipe"
  | "tambor"
  | "faisca"
  | "clique"
  | "alerta";

// Um efeito sonoro em `em` segundos (relativo à cena). Volume baixo: fica sob a voz.
export const Som: React.FC<{ nome: NomeSom; em: number; volume?: number }> = ({ nome, em, volume = 0.45 }) => {
  const { fps } = useVideoConfig();
  return (
    <Sequence from={Math.max(0, Math.round(em * fps))} layout="none" name={`som:${nome}`}>
      <Audio src={staticFile(`sons/${nome}.wav`)} volume={volume} />
    </Sequence>
  );
};

// Entrada com batida: devolve escala (com overshoot) e opacidade (corte seco).
export const useBatida = (segundos: number) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f = frame - segundos * fps;
  const s = spring({ frame: f, fps, config: { damping: 9, stiffness: 220, mass: 0.6 } });
  return { escala: f < 0 ? 0 : interpolate(s, [0, 1], [1.35, 1]), opacidade: f < 0 ? 0 : 1, p: s };
};

// Texto gigante que bate na tela palavra por palavra (gancho, revelações).
export const TextoImpacto: React.FC<{
  palavras: { texto: string; em: number; destaque?: boolean }[];
  tamanho?: number;
  topo?: number;
}> = ({ palavras, tamanho = 130, topo }) => {
  const { u, vertical } = useLayout();
  return (
    <AbsoluteFill
      style={{
        alignItems: "center",
        justifyContent: topo === undefined ? "center" : "flex-start",
        paddingTop: topo !== undefined ? topo * u : 0,
        paddingLeft: 70 * u,
        paddingRight: 70 * u,
      }}
    >
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: `${10 * u}px ${28 * u}px`, maxWidth: (vertical ? 980 : 1700) * u }}>
        {palavras.map((p, i) => (
          <Palavra key={i} {...p} tamanho={(vertical ? 1.05 : 1) * tamanho} />
        ))}
      </div>
    </AbsoluteFill>
  );
};

const Palavra: React.FC<{ texto: string; em: number; destaque?: boolean; tamanho: number }> = ({ texto, em, destaque, tamanho }) => {
  const { u } = useLayout();
  const b = useBatida(em);
  return (
    <span
      style={{
        display: "inline-block",
        transform: `scale(${b.escala}) rotate(${destaque ? -2 : 0}deg)`,
        opacity: b.opacidade,
        fontFamily: fontes.titulo,
        fontWeight: 600,
        fontSize: tamanho * u,
        lineHeight: 1,
        color: destaque ? "#1a1424" : cores.pergaminho,
        background: destaque ? cores.destaque : "transparent",
        padding: destaque ? `${4 * u}px ${18 * u}px ${12 * u}px` : 0,
        borderRadius: 8 * u,
        textTransform: "uppercase",
        WebkitTextStroke: destaque ? undefined : `${3 * u}px rgba(10,8,24,0.9)`,
        paintOrder: "stroke fill",
        textShadow: destaque ? `${6 * u}px ${8 * u}px 0 rgba(0,0,0,0.35)` : `0 ${8 * u}px ${30 * u}px rgba(0,0,0,0.55)`,
      }}
    >
      {texto}
    </span>
  );
};

// Marca-texto amarelo varrendo da esquerda para a direita atrás do conteúdo.
export const MarcaTexto: React.FC<{ em: number; duracao?: number; children: React.ReactNode; cor?: string }> = ({
  em,
  duracao = 0.35,
  children,
  cor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = interpolate(frame, [em * fps, (em + duracao) * fps], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <span style={{ position: "relative", display: "inline-block" }}>
      <span
        style={{
          position: "absolute",
          left: "-4%",
          top: "18%",
          height: "72%",
          width: `${108 * p}%`,
          background: cor ?? cores.destaque,
          opacity: 0.85,
          borderRadius: 6,
          transform: "rotate(-1.5deg)",
        }}
      />
      <span style={{ position: "relative" }}>{children}</span>
    </span>
  );
};

// Círculo de caneta vermelha desenhado na hora (SVG, coordenadas do desenho onde for usado).
export const CirculoCaneta: React.FC<{ cx: number; cy: number; rx: number; ry: number; em: number; espessura?: number }> = ({
  cx,
  cy,
  rx,
  ry,
  em,
  espessura = 7,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = interpolate(frame, [em * fps, (em + 0.45) * fps], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  // elipse "à mão": um pouco mais de uma volta, com o fim passando do começo
  const pontos: string[] = [];
  const voltas = 1.12;
  for (let i = 0; i <= 60; i++) {
    const a = -Math.PI / 2 + (i / 60) * Math.PI * 2 * voltas;
    const r = 1 + 0.05 * Math.sin(i * 0.7);
    pontos.push(`${cx + Math.cos(a) * rx * r},${cy + Math.sin(a) * ry * r}`);
  }
  const comprimento = 2 * Math.PI * Math.max(rx, ry) * voltas * 1.1;
  return (
    <polyline
      points={pontos.join(" ")}
      fill="none"
      stroke={cores.caneta}
      strokeWidth={espessura}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeDasharray={comprimento}
      strokeDashoffset={comprimento * (1 - p)}
      opacity={p > 0 ? 0.95 : 0}
    />
  );
};

// Número que sobe contando até o valor final (formato brasileiro).
export const Contador: React.FC<{ de?: number; ate: number; em: number; duracao?: number; casas?: number; sufixo?: string; estilo?: React.CSSProperties }> = ({
  de = 0,
  ate,
  em,
  duracao = 1.1,
  casas = 0,
  sufixo = "",
  estilo,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = interpolate(frame, [em * fps, (em + duracao) * fps], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const suave = 1 - Math.pow(1 - p, 3);
  const v = de + (ate - de) * suave;
  const fim = useBatida(em + duracao);
  return (
    <span style={{ display: "inline-block", transform: `scale(${p >= 1 ? fim.escala : 1})`, ...estilo }}>
      {v.toFixed(casas).replace(".", ",")}
      {sufixo}
    </span>
  );
};

// Carimbo vermelho batendo na tela (veredito, ironia).
export const Carimbo: React.FC<{ texto: string; em: number; giro?: number }> = ({ texto, em, giro = -12 }) => {
  const { u } = useLayout();
  const b = useBatida(em);
  return (
    <div
      style={{
        transform: `scale(${b.escala * 1.0}) rotate(${giro}deg)`,
        opacity: b.opacidade * 0.92,
        border: `${8 * u}px solid ${cores.caneta}`,
        color: cores.caneta,
        fontFamily: fontes.texto,
        fontWeight: 600,
        fontSize: 74 * u,
        letterSpacing: 4 * u,
        padding: `${6 * u}px ${28 * u}px`,
        borderRadius: 12 * u,
        background: "rgba(255,255,255,0.06)",
        textTransform: "uppercase",
      }}
    >
      {texto}
    </div>
  );
};

// Vinheta escura nas bordas: concentra o olhar no centro.
export const Vinheta: React.FC = () => (
  <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 100%)", pointerEvents: "none" }} />
);

// Etiqueta que bate na tela: palavra-chave, piada visual, chamada.
// cor: "destaque" (amarelo), "caneta" (vermelho), "escuro" (fundo noite, texto claro).
export const Etiqueta: React.FC<{
  texto: React.ReactNode;
  em: number;
  cor?: "destaque" | "caneta" | "escuro";
  tamanho?: number;
  giro?: number;
  estilo?: React.CSSProperties;
}> = ({ texto, em, cor = "destaque", tamanho = 52, giro = -2, estilo }) => {
  const { u } = useLayout();
  const b = useBatida(em);
  const fundo = cor === "destaque" ? cores.destaque : cor === "caneta" ? cores.caneta : "rgba(10, 8, 24, 0.86)";
  const tinta = cor === "destaque" ? "#1a1424" : cor === "caneta" ? "#fff" : cores.pergaminho;
  return (
    <div
      style={{
        display: "inline-block",
        transform: `scale(${b.escala}) rotate(${giro}deg)`,
        opacity: b.opacidade,
        background: fundo,
        color: tinta,
        fontFamily: fontes.texto,
        fontWeight: 600,
        fontSize: tamanho * u,
        lineHeight: 1.15,
        padding: `${12 * u}px ${26 * u}px`,
        borderRadius: 10 * u,
        boxShadow: `${6 * u}px ${8 * u}px 0 rgba(0,0,0,0.35)`,
        border: cor === "escuro" ? `${3 * u}px solid ${cores.ouro}` : undefined,
        ...estilo,
      }}
    >
      {texto}
    </div>
  );
};

// Tremor de câmera curto (impacto). Devolve um transform para envolver a cena.
export const useTremor = (em: number, intensidade = 14, duracao = 0.35) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { u } = useLayout();
  const f = frame - em * fps;
  if (f < 0 || f > duracao * fps) return "none";
  const k = (1 - f / (duracao * fps)) * intensidade * u;
  return `translate(${Math.sin(f * 2.7) * k}px, ${Math.cos(f * 3.1) * k}px)`;
};

// "Soco" de câmera: zoom rápido de ~6% que volta em 0,3 s, nas palavras de impacto.
export const useSoco = (tempos: number[], forca = 0.06) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  let escala = 1;
  for (const t of tempos) {
    const f = frame - t * fps;
    if (f >= 0 && f < 0.3 * fps) escala += forca * Math.sin((f / (0.3 * fps)) * Math.PI);
  }
  return escala;
};

// Envolve a cena inteira com os socos de câmera.
export const Soco: React.FC<{ tempos: number[]; forca?: number; children: React.ReactNode }> = ({ tempos, forca, children }) => {
  const escala = useSoco(tempos, forca);
  return <AbsoluteFill style={{ transform: `scale(${escala})` }}>{children}</AbsoluteFill>;
};

// Figurinha: um adesivo que salta na tela, gira de leve e fica balançando.
export type TipoFigurinha = "estrela" | "interrogacao" | "exclamacao" | "raio" | "lua";
export const Figurinha: React.FC<{ tipo: TipoFigurinha; em: number; x: number; y: number; tamanho?: number; giro?: number }> = ({
  tipo,
  em,
  x,
  y,
  tamanho = 120,
  giro = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { u } = useLayout();
  const b = useBatida(em);
  const balanco = Math.sin((frame - em * fps) / 7) * 6;
  const t = tamanho * u;
  const branco = "#fff";
  const desenho: Record<TipoFigurinha, React.ReactNode> = {
    estrela: <path d="M50 6 L62 38 L96 38 L68 58 L79 92 L50 71 L21 92 L32 58 L4 38 L38 38 Z" fill={cores.destaque} stroke={branco} strokeWidth={6} strokeLinejoin="round" />,
    raio: <path d="M58 4 L18 56 H46 L38 96 L82 40 H54 Z" fill={cores.destaque} stroke={branco} strokeWidth={6} strokeLinejoin="round" />,
    lua: (
      <>
        <circle cx={50} cy={50} r={42} fill={cores.lua} stroke={branco} strokeWidth={6} />
        <circle cx={38} cy={40} r={8} fill="#bdb9ae" />
        <circle cx={62} cy={62} r={11} fill="#bdb9ae" />
      </>
    ),
    interrogacao: (
      <>
        <circle cx={50} cy={50} r={44} fill={cores.caneta} stroke={branco} strokeWidth={6} />
        <text x={50} y={72} textAnchor="middle" fontFamily={fontes.texto} fontWeight={600} fontSize={64} fill={branco}>
          ?
        </text>
      </>
    ),
    exclamacao: (
      <>
        <circle cx={50} cy={50} r={44} fill={cores.caneta} stroke={branco} strokeWidth={6} />
        <text x={50} y={72} textAnchor="middle" fontFamily={fontes.texto} fontWeight={600} fontSize={64} fill={branco}>
          !
        </text>
      </>
    ),
  };
  return (
    <div
      style={{
        position: "absolute",
        left: x * u - t / 2,
        top: y * u - t / 2,
        width: t,
        height: t,
        opacity: b.opacidade,
        transform: `scale(${b.escala}) rotate(${giro + balanco * b.p}deg)`,
        filter: `drop-shadow(${4 * u}px ${6 * u}px 0 rgba(0,0,0,0.35))`,
      }}
    >
      <svg width={t} height={t} viewBox="0 0 100 100" style={{ overflow: "visible" }}>
        {desenho[tipo]}
      </svg>
    </div>
  );
};

// Contagem regressiva 3-2-1 num anel que se esvazia (o "chuta aí").
export const ContagemRegressiva: React.FC<{ de: number; ate: number; tamanho?: number }> = ({ de, ate, tamanho = 220 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { u } = useLayout();
  const s = frame / fps;
  if (s < de || s > ate + 0.15) return null;
  const p = Math.min(1, (s - de) / (ate - de));
  const n = Math.max(1, 3 - Math.floor(p * 3));
  const t = tamanho * u;
  const r = 42;
  const volta = 2 * Math.PI * r;
  const pulso = 1 + 0.08 * Math.max(0, 1 - ((p * 3) % 1) * 4);
  return (
    <svg width={t} height={t} viewBox="0 0 100 100" style={{ transform: `scale(${pulso})` }}>
      <circle cx={50} cy={50} r={r} fill="rgba(10,8,24,0.85)" stroke="rgba(255,255,255,0.2)" strokeWidth={8} />
      <circle
        cx={50}
        cy={50}
        r={r}
        fill="none"
        stroke={cores.destaque}
        strokeWidth={8}
        strokeLinecap="round"
        strokeDasharray={volta}
        strokeDashoffset={volta * p}
        transform="rotate(-90 50 50)"
      />
      <text x={50} y={66} textAnchor="middle" fontFamily={fontes.titulo} fontWeight={600} fontSize={48} fill={cores.pergaminho}>
        {n}
      </text>
    </svg>
  );
};

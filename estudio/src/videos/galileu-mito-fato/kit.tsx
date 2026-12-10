// Peças do documentário "Galileu x Igreja" no estilo do canal (Ampulheta) com a gramática do Vox:
// mesa escura, papéis e recortes que batem na mesa, fita adesiva, marca-texto, caneta vermelha,
// carimbos de veredito (FATO / LENDA / EM DEBATE) e abas de pasta de processo.
// Tudo é desenhado num palco de 1920×1080 que escala para o formato (no 9:16, cabe na largura).
import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Som, useBatida, type NomeSom } from "../../marca/efeitos";
import { cores, fontes, useLayout } from "../../marca/tema";
import { inicioFrase, quando, type Cena } from "../../tipos";

export const SLUG = "galileu-mito-fato";
export const travar = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// Paleta extra deste vídeo (dentro da paleta do canal).
export const tinta = {
  papel: "#ecdcb4",
  papelVelho: "#dcc795",
  jornal: "#e7e1d2",
  tinta: "#2a1d14",
  tintaSuave: "rgba(42, 29, 20, 0.72)",
  vermelhoCardeal: "#b3202a",
  debate: "#c9b6ff",
  fita: "rgba(246, 236, 200, 0.62)",
};

// t(i) = início da frase i; t(i, "trecho") = quando o trecho é dito (segundos, relativos à cena).
export const useTempo = (cena: Cena) => (i: number, trecho?: string) => {
  const n = cena.frases.length;
  const k = Math.max(0, Math.min(i, n - 1));
  if (n === 0) return 0.2 + i * 0.8;
  return trecho ? quando(cena, k, trecho) : inicioFrase(cena, k);
};

// Palco fixo de 1920×1080. No 9:16 ocupa a largura e fica no terço de cima (acima da legenda).
export const Palco169: React.FC<{ children: React.ReactNode; fundo?: React.ReactNode }> = ({ children, fundo }) => {
  const { width, height, vertical } = useLayout();
  const escala = vertical ? width / 1920 : width / 1920;
  const topo = vertical ? height * 0.36 - (1080 * escala) / 2 : 0;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {fundo}
      <div style={{ position: "absolute", left: 0, top: topo, width: 1920, height: 1080, transform: `scale(${escala})`, transformOrigin: "0 0" }}>
        {children}
      </div>
    </AbsoluteFill>
  );
};

// Mesa escura com textura (fundo do "arquivo").
export const Mesa: React.FC<{ luz?: boolean }> = ({ luz = true }) => (
  <AbsoluteFill>
    <Img src={staticFile(`videos/${SLUG}/mesa.jpg`)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    {luz ? (
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 42%, rgba(255,214,150,0.16) 0%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.5) 100%)" }} />
    ) : null}
  </AbsoluteFill>
);

// Posiciona qualquer coisa no palco, centrada em (x, y), batendo na entrada e saindo rápido.
export const Item: React.FC<{
  x: number;
  y: number;
  em: number;
  ate?: number;
  giro?: number;
  som?: NomeSom | null;
  volume?: number;
  ancora?: "centro" | "topo-esquerda";
  queda?: boolean; // entra caindo de cima, como papel jogado na mesa
  children: React.ReactNode;
}> = ({ x, y, em, ate, giro = 0, som = "batida", volume = 0.3, ancora = "centro", queda = false, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const b = useBatida(em);
  const sai = ate === undefined ? 1 : interpolate(frame, [ate * fps, (ate + 0.2) * fps], [1, 0], travar);
  const cai = queda ? interpolate(b.p, [0, 1], [-60, 0]) : 0;
  const giroQueda = queda ? interpolate(b.p, [0, 1], [giro + 6, giro]) : giro;
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: x,
          top: y + cai,
          transform: `${ancora === "centro" ? "translate(-50%, -50%) " : ""}scale(${b.escala * (0.85 + 0.15 * sai)}) rotate(${giroQueda}deg)`,
          opacity: b.opacidade * sai,
        }}
      >
        {children}
      </div>
      {som ? <Som nome={som} em={em} volume={volume} /> : null}
    </>
  );
};

// Fita adesiva semitransparente (canto de papel).
export const Fita: React.FC<{ x: number; y: number; giro?: number; largura?: number }> = ({ x, y, giro = -8, largura = 130 }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      width: largura,
      height: 38,
      background: tinta.fita,
      transform: `translate(-50%, -50%) rotate(${giro}deg)`,
      boxShadow: "0 2px 6px rgba(0,0,0,0.15)",
      clipPath: "polygon(2% 8%, 98% 0, 100% 92%, 0 100%)",
    }}
  />
);

// Uma linha de texto de documento com efeitos opcionais no tempo:
// destaque (marca-texto amarelo), risco (caneta vermelha) e troca (texto riscado e substituído).
export type Linha = {
  texto: string;
  destaque?: number;
  corDestaque?: string;
  risco?: number;
  troca?: { em: number; texto: string };
  forte?: boolean;
  tamanho?: number;
};

const LinhaDoc: React.FC<{ l: Linha; fonte: string; tamanho: number; italico: boolean }> = ({ l, fonte, tamanho, italico }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pd = l.destaque === undefined ? 0 : interpolate(frame, [l.destaque * fps, (l.destaque + 0.4) * fps], [0, 1], travar);
  const pr = l.risco === undefined ? 0 : interpolate(frame, [l.risco * fps, (l.risco + 0.25) * fps], [0, 1], travar);
  const tr = l.troca ? interpolate(frame, [l.troca.em * fps, (l.troca.em + 0.25) * fps], [0, 1], travar) : 0;
  const batidaTroca = useBatida(l.troca ? l.troca.em : 1e6);
  const nova = l.troca ? batidaTroca : null;
  return (
    <div style={{ position: "relative", margin: `${tamanho * 0.12}px 0`, lineHeight: 1.18 }}>
      <span style={{ position: "relative", display: "inline" }}>
        {pd > 0 ? (
          <span
            style={{
              position: "absolute",
              left: -6,
              top: "8%",
              height: "88%",
              width: `calc(${pd * 100}% + 12px)`,
              background: l.corDestaque ?? cores.destaque,
              opacity: 0.85,
              borderRadius: 4,
              transform: "skew(-6deg)",
            }}
          />
        ) : null}
        <span
          style={{
            position: "relative",
            fontFamily: fonte,
            fontStyle: italico ? "italic" : "normal",
            fontWeight: l.forte ? 600 : 400,
            fontSize: l.tamanho ?? tamanho,
            color: tinta.tinta,
          }}
        >
          {l.texto}
        </span>
        {pr > 0 || tr > 0 ? (
          <span
            style={{
              position: "absolute",
              left: -4,
              top: "52%",
              height: Math.max(4, tamanho * 0.09),
              width: `calc(${Math.max(pr, tr) * 100}% + 8px)`,
              background: cores.caneta,
              borderRadius: 3,
              transform: "rotate(-1.5deg)",
            }}
          />
        ) : null}
      </span>
      {l.troca && nova ? (
        <div
          style={{
            fontFamily: fontes.titulo,
            fontStyle: "italic",
            fontWeight: 600,
            fontSize: (l.tamanho ?? tamanho) * 0.95,
            color: cores.caneta,
            transform: `scale(${nova.escala}) rotate(-2deg)`,
            transformOrigin: "0 50%",
            opacity: nova.opacidade,
            marginTop: 2,
          }}
        >
          {l.troca.texto}
        </div>
      ) : null}
    </div>
  );
};

// Folha de documento (carta, ata, decreto). fonte: manuscrito (itálico serifado) ou impresso.
export const Papel: React.FC<{
  largura: number;
  titulo?: string;
  rubrica?: string; // linha pequena acima do título (arquivo, data)
  linhas?: Linha[];
  fonte?: "manuscrito" | "impresso";
  tamanho?: number;
  cor?: string;
  rasgado?: boolean;
  fitas?: boolean;
  altura?: number;
  children?: React.ReactNode;
}> = ({ largura, titulo, rubrica, linhas = [], fonte = "manuscrito", tamanho = 34, cor = tinta.papel, rasgado = false, fitas = true, altura, children }) => {
  const recorte = rasgado
    ? "polygon(0 2%, 6% 0, 14% 1.5%, 23% 0, 34% 1.8%, 46% 0.4%, 58% 1.6%, 70% 0, 82% 1.4%, 92% 0.2%, 100% 1.6%, 99% 30%, 100% 62%, 99.2% 100%, 88% 98.6%, 75% 100%, 61% 98.4%, 49% 100%, 36% 98.8%, 22% 100%, 10% 98.6%, 0 100%, 0.8% 66%, 0 32%)"
    : undefined;
  return (
    <div style={{ position: "relative", width: largura, filter: "drop-shadow(10px 14px 0 rgba(0,0,0,0.35)) drop-shadow(0 0 24px rgba(0,0,0,0.3))" }}>
      <div
        style={{
          position: "relative",
          width: largura,
          minHeight: altura,
          padding: `${tamanho * 1.1}px ${tamanho * 1.2}px ${tamanho * 1.2}px`,
          background: cor,
          clipPath: recorte,
          overflow: "hidden",
        }}
      >
        <Img
          src={staticFile(`videos/${SLUG}/papel.jpg`)}
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", mixBlendMode: "multiply", opacity: 0.55 }}
        />
        <div style={{ position: "relative" }}>
          {rubrica ? (
            <div style={{ fontFamily: fontes.texto, fontWeight: 600, fontSize: tamanho * 0.5, letterSpacing: 2, color: tinta.tintaSuave, textTransform: "uppercase", marginBottom: tamanho * 0.3 }}>
              {rubrica}
            </div>
          ) : null}
          {titulo ? (
            <div style={{ fontFamily: fontes.titulo, fontWeight: 600, fontSize: tamanho * 1.25, color: tinta.tinta, lineHeight: 1.05, marginBottom: tamanho * 0.45 }}>
              {titulo}
            </div>
          ) : null}
          {linhas.map((l, i) => (
            <LinhaDoc key={i} l={l} fonte={fontes.titulo} tamanho={tamanho} italico={fonte === "manuscrito"} />
          ))}
          {children}
        </div>
      </div>
      {fitas ? (
        <>
          <Fita x={largura * 0.12} y={6} giro={-14} />
          <Fita x={largura * 0.88} y={6} giro={11} />
        </>
      ) : null}
    </div>
  );
};

// Recorte de jornal: manchete grande em caixa-alta, papel acinzentado e borda serrilhada.
export const Recorte: React.FC<{ largura: number; jornal?: string; manchete: string; sub?: string; tamanho?: number }> = ({
  largura,
  jornal = "O MUNDO EM REVISTA",
  manchete,
  sub,
  tamanho = 64,
}) => (
  <div style={{ width: largura, filter: "drop-shadow(10px 12px 0 rgba(0,0,0,0.35))" }}>
    <div
      style={{
        background: tinta.jornal,
        padding: "26px 34px 30px",
        clipPath:
          "polygon(0 3%, 4% 0, 9% 2%, 15% 0, 21% 2.5%, 28% 0.5%, 36% 2%, 44% 0, 52% 2.2%, 60% 0.2%, 68% 2%, 76% 0, 84% 2.4%, 92% 0.4%, 100% 2%, 99% 50%, 100% 98%, 92% 100%, 84% 97.6%, 76% 100%, 68% 98%, 60% 100%, 52% 97.8%, 44% 100%, 36% 98%, 28% 100%, 20% 97.5%, 12% 100%, 4% 98%, 0 100%, 1% 50%)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <Img
        src={staticFile(`videos/${SLUG}/papel.jpg`)}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", mixBlendMode: "multiply", opacity: 0.35, filter: "grayscale(1)" }}
      />
      <div style={{ position: "relative" }}>
        <div
          style={{
            fontFamily: fontes.titulo,
            fontWeight: 600,
            fontSize: 22,
            letterSpacing: 6,
            color: "#3a3630",
            borderBottom: "3px double #3a3630",
            paddingBottom: 6,
            marginBottom: 14,
            textAlign: "center",
          }}
        >
          {jornal}
        </div>
        <div style={{ fontFamily: fontes.texto, fontWeight: 800, fontSize: tamanho, lineHeight: 1.02, color: "#17140f", textTransform: "uppercase", letterSpacing: -1 }}>
          {manchete}
        </div>
        {sub ? <div style={{ fontFamily: fontes.titulo, fontSize: tamanho * 0.42, color: "#3a3630", marginTop: 12, lineHeight: 1.2 }}>{sub}</div> : null}
        {/* colunas de texto falso (barras), como num jornal visto de longe */}
        <div style={{ display: "flex", gap: 18, marginTop: 18 }}>
          {[0, 1, 2].map((c) => (
            <div key={c} style={{ flex: 1 }}>
              {[0, 1, 2, 3].map((l) => (
                <div key={l} style={{ height: 7, background: "rgba(40,36,30,0.28)", margin: "8px 0", width: `${80 + ((c * 7 + l * 13) % 20)}%` }} />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  </div>
);

// Carimbo de veredito. FATO (amarelo), LENDA (vermelho), DEBATE (lilás, "EM DEBATE").
export type TipoVeredito = "FATO" | "LENDA" | "DEBATE";
const corVeredito: Record<TipoVeredito, string> = { FATO: cores.destaque, LENDA: cores.caneta, DEBATE: tinta.debate };
export const Veredito: React.FC<{ tipo: TipoVeredito; em: number; x: number; y: number; giro?: number; tamanho?: number; som?: boolean }> = ({
  tipo,
  em,
  x,
  y,
  giro = -10,
  tamanho = 92,
  som = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f = frame - em * fps;
  const s = spring({ frame: f, fps, config: { damping: 11, stiffness: 260, mass: 0.7 } });
  const escala = f < 0 ? 0 : interpolate(s, [0, 1], [2.1, 1]);
  const c = corVeredito[tipo];
  const texto = tipo === "DEBATE" ? "EM DEBATE" : tipo;
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: x,
          top: y,
          transform: `translate(-50%, -50%) scale(${escala}) rotate(${giro}deg)`,
          opacity: f < 0 ? 0 : 0.95,
          border: `${tamanho * 0.09}px solid ${c}`,
          outline: `${tamanho * 0.035}px solid ${c}`,
          outlineOffset: tamanho * 0.06,
          color: c,
          fontFamily: fontes.texto,
          fontWeight: 800,
          fontSize: tamanho,
          letterSpacing: tamanho * 0.08,
          padding: `${tamanho * 0.02}px ${tamanho * 0.3}px`,
          borderRadius: tamanho * 0.12,
          background: "rgba(10, 8, 24, 0.55)",
          whiteSpace: "nowrap",
          textShadow: "0 0 1px rgba(0,0,0,0.4)",
        }}
      >
        {texto}
      </div>
      {som ? <Som nome="carimbo" em={em} volume={0.5} /> : null}
    </>
  );
};

// Uma afirmação famosa numa tira de papel, que depois leva o carimbo.
export const Alegacao: React.FC<{ texto: string; tipo: TipoVeredito; em: number; emCarimbo: number; x: number; y: number; largura?: number; giro?: number; tamanho?: number }> = ({
  texto,
  tipo,
  em,
  emCarimbo,
  x,
  y,
  largura = 980,
  giro = -2,
  tamanho = 54,
}) => (
  <>
    <Item x={x} y={y} em={em} giro={giro} som="swipe">
      <div
        style={{
          width: largura,
          padding: "26px 40px",
          background: tinta.papel,
          fontFamily: fontes.titulo,
          fontStyle: "italic",
          fontWeight: 600,
          fontSize: tamanho,
          color: tinta.tinta,
          textAlign: "center",
          boxShadow: "10px 12px 0 rgba(0,0,0,0.35)",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <Img
          src={staticFile(`videos/${SLUG}/papel.jpg`)}
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", mixBlendMode: "multiply", opacity: 0.5 }}
        />
        <span style={{ position: "relative" }}>“{texto}”</span>
      </div>
    </Item>
    <Veredito tipo={tipo} em={emCarimbo} x={x + largura * 0.32} y={y + 4} giro={-12} />
  </>
);

// Etiqueta solta no palco (amarela, vermelha ou escura), já posicionada.
export const Rotulo: React.FC<{
  x: number;
  y: number;
  em: number;
  ate?: number;
  texto: React.ReactNode;
  cor?: "destaque" | "caneta" | "escuro" | "papel";
  tamanho?: number;
  giro?: number;
  som?: NomeSom | null;
}> = ({ x, y, em, ate, texto, cor = "destaque", tamanho = 44, giro = -2, som = "pop" }) => {
  const fundo = cor === "destaque" ? cores.destaque : cor === "caneta" ? cores.caneta : cor === "papel" ? tinta.papel : "rgba(10, 8, 24, 0.88)";
  const t = cor === "destaque" || cor === "papel" ? "#1a1424" : cor === "caneta" ? "#fff" : cores.pergaminho;
  return (
    <Item x={x} y={y} em={em} ate={ate} giro={giro} som={som} volume={0.28}>
      <div
        style={{
          background: fundo,
          color: t,
          fontFamily: fontes.texto,
          fontWeight: 700,
          fontSize: tamanho,
          lineHeight: 1.12,
          padding: `${tamanho * 0.24}px ${tamanho * 0.5}px`,
          borderRadius: 10,
          boxShadow: "6px 8px 0 rgba(0,0,0,0.35)",
          border: cor === "escuro" ? `3px solid ${cores.ouro}` : undefined,
          whiteSpace: "pre",
          textAlign: "center",
        }}
      >
        {texto}
      </div>
    </Item>
  );
};

// Título grande em EB Garamond, batendo (para datas e nomes de obras).
export const Letreiro: React.FC<{ x: number; y: number; em: number; ate?: number; texto: string; tamanho?: number; cor?: string; giro?: number; som?: NomeSom | null }> = ({
  x,
  y,
  em,
  ate,
  texto,
  tamanho = 120,
  cor = cores.pergaminho,
  giro = 0,
  som = "batida",
}) => (
  <Item x={x} y={y} em={em} ate={ate} giro={giro} som={som}>
    <div
      style={{
        fontFamily: fontes.titulo,
        fontWeight: 600,
        fontSize: tamanho,
        color: cor,
        whiteSpace: "pre",
        textAlign: "center",
        lineHeight: 1,
        WebkitTextStroke: "3px rgba(10,8,24,0.9)",
        paintOrder: "stroke fill",
        textShadow: "0 8px 30px rgba(0,0,0,0.55)",
      }}
    >
      {texto}
    </div>
  </Item>
);

// Traço de caneta vermelha (seta ou risco) desenhado em SVG no palco.
export const Traco: React.FC<{ d: string; em: number; duracao?: number; largura?: number; cor?: string; comprimento?: number }> = ({
  d,
  em,
  duracao = 0.4,
  largura = 8,
  cor = cores.caneta,
  comprimento = 2000,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = interpolate(frame, [em * fps, (em + duracao) * fps], [0, 1], travar);
  return (
    <svg style={{ position: "absolute", inset: 0, overflow: "visible" }} width={1920} height={1080}>
      <path d={d} fill="none" stroke={cor} strokeWidth={largura} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={comprimento} strokeDashoffset={comprimento * (1 - p)} opacity={p > 0 ? 0.95 : 0} />
    </svg>
  );
};

// Círculo de caneta vermelha num ponto do palco.
export const Circulo: React.FC<{ x: number; y: number; rx: number; ry: number; em: number; espessura?: number; som?: boolean }> = ({ x, y, rx, ry, em, espessura = 8, som = true }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = interpolate(frame, [em * fps, (em + 0.45) * fps], [0, 1], travar);
  const pontos: string[] = [];
  const voltas = 1.12;
  for (let i = 0; i <= 60; i++) {
    const a = -Math.PI / 2 + (i / 60) * Math.PI * 2 * voltas;
    const r = 1 + 0.05 * Math.sin(i * 0.7);
    pontos.push(`${x + Math.cos(a) * rx * r},${y + Math.sin(a) * ry * r}`);
  }
  const comp = 2 * Math.PI * Math.max(rx, ry) * voltas * 1.1;
  return (
    <>
      <svg style={{ position: "absolute", inset: 0, overflow: "visible" }} width={1920} height={1080}>
        <polyline points={pontos.join(" ")} fill="none" stroke={cores.caneta} strokeWidth={espessura} strokeLinecap="round" strokeDasharray={comp} strokeDashoffset={comp * (1 - p)} opacity={p > 0 ? 0.95 : 0} />
      </svg>
      {som ? <Som nome="caneta" em={em} volume={0.35} /> : null}
    </>
  );
};

// Desenho em SVG com coordenadas do palco (1920×1080).
export const Desenho: React.FC<{ children: React.ReactNode; viewBox?: string }> = ({ children, viewBox = "0 0 1920 1080" }) => (
  <svg style={{ position: "absolute", inset: 0 }} width={1920} height={1080} viewBox={viewBox}>
    {children}
  </svg>
);

// 0 → 1 suave a partir de t (para coisas que crescem ou se movem, sem batida).
export const useProgresso = (de: number, ate: number) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return interpolate(frame, [de * fps, ate * fps], [0, 1], travar);
};

// Lente de aumento animada (procura um nome num documento).
export const Lupa: React.FC<{ de: [number, number]; ate: [number, number]; em: number; duracao: number }> = ({ de, ate, em, duracao }) => {
  const p = useProgresso(em, em + duracao);
  const q = 1 - Math.pow(1 - p, 2);
  const x = de[0] + (ate[0] - de[0]) * q + Math.sin(p * 9) * 30;
  const y = de[1] + (ate[1] - de[1]) * q;
  if (p <= 0) return null;
  return (
    <svg style={{ position: "absolute", inset: 0, overflow: "visible" }} width={1920} height={1080}>
      <g transform={`translate(${x}, ${y})`}>
        <circle r={70} fill="rgba(255,255,255,0.12)" stroke="#3a2a20" strokeWidth={14} />
        <line x1={50} y1={50} x2={130} y2={130} stroke="#3a2a20" strokeWidth={24} strokeLinecap="round" />
        <path d="M-40 -30 Q-30 -50 -8 -56" stroke="rgba(255,255,255,0.6)" strokeWidth={8} fill="none" strokeLinecap="round" />
      </g>
    </svg>
  );
};

// Escurece a cena para o texto ler melhor.
export const Veu: React.FC<{ opacidade?: number }> = ({ opacidade = 0.35 }) => <AbsoluteFill style={{ background: `rgba(5,7,15,${opacidade})` }} />;

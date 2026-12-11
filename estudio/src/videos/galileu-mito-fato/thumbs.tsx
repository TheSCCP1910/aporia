// Thumbnails do documentário (1280×720). Renderize o último quadro, quando tudo já bateu:
//   npx remotion still galileu-mito-fato-thumb-1 out/thumb-1.png --frame=59
// Regra da thumb: no máximo 3 palavras, rosto grande, um único foco, contraste alto.
import React from "react";
import { AbsoluteFill } from "remotion";
import { elenco, Personagem } from "../../marca/Personagem";
import { cores, fontes } from "../../marca/tema";
import { Roma, Tribunal } from "./cenarios";
import { Mesa, Palco169, Papel, tinta, Veredito } from "./kit";

const Texto: React.FC<{ x: number; y: number; tamanho: number; children: React.ReactNode; giro?: number; alinhar?: "left" | "center" | "right" }> = ({
  x,
  y,
  tamanho,
  children,
  giro = -3,
  alinhar = "center",
}) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      transform: `translate(${alinhar === "center" ? "-50%" : alinhar === "right" ? "-100%" : "0"}, 0) rotate(${giro}deg)`,
      fontFamily: fontes.texto,
      fontWeight: 800,
      fontSize: tamanho,
      lineHeight: 0.95,
      color: "#fff",
      textAlign: alinhar,
      WebkitTextStroke: `${tamanho * 0.07}px #0a0818`,
      paintOrder: "stroke fill",
      textShadow: `0 ${tamanho * 0.06}px 0 #0a0818`,
      whiteSpace: "pre",
      letterSpacing: -2,
    }}
  >
    {children}
  </div>
);

const Amarelo: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span style={{ background: cores.destaque, color: "#14101e", WebkitTextStroke: 0, padding: "0 18px", borderRadius: 10, textShadow: "none" }}>{children}</span>
);

// 1. "NUNCA DISSE ISSO": Galileu cético + "Eppur si muove" com carimbo LENDA.
const Thumb1: React.FC = () => (
  <AbsoluteFill>
    <Palco169 fundo={<Mesa />}>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Personagem visual={elenco.galileu} altura={2300} x={470} y={2480} poses={[{ t: 0, valor: "pensando" }]} expressoes={[{ t: 0, valor: "cetico" }]} olhar={1} semente="th1" />
      </svg>
      <div style={{ position: "absolute", left: 860, top: 520, transform: "rotate(-5deg)" }}>
        <Papel largura={1000} fonte="manuscrito" tamanho={40} rasgado>
          <div style={{ fontFamily: fontes.titulo, fontStyle: "italic", fontWeight: 600, fontSize: 118, color: tinta.tinta, lineHeight: 1, textAlign: "center", padding: "6px 0", whiteSpace: "nowrap" }}>
            “Eppur si muove”
          </div>
        </Papel>
      </div>
      <Veredito tipo="LENDA" em={0} x={1500} y={850} giro={-12} tamanho={150} som={false} />
      <Texto x={1330} y={80} tamanho={175}>
        {"NUNCA\nDISSE "}
        <Amarelo>ISSO</Amarelo>
      </Texto>
    </Palco169>
  </AbsoluteFill>
);

// 2. "TORTURADO?": Galileu diante do tribunal + carimbo LENDA.
const Thumb2: React.FC = () => (
  <AbsoluteFill>
    <Palco169>
      <Tribunal>
        {[560, 760, 1160, 1360].map((x, i) => (
          <Personagem key={x} visual={elenco.cardeal} altura={470} x={x} y={760} expressoes={[{ t: 0, valor: "cetico" }]} semente={`c${i}`} />
        ))}
        <Personagem visual={elenco.urbano} altura={500} x={960} y={760} expressoes={[{ t: 0, valor: "cetico" }]} semente="u" />
        <rect x={0} y={0} width={1920} height={1080} fill="rgba(5,7,15,0.35)" />
        <Personagem visual={elenco.galileu} altura={1900} x={430} y={2050} poses={[{ t: 0, valor: "surpreso" }]} expressoes={[{ t: 0, valor: "surpreso" }]} olhar={1} semente="g" />
      </Tribunal>
      <Texto x={1250} y={70} tamanho={200} giro={-4}>
        <Amarelo>TORTURADO?</Amarelo>
      </Texto>
      <Veredito tipo="LENDA" em={0} x={1300} y={760} giro={-12} tamanho={170} som={false} />
    </Palco169>
  </AbsoluteFill>
);

// 3. "QUEM ERROU?": Galileu x Urbano VIII, frente a frente.
const Thumb3: React.FC = () => (
  <AbsoluteFill>
    <Palco169>
      <Roma ceu="crepusculo">
        <rect x={0} y={0} width={1920} height={1080} fill="rgba(5,7,15,0.25)" />
        <Personagem visual={elenco.galileu} altura={2000} x={420} y={2200} poses={[{ t: 0, valor: "explicando" }]} expressoes={[{ t: 0, valor: "cetico" }]} olhar={1} semente="g3" />
        <Personagem visual={elenco.urbano} altura={2000} x={1500} y={2200} poses={[{ t: 0, valor: "pensando" }]} expressoes={[{ t: 0, valor: "cetico" }]} olhar={1} espelhar semente="u3" />
      </Roma>
      <Texto x={960} y={300} tamanho={300} giro={0}>
        <span style={{ color: cores.caneta }}>x</span>
      </Texto>
      <Texto x={960} y={40} tamanho={170} giro={-2}>
        {"QUEM "}
        <Amarelo>ERROU?</Amarelo>
      </Texto>
      <div style={{ position: "absolute", left: 960, top: 820, transform: "translate(-50%, 0) rotate(-3deg)" }}>
        <Papel largura={640} fonte="impresso" tamanho={34} rubrica="Roma · 22 de junho de 1633" titulo="SENTENÇA" fitas={false} />
      </div>
    </Palco169>
  </AbsoluteFill>
);

export const thumbs: React.FC[] = [Thumb1, Thumb2, Thumb3];

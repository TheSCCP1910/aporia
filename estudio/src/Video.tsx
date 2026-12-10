// Composição genérica: monta qualquer vídeo a partir do seu cenas.json.
// Aqui ficam as regras que valem para todo vídeo do canal:
// - câmera viva: cada cena tem um movimento próprio + leve "câmera na mão";
// - transições variadas a cada corte (nunca a mesma duas vezes seguidas), com whoosh;
// - trilha que abaixa sozinha quando o narrador fala;
// - vinheta e legendas palavra a palavra.
import { Audio } from "@remotion/media";
import React from "react";
import {
  AbsoluteFill,
  CalculateMetadataFunction,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Apartes } from "./marca/Aparte";
import { Cartela, Fontes, Titulo } from "./marca/componentes";
import { Som, Vinheta } from "./marca/efeitos";
import { Legenda } from "./marca/Legenda";
import { dimensoes } from "./marca/tema";
import type { Cena, DadosVideo, PropsCena, PropsVideo } from "./tipos";
import { cenasPorVideo } from "./videos";

const FPS = 30;
const T = 9; // frames de cada metade da transição

const comuns: Record<string, React.FC<PropsCena>> = { Titulo, Cartela, Fontes };

export const calcularMetadados: CalculateMetadataFunction<PropsVideo> = async ({ props }) => {
  const resp = await fetch(staticFile(`videos/${props.slug}/cenas.json`));
  if (!resp.ok) {
    throw new Error(`Falta public/videos/${props.slug}/cenas.json. Rode antes: npm run narrar -- roteiros/${props.slug}.md`);
  }
  const dados = (await resp.json()) as DadosVideo;
  return {
    durationInFrames: Math.ceil(dados.duracao * FPS),
    fps: FPS,
    ...dimensoes[props.formato],
    props: { ...props, dados },
  };
};

// ---------- câmera ----------
type Mov = { z: [number, number]; x: [number, number]; y: [number, number]; r: [number, number] };
const MOVIMENTOS: Mov[] = [
  { z: [1.0, 1.08], x: [0, 0], y: [0, -10], r: [0, 0] }, // aproxima
  { z: [1.06, 1.06], x: [30, -30], y: [0, 0], r: [-0.4, 0.4] }, // pan para a esquerda
  { z: [1.1, 1.02], x: [0, 0], y: [-12, 6], r: [0.5, 0] }, // recua revelando
  { z: [1.05, 1.09], x: [-28, 24], y: [6, -6], r: [0.3, -0.3] }, // pan para a direita
];

// Pequena deriva de câmera na mão (soma de senos: suave e sem repetição visível).
const mao = (t: number, semente: number) => ({
  x: Math.sin(t * 0.9 + semente) * 4 + Math.sin(t * 2.3 + semente * 2) * 1.5,
  y: Math.sin(t * 0.7 + semente * 3) * 3 + Math.sin(t * 1.9 + semente) * 1.2,
  r: Math.sin(t * 0.5 + semente) * 0.25,
});

// ---------- transições ----------
type Tipo = "chicote" | "mergulho" | "chicote-v" | "deslize";
const TIPOS: Tipo[] = ["mergulho", "chicote", "deslize", "chicote-v"];

// p vai de 0 (fora) a 1 (no lugar). lado: entrada (+1) ou saída (-1).
const estiloTransicao = (tipo: Tipo, p: number, lado: 1 | -1, w: number, h: number): React.CSSProperties => {
  const q = 1 - p; // quanto falta
  const desfoque = q * 28;
  switch (tipo) {
    case "chicote":
      return { transform: `translateX(${lado * q * w * 0.35}px)`, filter: `blur(${desfoque}px)` };
    case "chicote-v":
      return { transform: `translateY(${lado * q * h * 0.35}px)`, filter: `blur(${desfoque}px)` };
    case "mergulho":
      return { transform: `scale(${lado === 1 ? 1 + q * 0.6 : 1 + q * 0.35})`, filter: `blur(${desfoque}px)` };
    case "deslize":
    default:
      return lado === 1
        ? { transform: `translateX(${q * w}px) rotate(${q * 4}deg)`, boxShadow: "-30px 0 60px rgba(0,0,0,0.5)" }
        : { transform: `translateX(${-q * w * 0.25}px)`, filter: `brightness(${1 - q * 0.4})` };
  }
};

const CenaViva: React.FC<{ cena: Cena; indice: number; total: number; children: React.ReactNode }> = ({ cena, indice, total, children }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const dur = Math.max(1, Math.round(cena.duracao * fps));
  const prog = frame / dur;
  const m = MOVIMENTOS[indice % MOVIMENTOS.length];
  const k = (a: [number, number]) => interpolate(prog, [0, 1], a);
  const hm = mao(frame / fps, indice * 1.7);
  const esc = width / 1920;
  const camera = `translate(${(k(m.x) + hm.x) * esc}px, ${(k(m.y) + hm.y) * esc}px) rotate(${k(m.r) + hm.r}deg) scale(${k(m.z)})`;

  // entrada (primeiros T frames) e saída (últimos T frames)
  const tipoEntrada = TIPOS[indice % TIPOS.length];
  const tipoSaida = TIPOS[(indice + 1) % TIPOS.length];
  let trans: React.CSSProperties = {};
  if (indice > 0 && frame < T) {
    const p = interpolate(frame, [0, T], [0, 1], { extrapolateRight: "clamp" });
    trans = estiloTransicao(tipoEntrada, 1 - Math.pow(1 - p, 3), 1, width, height);
  } else if (indice < total - 1 && frame > dur - T) {
    const p = interpolate(frame, [dur - T, dur], [1, 0], { extrapolateLeft: "clamp" });
    trans = estiloTransicao(tipoSaida, Math.pow(p, 2), -1, width, height);
  }
  return (
    <AbsoluteFill style={{ overflow: "hidden", ...trans }}>
      <AbsoluteFill style={{ transform: camera }}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- trilha com ducking ----------
const volumeTrilha = (dados: DadosVideo) => {
  const frases = dados.cenas.flatMap((c) => c.frases);
  return (f: number) => {
    const t = f / FPS;
    // distância (s) até a fala mais próxima: transição suave de 0,25 s
    let d = Infinity;
    for (const fr of frases) {
      if (t >= fr.inicio && t <= fr.fim) {
        d = 0;
        break;
      }
      d = Math.min(d, Math.abs(t - fr.inicio), Math.abs(t - fr.fim));
    }
    const fala = d === 0 ? 1 : Math.max(0, 1 - d / 0.25);
    const base = dados.volume_musica * 2.2; // sem fala: a trilha sobe
    const sob = dados.volume_musica; // com fala: bem abaixo da voz
    const fimVideo = interpolate(t, [dados.duracao - 1.5, dados.duracao], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    return (base + (sob - base) * fala) * fimVideo;
  };
};

export const Video: React.FC<PropsVideo> = ({ slug, formato, legendas, dados }) => {
  const { fps } = useVideoConfig();
  if (!dados) return null;
  const proprias = cenasPorVideo[slug] ?? {};
  const n = dados.cenas.length;
  return (
    <AbsoluteFill style={{ backgroundColor: "#0b1020" }}>
      {dados.cenas.map((cena, i) => {
        const Componente = proprias[cena.componente] ?? comuns[cena.componente] ?? Cartela;
        return (
          <Sequence
            key={cena.id}
            name={`${cena.id} · ${cena.componente}`}
            from={Math.round(cena.inicio * fps)}
            durationInFrames={Math.max(1, Math.round(cena.duracao * fps))}
          >
            <CenaViva cena={cena} indice={i} total={n}>
              <Componente cena={cena} dados={dados} formato={formato} />
            </CenaViva>
            <Apartes cena={cena} />
            {i > 0 ? <Som nome={TIPOS[i % TIPOS.length] === "mergulho" ? "zoom" : "whoosh"} em={0} volume={0.35} /> : null}
          </Sequence>
        );
      })}
      <Vinheta />
      {legendas ? <Legenda dados={dados} /> : null}
      <Audio src={staticFile(dados.audio)} />
      {dados.musica ? <Audio src={staticFile(dados.musica)} volume={volumeTrilha(dados)} loop /> : null}
    </AbsoluteFill>
  );
};

// Composição genérica: monta qualquer vídeo a partir do seu cenas.json.
import { Audio } from "@remotion/media";
import React from "react";
import { AbsoluteFill, CalculateMetadataFunction, Sequence, staticFile, useVideoConfig } from "remotion";
import { Apartes } from "./marca/Aparte";
import { Cartela, Fontes, Titulo } from "./marca/componentes";
import { Legenda } from "./marca/Legenda";
import { dimensoes } from "./marca/tema";
import type { DadosVideo, PropsCena, PropsVideo } from "./tipos";
import { cenasPorVideo } from "./videos";

const FPS = 30;

const comuns: Record<string, React.FC<PropsCena>> = { Titulo, Cartela, Fontes };

export const calcularMetadados: CalculateMetadataFunction<PropsVideo> = async ({ props }) => {
  const resp = await fetch(staticFile(`videos/${props.slug}/cenas.json`));
  if (!resp.ok) {
    throw new Error(
      `Falta public/videos/${props.slug}/cenas.json. Rode antes: npm run narrar -- roteiros/${props.slug}.md`,
    );
  }
  const dados = (await resp.json()) as DadosVideo;
  return {
    durationInFrames: Math.ceil(dados.duracao * FPS),
    fps: FPS,
    ...dimensoes[props.formato],
    props: { ...props, dados },
  };
};

export const Video: React.FC<PropsVideo> = ({ slug, formato, legendas, dados }) => {
  const { fps } = useVideoConfig();
  if (!dados) return null;
  const proprias = cenasPorVideo[slug] ?? {};
  return (
    <AbsoluteFill style={{ backgroundColor: "#0b1020" }}>
      {dados.cenas.map((cena) => {
        const Componente = proprias[cena.componente] ?? comuns[cena.componente] ?? Cartela;
        return (
          <Sequence
            key={cena.id}
            name={`${cena.id} · ${cena.componente}`}
            from={Math.round(cena.inicio * fps)}
            durationInFrames={Math.max(1, Math.round(cena.duracao * fps))}
          >
            <Componente cena={cena} dados={dados} formato={formato} />
            <Apartes cena={cena} />
          </Sequence>
        );
      })}
      {legendas ? <Legenda dados={dados} /> : null}
      <Audio src={staticFile(dados.audio)} />
      {dados.musica ? <Audio src={staticFile(dados.musica)} volume={dados.volume_musica} loop /> : null}
    </AbsoluteFill>
  );
};

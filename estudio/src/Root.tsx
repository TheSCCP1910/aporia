import React from "react";
import { Composition } from "remotion";
import { dimensoes, type Formato } from "./marca/tema";
import type { PropsVideo } from "./tipos";
import { FolhaDeElenco } from "./marca/FolhaDeElenco";
import { calcularMetadados, Video } from "./Video";
import { cenasPorVideo, thumbsPorVideo } from "./videos";

// Cada vídeo registrado em src/videos/index.ts ganha duas composições:
// <slug>-16x9 (YouTube) e <slug>-9x16 (Shorts, TikTok, Reels).
const formatos: Formato[] = ["16x9", "9x16"];

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="Elenco" component={FolhaDeElenco} durationInFrames={150} fps={30} width={1920} height={1080} />
      {Object.keys(cenasPorVideo).map((slug) =>
        formatos.map((formato) => (
          <Composition
            key={`${slug}-${formato}`}
            id={`${slug}-${formato}`}
            component={Video}
            durationInFrames={300}
            fps={30}
            {...dimensoes[formato]}
            defaultProps={{ slug, formato, legendas: true } satisfies PropsVideo}
            calculateMetadata={calcularMetadados}
          />
        )),
      )}
      {/* Thumbnails (1280×720, um quadro): <slug>-thumb-1, -2… quando o vídeo exporta "thumbs". */}
      {Object.entries(thumbsPorVideo).flatMap(([slug, lista]) =>
        lista.map((Thumb, i) => <Composition key={`${slug}-thumb-${i + 1}`} id={`${slug}-thumb-${i + 1}`} component={Thumb} durationInFrames={60} fps={30} width={1280} height={720} />),
      )}
    </>
  );
};

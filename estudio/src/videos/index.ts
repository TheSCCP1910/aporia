// Registro dos vídeos. Para um vídeo novo:
// 1. crie src/videos/<slug>/cenas.tsx exportando um objeto { NomeDoComponente: Componente }
// 2. acrescente uma linha abaixo.
// Cenas cujo componente não existir aqui caem nos comuns (Titulo, Cartela, Fontes).
import type React from "react";
import type { PropsCena } from "../tipos";
import { cenas as aristarcoLuaPiloto } from "./aristarco-lua-piloto/cenas";
import { cenas as aristarcoLuaShort } from "./aristarco-lua-short/cenas";
import { cenas as galileuMitoFato } from "./galileu-mito-fato/cenas";
import { cenas as galileuTresMentiras } from "./galileu-tres-mentiras/cenas";
import { thumbs as galileuThumbs } from "./galileu-mito-fato/thumbs";

export const cenasPorVideo: Record<string, Record<string, React.FC<PropsCena>>> = {
  "aristarco-lua-piloto": aristarcoLuaPiloto,
  "aristarco-lua-short": aristarcoLuaShort,
  "aristarco-lua-short-vb": aristarcoLuaShort, // mesmo short, narração de teste pelo Voicebox
  "galileu-mito-fato": galileuMitoFato,
  "galileu-tres-mentiras": galileuTresMentiras,
};

// Thumbnails opcionais (composições <slug>-thumb-N, 1280×720): npx remotion still <slug>-thumb-1 out/thumb.png
export const thumbsPorVideo: Record<string, React.FC[]> = {
  "galileu-mito-fato": galileuThumbs,
};

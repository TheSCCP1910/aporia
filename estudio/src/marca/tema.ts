// Identidade visual do canal. Mude aqui e todos os vídeos mudam juntos.
// Fontes locais (public/fontes, licença OFL): o render não depende de internet.
import { loadFont } from "@remotion/fonts";
import { staticFile, useVideoConfig } from "remotion";

const arquivosDeFonte = [
  { family: "EB Garamond", weight: "400", arquivo: "eb-garamond-latin-400-normal.woff2" },
  { family: "EB Garamond", weight: "600", arquivo: "eb-garamond-latin-600-normal.woff2" },
  { family: "Inter", weight: "400", arquivo: "inter-latin-400-normal.woff2" },
  { family: "Inter", weight: "600", arquivo: "inter-latin-600-normal.woff2" },
];
for (const f of arquivosDeFonte) {
  loadFont({ family: f.family, weight: f.weight, url: staticFile(`fontes/${f.arquivo}`) });
}

export const cores = {
  noite: "#0e1130", // fundo
  noiteClara: "#26224f",
  pergaminho: "#ecdcb4", // texto principal e destaques
  ouro: "#d9a441", // acento
  sombra: "#05070f",
  lua: "#d8d6cf",
  terra: "#3f7fbf",
  sol: "#ffcf5a",
  textoSuave: "rgba(236, 220, 180, 0.7)",
  destaque: "#ffd23f", // amarelo marca-texto: a palavra-chave
  caneta: "#e8343a", // vermelho de caneta: círculo, carimbo, alerta
};

export const fontes = {
  titulo: "'EB Garamond', Georgia, serif",
  texto: "Inter, 'Helvetica Neue', Arial, sans-serif",
};

export type Formato = "16x9" | "9x16";

export const dimensoes: Record<Formato, { width: number; height: number }> = {
  "16x9": { width: 1920, height: 1080 },
  "9x16": { width: 1080, height: 1920 },
};

// u = 1 unidade de layout. 1 u = 1 px num quadro 1080 de lado menor.
// Use tamanhos em u para que o mesmo componente sirva em 16:9 e 9:16.
export const useLayout = () => {
  const { width, height } = useVideoConfig();
  const u = Math.min(width, height) / 1080;
  return { u, width, height, vertical: height > width };
};

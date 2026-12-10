// Formato do cenas.json gerado por ferramentas/narrar.py.
import type { Formato } from "./marca/tema";

export type Frase = { texto: string; inicio: number; fim: number };

export type Cena = {
  id: string;
  componente: string;
  inicio: number; // segundos desde o começo do vídeo
  duracao: number; // segundos
  texto: string;
  notas: string[];
  frases: Frase[];
  apartes: { texto: string; inicio: number }[];
};

export type DadosVideo = {
  slug: string;
  titulo: string;
  subtitulo: string;
  duracao: number;
  audio: string;
  musica: string | null;
  volume_musica: number;
  fontes: string[];
  cenas: Cena[];
};

export type PropsVideo = {
  slug: string;
  formato: Formato;
  legendas: boolean;
  dados?: DadosVideo;
};

// O que todo componente de cena recebe.
export type PropsCena = {
  cena: Cena;
  dados: DadosVideo;
  formato: Formato;
};

// Intervalos de fala da cena, relativos ao início dela (para a boca dos personagens).
export const falaDaCena = (cena: Cena) =>
  cena.frases.map((f) => ({ inicio: f.inicio - cena.inicio, fim: f.fim - cena.inicio }));

// Segundos (relativos à cena) em que a frase i (0, 1, 2…) começa.
export const inicioFrase = (cena: Cena, i: number) => (cena.frases[i]?.inicio ?? cena.inicio) - cena.inicio;

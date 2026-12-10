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

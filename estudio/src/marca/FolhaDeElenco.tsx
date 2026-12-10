// Folha de referência: o elenco em todas as poses e expressões.
// Abra no Studio (composição "Elenco") para ver como os personagens ficam.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Cenario } from "./Cenario";
import { elenco, Personagem, type Expressao, type Pose } from "./Personagem";

const poses: Pose[] = ["neutro", "acenando", "apontando", "pensando", "explicando", "bracosAbertos", "surpreso"];
const expr: Expressao[] = ["neutro", "feliz", "cetico", "surpreso", "convencido", "feliz", "surpreso"];

export const FolhaDeElenco: React.FC = () => (
  <AbsoluteFill>
    <Cenario tipo="crepusculo" lua={false}>
      {poses.map((p, i) => (
        <Personagem
          key={p}
          visual={[elenco.aristarco, elenco.estudante, elenco.platao, elenco.cleantes][i % 4]}
          altura={420}
          x={150 + i * 270}
          y={1000}
          poses={[{ t: 0, valor: p }]}
          expressoes={[{ t: 0, valor: expr[i] }]}
          fala={i === 0 ? [{ inicio: 0, fim: 99 }] : []}
          semente={`f${i}`}
        />
      ))}
    </Cenario>
  </AbsoluteFill>
);

// Folha de referência: todo o elenco, cada personagem numa pose e expressão diferentes.
// Abra no Studio (composição "Elenco") para ver como os personagens ficam.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Cenario } from "./Cenario";
import { elenco, Personagem, type Expressao, type Pose } from "./Personagem";

const poses: Pose[] = ["neutro", "acenando", "apontando", "pensando", "explicando", "bracosAbertos", "surpreso"];
const expr: Expressao[] = ["neutro", "feliz", "cetico", "surpreso", "convencido", "feliz", "surpreso"];
const nomes = Object.keys(elenco) as (keyof typeof elenco)[];
const porLinha = 8;
const linhas = Math.ceil(nomes.length / porLinha);

export const FolhaDeElenco: React.FC = () => (
  <AbsoluteFill>
    <Cenario tipo="crepusculo" lua={false}>
      {nomes.map((nome, i) => {
        const linha = Math.floor(i / porLinha);
        const col = i % porLinha;
        const altura = 1000 / linhas - 70;
        return (
          <g key={nome}>
            <Personagem
              visual={elenco[nome]}
              altura={altura}
              x={130 + col * 237}
              y={(linha + 1) * (1040 / linhas)}
              poses={[{ t: 0, valor: poses[i % poses.length] }]}
              expressoes={[{ t: 0, valor: expr[i % expr.length] }]}
              fala={i === 0 ? [{ inicio: 0, fim: 99 }] : []}
              semente={`f${i}`}
            />
            <text x={130 + col * 237} y={(linha + 1) * (1040 / linhas) + 28} fill="#ecdcb4" fontSize={22} textAnchor="middle" fontFamily="Inter">
              {nome}
            </text>
          </g>
        );
      })}
    </Cenario>
  </AbsoluteFill>
);

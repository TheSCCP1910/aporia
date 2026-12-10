// Cenas do documentário "Galileu x Igreja: o julgamento que te contaram errado".
// Cada arquivo cenas-cN.tsx cobre um capítulo; as cenas repetidas ficam em cenas-comuns.tsx.
import { Capitulo, Chamada, Fontes, Titulo } from "./cenas-comuns";
import { cenasC1 } from "./cenas-c1";

export const cenas = { Titulo, Capitulo, Chamada, Fontes, ...cenasC1 };

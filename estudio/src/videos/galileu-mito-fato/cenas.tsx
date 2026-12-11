// Cenas do documentário "Galileu x Igreja: o julgamento que te contaram errado".
// Cada arquivo cenas-cN.tsx cobre um ou dois capítulos; as cenas repetidas ficam em cenas-comuns.tsx.
import { Capitulo, Chamada, Fontes, Titulo } from "./cenas-comuns";
import { cenasC1 } from "./cenas-c1";
import { cenasC2 } from "./cenas-c2";
import { cenasC4 } from "./cenas-c4";
import { cenasC6 } from "./cenas-c6";
import { cenasC8 } from "./cenas-c8";

export const cenas = { Titulo, Capitulo, Chamada, Fontes, ...cenasC1, ...cenasC2, ...cenasC4, ...cenasC6, ...cenasC8 };

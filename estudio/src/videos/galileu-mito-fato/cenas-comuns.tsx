// Cenas que se repetem: abertura, abas de capítulo, chamada (CTA) e fontes.
import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Som, useBatida } from "../../marca/efeitos";
import { IconeCompartilhar } from "../../marca/icones";
import { elenco, Personagem } from "../../marca/Personagem";
import { cores, fontes } from "../../marca/tema";
import type { PropsCena } from "../../tipos";
import { Toscana } from "./cenarios";
import { IconeFogo, Pasta } from "./desenhos";
import { Item, Mesa, Palco169, Rotulo, tinta, travar, useProgresso, useTempo } from "./kit";

// Abertura: a pasta do processo com o título do vídeo.
export const Titulo: React.FC<PropsCena> = ({ dados }) => {
  const sub = useBatida(0.9);
  return (
    <Palco169 fundo={<Mesa />}>
      <Item x={960} y={470} em={0.05} som="impacto" volume={0.5} giro={-2}>
        <Pasta largura={1100} abre={0} etiqueta="Galileu x Igreja" sub="SANCTUM OFFICIUM · 1611-1741" />
      </Item>
      <div
        style={{
          position: "absolute",
          left: 960,
          top: 905,
          transform: `translate(-50%, -50%) scale(${sub.escala})`,
          opacity: sub.opacidade,
          fontFamily: fontes.titulo,
          fontStyle: "italic",
          fontWeight: 600,
          fontSize: 64,
          color: cores.pergaminho,
          whiteSpace: "nowrap",
        }}
      >
        {dados.titulo.split(":")[1]?.trim() ?? dados.subtitulo}
      </div>
      <Som nome="batida" em={0.9} volume={0.3} />
    </Palco169>
  );
};

// Aba de capítulo: "N · Título", tirado da nota da cena ("Aba de pasta: "1 · O homem da luneta"").
export const Capitulo: React.FC<PropsCena> = ({ cena }) => {
  const m = cena.notas.join(" ").match(/"([^"]+)"/);
  const [num, titulo] = (m ? m[1] : "· ").split("·").map((s) => s.trim());
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const entra = interpolate(frame, [0, 0.35 * fps], [1, 0], travar);
  const n = useBatida(0.25);
  return (
    <Palco169 fundo={<Mesa />}>
      <div style={{ position: "absolute", left: 260 + entra * 1400, top: 300, width: 1400, height: 520, transform: "rotate(-2deg)" }}>
        <div style={{ position: "absolute", left: 60, top: -70, width: 420, height: 90, background: "#d1a363", borderRadius: "16px 16px 0 0", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: fontes.texto, fontWeight: 800, fontSize: 40, letterSpacing: 4, color: "#4a3018" }}>
          CAPÍTULO {num}
        </div>
        <div style={{ position: "absolute", inset: 0, background: "#d1a363", borderRadius: 14, boxShadow: "14px 18px 0 rgba(0,0,0,0.35)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ fontFamily: fontes.titulo, fontWeight: 600, fontSize: 124, color: "#2a1a0c", transform: `scale(${n.escala})`, opacity: n.opacidade, textAlign: "center", lineHeight: 1 }}>
            {titulo}
          </div>
        </div>
      </div>
      <Som nome="whoosh-forte" em={0} volume={0.4} />
      <Som nome="batida" em={0.25} volume={0.35} />
    </Palco169>
  );
};

// Chamada (CTA) em forma de enquete: o público escolhe a parte dois nos comentários.
const Cicuta: React.FC<{ t: number }> = ({ t }) => (
  <svg width={t} height={t} viewBox="0 0 100 100">
    <path d="M18 22 H82 Q80 52 56 58 V78 Q70 80 72 88 H28 Q30 80 44 78 V58 Q20 52 18 22Z" fill="#c9b27a" stroke="#5a4a2a" strokeWidth={4} />
    <path d="M22 28 H78 Q74 46 50 50 Q26 46 22 28Z" fill="#6f8f3a" />
    <path d="M40 18 Q44 8 50 14 Q56 4 62 14" stroke="#8fb05a" strokeWidth={4} fill="none" />
  </svg>
);

const CartaoOpcao: React.FC<{
  numero: number;
  nome: string;
  legenda: string;
  visual: (typeof elenco)[keyof typeof elenco];
  icone: React.ReactNode;
  escolhido: number; // 0 a 1: o comentário está votando nesta opção
}> = ({ numero, nome, legenda, visual, icone, escolhido }) => (
  <div
    style={{
      width: 500,
      background: tinta.papel,
      borderRadius: 18,
      overflow: "hidden",
      transform: `scale(${1 + 0.06 * escolhido})`,
      boxShadow: `10px 14px 0 rgba(0,0,0,0.35), 0 0 ${70 * escolhido}px rgba(255,210,63,${0.9 * escolhido})`,
      outline: `${8 * escolhido}px solid ${cores.destaque}`,
    }}
  >
    <div style={{ background: "#1a1424", padding: "12px 24px", fontFamily: fontes.titulo, fontWeight: 700, fontSize: 54, color: cores.destaque, letterSpacing: 2 }}>
      {numero} · {nome}
    </div>
    <div style={{ position: "relative", height: 270 }}>
      <svg width={500} height={270} viewBox="0 0 500 270">
        <Personagem visual={visual} altura={560} x={250} y={585} expressoes={[{ t: 0, valor: "cetico" }]} semente={nome} />
      </svg>
      <div style={{ position: "absolute", right: 16, bottom: 10 }}>{icone}</div>
    </div>
    <div style={{ padding: "10px 24px 18px", fontFamily: fontes.texto, fontWeight: 700, fontSize: 30, lineHeight: 1.2, color: tinta.tinta }}>{legenda}</div>
  </div>
);

export const Chamada: React.FC<PropsCena> = ({ cena }) => {
  const t = useTempo(cena);
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const seg = frame / fps;
  // O comentário digita "Bruno", hesita, apaga e troca por "Sócrates".
  const tB = t(3, "Bruno");
  const tE = Math.max(t(4), tB + 1.2);
  const tS = tE + 0.4;
  let texto = "";
  if (seg >= tB && seg < tE) texto = "Bruno".slice(0, Math.ceil(interpolate(seg, [tB, tB + 0.45], [0, 5], travar)));
  else if (seg >= tE && seg < tS) texto = "Bruno".slice(0, Math.floor(interpolate(seg, [tE, tS - 0.05], [5, 0], travar)));
  else if (seg >= tS) texto = "Sócrates".slice(0, Math.ceil(interpolate(seg, [tS, tS + 0.6], [0, 8], travar)));
  const cursor = Math.floor(frame / 15) % 2 === 0;
  const votaBruno = useProgresso(tB, tB + 0.25) * (1 - useProgresso(tE, tE + 0.2));
  const votaSocrates = useProgresso(tS, tS + 0.25);
  const tComp = t(5, "compartilha");
  const tTchau = t(6);
  const brilho = useProgresso(tComp, tComp + 0.4);
  return (
    <Palco169>
      <Toscana ceu="crepusculo">
        <Personagem
          visual={elenco.galileu}
          altura={560}
          x={250}
          y={1010}
          poses={[
            { t: 0, valor: "explicando" },
            { t: t(3), valor: "apontando" },
            { t: tTchau, valor: "acenando" },
          ]}
          expressoes={[
            { t: 0, valor: "feliz" },
            { t: tS, valor: "surpreso" },
            { t: tComp, valor: "convencido" },
          ]}
          olhar={1}
          semente="cta"
        />
      </Toscana>
      <Rotulo x={1160} y={92} em={t(0, "quem escolhe")} texto="Parte 2: vocês decidem" cor="escuro" tamanho={54} />
      <Item x={860} y={425} em={t(1, "Giordano")} som="pop" giro={-2}>
        <CartaoOpcao numero={1} nome="BRUNO" legenda="Foi mesmo para a fogueira (Roma, 1600)" visual={elenco.bruno} icone={<IconeFogo t={92} />} escolhido={votaBruno} />
      </Item>
      <Item x={1460} y={425} em={t(2, "Sócrates")} som="pop" giro={2}>
        <CartaoOpcao numero={2} nome="SÓCRATES" legenda="Condenado à morte por Atenas (399 a.C.)" visual={elenco.socrates} icone={<Cicuta t={92} />} escolhido={votaSocrates} />
      </Item>
      <Item x={1160} y={425} em={t(2) - 0.15} som="batida" giro={0}>
        <div style={{ width: 120, height: 120, borderRadius: 60, background: cores.caneta, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: fontes.titulo, fontWeight: 800, fontSize: 52, color: "#fff", boxShadow: "6px 8px 0 rgba(0,0,0,0.35)" }}>
          OU
        </div>
      </Item>
      <Item x={1000} y={770} em={tB - 0.35} som="pop" giro={-1}>
        <div style={{ width: 640, background: "#fff", borderRadius: 22, padding: "20px 30px", boxShadow: "10px 14px 0 rgba(0,0,0,0.35)" }}>
          <div style={{ fontFamily: fontes.texto, fontWeight: 600, fontSize: 28, color: "#666" }}>Adicione um comentário…</div>
          <div style={{ fontFamily: fontes.texto, fontWeight: 800, fontSize: 80, color: "#111", marginTop: 4, height: 96 }}>
            {texto}
            <span style={{ opacity: cursor ? 1 : 0, color: cores.caneta }}>|</span>
          </div>
        </div>
      </Item>
      <Som nome="digitar" em={tB} volume={0.4} />
      <Som nome="digitar" em={tS} volume={0.4} />
      <Rotulo x={1570} y={790} em={t(4, "mais votado")} ate={tComp - 0.1} texto="o mais votado vira vídeo" cor="caneta" tamanho={40} giro={-4} />
      <Item x={1480} y={775} em={tComp} som="batida" giro={-3}>
        <div style={{ display: "flex", alignItems: "center", gap: 20, background: cores.destaque, padding: "18px 34px", borderRadius: 16, boxShadow: `6px 8px 0 rgba(0,0,0,0.35), 0 0 ${40 * brilho}px rgba(255,210,63,0.8)` }}>
          <IconeCompartilhar tamanho={70} cor="#1a1424" />
          <span style={{ fontFamily: fontes.texto, fontWeight: 800, fontSize: 62, color: "#1a1424" }}>Compartilha!</span>
        </div>
      </Item>
    </Palco169>
  );
};

// Fontes: duas colunas em letra pequena, entrando em sequência (as mesmas vão para a descrição).
export const Fontes: React.FC<PropsCena> = ({ dados }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const metade = Math.ceil(dados.fontes.length / 2);
  const colunas = [dados.fontes.slice(0, metade), dados.fontes.slice(metade)];
  return (
    <Palco169 fundo={<Mesa luz={false} />}>
      <div style={{ position: "absolute", left: 110, top: 60, fontFamily: fontes.titulo, fontWeight: 600, fontSize: 76, color: cores.ouro }}>Fontes</div>
      <div style={{ position: "absolute", left: 110, right: 110, top: 170, display: "flex", gap: 60 }}>
        {colunas.map((col, c) => (
          <div key={c} style={{ flex: 1 }}>
            {col.map((f, i) => {
              const k = c * metade + i;
              const o = interpolate(frame, [(0.1 + k * 0.08) * fps, (0.25 + k * 0.08) * fps], [0, 1], travar);
              return (
                <div
                  key={i}
                  style={{
                    opacity: o,
                    fontFamily: fontes.texto,
                    fontSize: 21,
                    lineHeight: 1.32,
                    color: cores.pergaminho,
                    borderLeft: `4px solid ${cores.ouro}`,
                    paddingLeft: 16,
                    marginBottom: 12,
                  }}
                >
                  {f}
                </div>
              );
            })}
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", left: 110, bottom: 40, fontFamily: fontes.texto, fontSize: 22, color: tinta.debate }}>
        Citações de documentos: tradução nossa do italiano e do latim (Edizione Nazionale), conferida com Finocchiaro (1989). Diagramas fora de escala.
      </div>
    </Palco169>
  );
};

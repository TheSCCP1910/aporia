// Short "3 mentiras que te contaram sobre Galileu" (~1 min, 9:16), derivado do documentário galileu-mito-fato.
// Mesmas fontes do documentário: ata de 21/6/1633 e sentença de 22/6/1633 (Opere XIX; Finocchiaro 1989),
// Baretti 1757 p. 52, Firpo 1993 (Bruno). Regra do short: uma virada a cada 3-4 s, soco de câmera nas
// palavras de impacto, e o fim ("Afinal...") volta para o quadro do gancho, para emendar em loop.
//
// Palco vertical fixo de 1080×1920. Zonas: aparte no topo (y 300-490, enquanto aparece), legenda em
// y 1270-1450, interface do Shorts embaixo (y > 1500) e à direita (x > 920, y > 1000). O conteúdo
// importante fica em x 60-1020, y 150-1250.
import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Figurinha, Som, Soco, useTremor } from "../../marca/efeitos";
import { IconeCompartilhar } from "../../marca/icones";
import { elenco, Personagem } from "../../marca/Personagem";
import { cores, fontes, useLayout } from "../../marca/tema";
import type { PropsCena } from "../../tipos";
import { CeuNoturno, Roma, Toscana, Tribunal } from "../galileu-mito-fato/cenarios";
import { IconeCorrente, IconeFogo, IconeGrade, Pasta } from "../galileu-mito-fato/desenhos";
import { Alegacao, Item, Letreiro, Mesa, Papel, Rotulo, tinta, travar, useProgresso, useTempo, Veredito } from "../galileu-mito-fato/kit";

const SLUG = "galileu-tres-mentiras";

// ---------- palco vertical ----------
const Palco916: React.FC<{ children: React.ReactNode; fundo?: React.ReactNode }> = ({ children, fundo }) => {
  const { width, height, vertical } = useLayout();
  const escala = vertical ? width / 1080 : height / 1920;
  const esquerda = (width - 1080 * escala) / 2;
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#0b0a14" }}>
      {fundo}
      <div style={{ position: "absolute", left: esquerda, top: 0, width: 1080, height: 1920, transform: `scale(${escala})`, transformOrigin: "0 0" }}>{children}</div>
    </AbsoluteFill>
  );
};

// Camada que entra e sai (palco vertical).
const CamadaV: React.FC<{ de?: number; ate?: number; children: React.ReactNode; filtro?: string }> = ({ de, ate, children, filtro }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = de === undefined ? 1 : interpolate(frame, [(de - 0.05) * fps, (de + 0.2) * fps], [0, 1], travar);
  const b = ate === undefined ? 1 : interpolate(frame, [(ate - 0.2) * fps, ate * fps], [1, 0], travar);
  const o = Math.min(a, b);
  if (o <= 0) return null;
  return <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, opacity: o, filter: filtro, overflow: "hidden" }}>{children}</div>;
};

// SVG com coordenadas do palco vertical.
const DesenhoV: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: "absolute", inset: 0 }} width={1080} height={1920} viewBox="0 0 1080 1920">
    {children}
  </svg>
);

// Um cenário de 1920×1080 do documentário, ampliado para a altura do vertical e recortado em torno de cx.
const Vista: React.FC<{ cx?: number; children: React.ReactNode }> = ({ cx = 960, children }) => {
  const s = 1920 / 1080;
  return <div style={{ position: "absolute", left: 540 - cx * s, top: 0, width: 1920, height: 1080, transform: `scale(${s})`, transformOrigin: "0 0" }}>{children}</div>;
};

// Aparece (opacidade) num intervalo, dentro de um SVG.
const Mostra: React.FC<{ de?: number; ate?: number; children: React.ReactNode }> = ({ de = 0, ate, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = interpolate(frame, [de * fps, (de + 0.2) * fps], [0, 1], travar);
  const b = ate === undefined ? 1 : interpolate(frame, [(ate - 0.2) * fps, ate * fps], [1, 0], travar);
  const o = Math.min(a, b);
  return o > 0 ? <g opacity={o}>{children}</g> : null;
};

// Número que sobe (texto simples, na fonte do pai).
const Numero: React.FC<{ de: number; ate: number; em: number; duracao?: number }> = ({ de, ate, em, duracao = 0.7 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = interpolate(frame, [em * fps, (em + duracao) * fps], [0, 1], travar);
  return <>{Math.round(de + (ate - de) * (1 - Math.pow(1 - p, 3)))}</>;
};

// Galileu do gancho: mesmo quadro no começo e no fim (loop).
const GalileuCentro: React.FC<{ semente: string; pose?: "neutro" | "surpreso" | "pensando" }> = ({ semente, pose = "neutro" }) => (
  <Personagem visual={elenco.galileu} altura={760} x={540} y={1720} poses={[{ t: 0, valor: pose }]} expressoes={[{ t: 0, valor: "cetico" }]} olhar={0} semente={semente} />
);

// Etiqueta "MENTIRA n" no topo de cada bloco.
const Mentira: React.FC<{ n: number; em?: number; ate?: number }> = ({ n, em = 0.05, ate }) => (
  <Rotulo x={540} y={185} em={em} ate={ate} texto={`MENTIRA ${n}`} cor="caneta" tamanho={60} giro={-3} som="batida" />
);

// Cartão com ícone (gancho).
const CartaoIcone: React.FC<{ icone: React.ReactNode; texto: string; risco: number }> = ({ icone, texto, risco }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = interpolate(frame, [risco * fps, (risco + 0.25) * fps], [0, 1], travar);
  return (
    <div style={{ width: 260, height: 310, background: tinta.papel, boxShadow: "8px 10px 0 rgba(0,0,0,0.4)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14, position: "relative" }}>
      {icone}
      <div style={{ fontFamily: fontes.texto, fontWeight: 800, fontSize: 38, color: tinta.tinta, textAlign: "center", lineHeight: 1.05 }}>{texto}</div>
      <svg width={260} height={310} style={{ position: "absolute", inset: 0 }}>
        <line x1={30} y1={30} x2={30 + 200 * p} y2={30 + 250 * p} stroke={cores.caneta} strokeWidth={14} strokeLinecap="round" opacity={p > 0 ? 1 : 0} />
        <line x1={230} y1={30} x2={230 - 200 * p} y2={30 + 250 * p} stroke={cores.caneta} strokeWidth={14} strokeLinecap="round" opacity={p > 0 ? 1 : 0} />
      </svg>
    </div>
  );
};

// Fogueira desenhada (chamas tremulando; apaga com `apaga` de 0 a 1).
const Fogueira: React.FC<{ x: number; y: number; escala?: number; apaga?: number }> = ({ x, y, escala = 1, apaga = 0 }) => {
  const frame = useCurrentFrame();
  const f = 1 - apaga;
  const tremor = (k: number) => 1 + Math.sin(frame / 3 + k) * 0.06;
  return (
    <g transform={`translate(${x} ${y}) scale(${escala})`}>
      <rect x={-170} y={-30} width={340} height={46} rx={20} fill="#6b4428" transform="rotate(12)" />
      <rect x={-170} y={-30} width={340} height={46} rx={20} fill="#7c5030" transform="rotate(-12)" />
      <g transform={`scale(${f * tremor(0)} ${f * tremor(1.3)})`} opacity={f}>
        <path d="M0 -380 C60 -260 150 -200 130 -90 C115 -10 60 20 0 20 C-70 20 -125 -20 -125 -100 C-125 -180 -40 -210 -40 -300 C-10 -250 -5 -220 0 -200 C20 -250 10 -320 0 -380Z" fill="#f08a3c" />
        <path d="M0 -210 C35 -150 80 -120 70 -60 C62 -10 30 12 0 12 C-40 12 -70 -15 -66 -60 C-62 -105 -20 -130 0 -210Z" fill={cores.sol} />
      </g>
      {apaga > 0.2 ? (
        <g opacity={Math.min(1, apaga) * 0.6}>
          {[0, 1, 2].map((i) => (
            <circle key={i} cx={-30 + i * 30} cy={-60 - apaga * 160 - i * 40} r={26 + i * 8} fill="#8a8796" />
          ))}
        </g>
      ) : null}
    </g>
  );
};

// ---------- 1. gancho ----------
const Gancho: React.FC<PropsCena> = ({ cena }) => {
  const t = useTempo(cena);
  const tTres = t(0, "três");
  const t1 = t(1);
  return (
    <Soco tempos={[tTres, t(0, "Galileu"), t(1, "estranha")]}>
      <Palco916 fundo={<Mesa />}>
        <DesenhoV>
          <GalileuCentro semente="gancho" pose={undefined} />
        </DesenhoV>
        <Letreiro x={540} y={250} em={tTres} texto="3 MENTIRAS" tamanho={140} som="impacto" giro={-2} />
        <Rotulo x={540} y={385} em={t(0, "Galileu")} texto="que te contaram sobre Galileu" cor="escuro" tamanho={44} som={null} />
        {[
          { x: 235, icone: <IconeFogo t={130} />, texto: "fogueira" },
          { x: 540, icone: <IconeCorrente t={130} />, texto: "tortura" },
          { x: 845, icone: <div style={{ fontFamily: fontes.titulo, fontStyle: "italic", fontWeight: 700, fontSize: 56, color: tinta.tinta, height: 130, display: "flex", alignItems: "center" }}>“Eppur…”</div>, texto: "a frase" },
        ].map((c, i) => (
          <Item key={c.texto} x={c.x} y={650} em={tTres + 0.15 + i * 0.22} giro={[-4, 2, -2][i]} som="swipe">
            <CartaoIcone icone={c.icone} texto={c.texto} risco={t1 + 0.1 + i * 0.18} />
          </Item>
        ))}
        {[0, 1, 2].map((i) => (
          <Som key={i} nome="caneta" em={t1 + 0.1 + i * 0.18} volume={0.25} />
        ))}
        <Rotulo x={540} y={890} em={t(1, "verdade")} texto="e a verdade?" cor="destaque" tamanho={60} giro={-3} som="ding" />
        <Figurinha tipo="interrogacao" em={t(1, "estranha")} x={830} y={860} tamanho={130} giro={10} />
      </Palco916>
    </Soco>
  );
};

// ---------- 2. fogueira ----------
const FogueiraCena: React.FC<PropsCena> = ({ cena }) => {
  const t = useTempo(cena);
  const t1 = t(1);
  const t2 = t(2);
  const t3 = t(3);
  const t4 = t(4);
  const apaga = useProgresso(t1, t1 + 0.6);
  return (
    <Soco tempos={[t(0, "fogueira"), t1, t(2, "setenta"), t(3, "Bruno")]}>
      <Palco916>
        <CamadaV ate={t2}>
          <Vista>
            <CeuNoturno />
          </Vista>
          <DesenhoV>
            <rect x={0} y={1460} width={1080} height={460} fill="#141022" />
            <Fogueira x={420} y={1240} escala={1.15} apaga={apaga} />
            <Personagem visual={elenco.galileu} altura={640} x={830} y={1640} poses={[{ t: 0, valor: "pensando" }, { t: t1, valor: "bracosAbertos" }]} expressoes={[{ t: 0, valor: "cetico" }, { t: t1, valor: "convencido" }]} olhar={-1} espelhar semente="fog" />
          </DesenhoV>
          <Mentira n={1} />
          <Alegacao texto="Galileu morreu na fogueira" tipo="LENDA" em={t(0, "Galileu")} emCarimbo={t1} x={500} y={390} largura={860} tamanho={56} />
          <Som nome="fiasco" em={t1 + 0.1} volume={0.3} />
        </CamadaV>
        <CamadaV de={t2} ate={t3}>
          <Vista cx={1100}>
            <Toscana ceu="noite" />
          </Vista>
          <DesenhoV>
            <rect x={780} y={1080} width={70} height={240} rx={8} fill="#f4efe4" />
            <ellipse cx={815} cy={1060} rx={20} ry={40} fill={cores.sol} />
            <Personagem visual={elenco.galileu} altura={720} x={380} y={1700} poses={[{ t: 0, valor: "neutro" }]} expressoes={[{ t: 0, valor: "feliz" }]} olhar={1} semente="arc" />
          </DesenhoV>
          <Letreiro x={540} y={230} em={t2} texto="Arcetri, 8/1/1642" tamanho={84} />
          <Item x={540} y={520} em={t(2, "setenta")} som="impacto">
            <div style={{ fontFamily: fontes.titulo, fontWeight: 700, fontSize: 220, color: cores.pergaminho, lineHeight: 1, WebkitTextStroke: "4px #0a0818", paintOrder: "stroke fill" }}>
              <Numero de={1} ate={77} em={t(2, "setenta")} /> <span style={{ fontSize: 90 }}>anos</span>
            </div>
          </Item>
          <Rotulo x={540} y={700} em={t(2, "casa")} texto="de velho, em casa" cor="destaque" tamanho={52} />
        </CamadaV>
        <CamadaV de={t3}>
          <Vista>
            <Roma ceu="noite" />
          </Vista>
          <DesenhoV>
            <Mostra ate={t4}>
              <Personagem visual={elenco.bruno} altura={700} x={540} y={1560} poses={[{ t: 0, valor: "neutro" }]} expressoes={[{ t: 0, valor: "neutro" }]} olhar={0} semente="bru" />
            </Mostra>
          </DesenhoV>
          <Letreiro x={540} y={600} em={t(3, "Bruno")} ate={t4} texto="Giordano Bruno" tamanho={100} som="tambor" />
          <Rotulo x={540} y={720} em={t(3, "1600")} ate={t4} texto="Roma, 1600 · esse foi queimado" cor="caneta" tamanho={44} />
          <Item x={285} y={900} em={t4} giro={-4} som="swipe">
            <Pasta largura={460} abre={0} etiqueta="Processo Bruno" sub="1592-1600" aba="BRUNO" />
          </Item>
          <Item x={795} y={920} em={t4 + 0.2} giro={3} som="swipe">
            <Pasta largura={460} abre={0} etiqueta="Processo Galileu" sub="1616 · 1633" aba="GALILEI" />
          </Item>
          <Letreiro x={540} y={600} em={t(4, "outra história")} texto="≠" tamanho={200} cor={cores.destaque} som="batida" />
        </CamadaV>
      </Palco916>
    </Soco>
  );
};

// ---------- 3. tortura ----------
const Tortura: React.FC<PropsCena> = ({ cena }) => {
  const t = useTempo(cena);
  const t1 = t(1);
  const t2 = t(2);
  const t4 = t(4);
  const tremor = useTremor(t(0, "torturado"), 12);
  return (
    <Soco tempos={[t(0, "torturado"), t2, t(3, "quiserem"), t4]}>
      <Palco916 fundo={<Mesa />}>
        <Mentira n={2} />
        <div style={{ position: "absolute", inset: 0, transform: tremor }}>
          <Item x={540} y={370} em={t(0, "torturado") - 0.25} ate={t2 - 0.05} giro={-2} som="swipe">
            <div style={{ width: 860, padding: "26px 40px", background: tinta.papel, fontFamily: fontes.titulo, fontStyle: "italic", fontWeight: 600, fontSize: 60, color: tinta.tinta, textAlign: "center", boxShadow: "10px 12px 0 rgba(0,0,0,0.35)" }}>
              “Galileu foi torturado”
            </div>
          </Item>
        </div>
        <DesenhoV>
          <Mostra de={t1}>
            <Personagem visual={elenco.galileu} altura={600} x={250} y={1780} poses={[{ t: 0, valor: "neutro" }, { t: t(3, "mãos"), valor: "bracosAbertos" }]} expressoes={[{ t: 0, valor: "cetico" }, { t: t(3, "mãos"), valor: "neutro" }]} olhar={1} semente="tor" />
            <Personagem visual={elenco.dominicano} altura={620} x={860} y={1780} poses={[{ t: 0, valor: "apontando" }]} expressoes={[{ t: 0, valor: "cetico" }]} olhar={-1} espelhar semente="tdo" />
          </Mostra>
        </DesenhoV>
        <Item x={540} y={880} em={t1} giro={-1} som="swipe" queda>
          <Papel
            largura={960}
            fonte="manuscrito"
            rubrica="Ata de 21/6/1633 · Opere XIX · tradução nossa"
            tamanho={40}
            linhas={[
              { texto: "Dito a ele que diga a verdade," },
              { texto: "senão se recorrerá à tortura,", destaque: t(2, "sim"), corDestaque: "#ffb3a8" },
              { texto: "respondeu: “…estou aqui nas mãos", destaque: t(3, "mãos") },
              { texto: "de vocês; façam o que quiserem.”", destaque: t(3, "quiserem") },
              { texto: "…foi mandado de volta ao seu lugar.", destaque: t(4, "volta") },
            ]}
          />
        </Item>
        <Veredito tipo="FATO" em={t(2, "sim")} x={800} y={590} giro={8} tamanho={84} />
        <Rotulo x={800} y={680} em={t(2, "sim") + 0.15} texto="ameaçado" cor="papel" tamanho={40} som={null} />
        <Veredito tipo="LENDA" em={t4} x={400} y={420} giro={-10} tamanho={120} />
        <Rotulo x={400} y={540} em={t4 + 0.15} texto="torturado" cor="papel" tamanho={44} som={null} />
      </Palco916>
    </Soco>
  );
};

// ---------- 4. eppur si muove ----------
const Eppur: React.FC<PropsCena> = ({ cena }) => {
  const t = useTempo(cena);
  const t1 = t(1);
  const t2 = t(2);
  const tPe = t(0, "pé");
  const tremor = useTremor(tPe, 18);
  const sepia = useProgresso(t1, t1 + 0.3);
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ano = Math.round(interpolate(frame, [(t(2, "1757") - 0.2) * fps, (t(2, "1757") + 0.6) * fps], [1633, 1757], travar));
  return (
    <Soco tempos={[tPe, t(0, "muove"), t1, t(2, "1757")]}>
      <Palco916>
        <CamadaV ate={t2} filtro={`sepia(${sepia}) contrast(${1 + 0.1 * sepia})`}>
          <div style={{ position: "absolute", inset: 0, transform: tremor }}>
            <Vista cx={700}>
              <Tribunal>
                <Personagem visual={elenco.galileu} altura={560} x={700} y={1000} poses={[{ t: 0, valor: "neutro" }, { t: tPe, valor: "apontando" }]} expressoes={[{ t: 0, valor: "cetico" }, { t: tPe, valor: "convencido" }]} olhar={0} semente="epp" />
              </Tribunal>
            </Vista>
          </div>
          {sepia > 0 ? <div style={{ position: "absolute", inset: 40, border: `${26 * sepia}px solid #efe6d2`, boxShadow: "0 0 0 2000px rgba(5,7,15,0.25)" }} /> : null}
        </CamadaV>
        <Mentira n={3} ate={t2} />
        <Som nome="impacto" em={tPe} volume={0.35} />
        <Letreiro x={540} y={360} em={t(0, "Eppur")} ate={t2} texto="“Eppur si muove”" tamanho={96} som="batida" />
        <Rotulo x={540} y={480} em={t(0, "muove")} ate={t2} texto="“e, no entanto, ela se move”" cor="papel" tamanho={40} som={null} />
        <Rotulo x={540} y={640} em={t1} ate={t2} texto="ninguém registrou na época" cor="caneta" tamanho={50} som="fiasco" />
        <Rotulo x={540} y={1120} em={t(1, "época")} ate={t2} texto="nem a ata, nem o 1º biógrafo" cor="escuro" tamanho={40} />
        <CamadaV de={t2}>
          <Mesa />
          <Item x={540} y={300} em={t2} som="tambor">
            <div style={{ fontFamily: fontes.titulo, fontWeight: 700, fontSize: 200, color: cores.pergaminho, lineHeight: 1, WebkitTextStroke: "4px #0a0818", paintOrder: "stroke fill" }}>{ano}</div>
          </Item>
          <Rotulo x={540} y={450} em={t(2, "cento")} texto="+124 anos depois" cor="destaque" tamanho={56} />
          <Item x={540} y={790} em={t(2, "impressa")} giro={-2} som="swipe" queda>
            <Papel
              largura={940}
              fonte="impresso"
              rubrica="G. Baretti, The Italian Library · Londres, 1757, p. 52"
              tamanho={40}
              linhas={[
                { texto: "“…stamping with his foot," },
                { texto: "in a contemplative mood," },
                { texto: "said, Eppur si move…”", destaque: t(2, "1757") },
              ]}
            />
          </Item>
          <Veredito tipo="LENDA" em={t(2, "depois")} x={760} y={1060} giro={-10} tamanho={110} />
        </CamadaV>
      </Palco916>
    </Soco>
  );
};

// ---------- 5. a verdade ----------
const Verdade: React.FC<PropsCena> = ({ cena }) => {
  const t = useTempo(cena);
  const t1 = t(1);
  const t2 = t(2);
  const t3 = t(3);
  return (
    <Soco tempos={[t(0, "verdade"), t(1, "condenado"), t(2, "amigo"), t(2, "ridicularizado"), t(3, "joelhos")]}>
      <Palco916 fundo={<Mesa />}>
        <CamadaV ate={t2}>
          <Rotulo x={540} y={190} em={0.05} texto="Então, meu nobre…" cor="escuro" tamanho={46} som={null} />
          <Letreiro x={540} y={330} em={t(0, "verdade")} texto="A VERDADE" tamanho={150} som="impacto" giro={-2} />
          <Item x={540} y={780} em={t1} giro={-2} som="swipe" queda>
            <Papel largura={900} fonte="manuscrito" rubrica="Sentença · 22/6/1633 · Opere XIX" titulo="…vehementemente sospetto d'heresia" tamanho={38} linhas={[{ texto: "(veementemente suspeito de heresia)" }]} />
          </Item>
          <Veredito tipo="FATO" em={t(1, "condenado")} x={790} y={600} giro={8} tamanho={100} />
          <Rotulo x={790} y={1000} em={t(1, "condenado") + 0.1} texto="CONDENADO" cor="caneta" tamanho={56} som={null} />
        </CamadaV>
        <CamadaV de={t2} ate={t3}>
          <Mesa />
          <DesenhoV>
            <Personagem visual={elenco.urbano} altura={800} x={540} y={1720} poses={[{ t: 0, valor: "neutro" }, { t: t(2, "ridicularizado"), valor: "pensando" }]} expressoes={[{ t: 0, valor: "feliz" }, { t: t(2, "ridicularizado"), valor: "cetico" }]} olhar={0} semente="urb" />
          </DesenhoV>
          <Letreiro x={540} y={230} em={t(2, "Urbano")} texto="Urbano VIII" tamanho={110} />
          <Rotulo x={540} y={360} em={t(2, "amigo")} texto="amigo de Galileu" cor="destaque" tamanho={50} />
          <Item x={300} y={650} em={t(2, "livro")} giro={-6} som="swipe">
            <div style={{ width: 340, padding: "22px 20px", background: "#e9dfc8", boxShadow: "8px 10px 0 rgba(0,0,0,0.4)", textAlign: "center", fontFamily: fontes.titulo, color: tinta.tinta }}>
              <div style={{ fontSize: 44, fontWeight: 700 }}>Dialogo</div>
              <div style={{ fontSize: 30 }}>Florença, 1632</div>
              <div style={{ fontFamily: fontes.texto, fontSize: 26, fontWeight: 700, marginTop: 10, color: cores.caneta }}>com Simplício</div>
            </div>
          </Item>
          <Rotulo x={740} y={590} em={t(2, "ridicularizado")} texto="se sentiu ridicularizado?" cor="caneta" tamanho={40} giro={3} />
          <Veredito tipo="DEBATE" em={t(2, "historiadores")} x={760} y={770} giro={-8} tamanho={72} />
        </CamadaV>
        <CamadaV de={t3}>
          <Vista cx={1100}>
            <Toscana ceu="crepusculo" />
          </Vista>
          <DesenhoV>
            <Personagem visual={elenco.galileu} altura={700} x={330} y={1700} poses={[{ t: 0, valor: "pensando" }]} expressoes={[{ t: 0, valor: "neutro" }]} olhar={1} semente="dom" />
          </DesenhoV>
          <Rotulo x={540} y={210} em={t3} texto="abjurou de joelhos · 22/6/1633" cor="escuro" tamanho={44} />
          <Item x={720} y={560} em={t(3, "prisão")} som="batida">
            <IconeGrade t={260} />
          </Item>
          <Rotulo x={720} y={760} em={t(3, "prisão")} texto="prisão domiciliar" cor="caneta" tamanho={52} />
          <Item x={720} y={900} em={t(3, "oito")} som="contador">
            <div style={{ fontFamily: fontes.titulo, fontWeight: 700, fontSize: 96, color: cores.pergaminho, WebkitTextStroke: "3px #0a0818", paintOrder: "stroke fill", whiteSpace: "nowrap" }}>
              <Numero de={1} ate={8} em={t(3, "oito")} duracao={0.6} /> anos
            </div>
          </Item>
          <Rotulo x={720} y={1030} em={t(3, "oito") + 0.3} texto="1633 → 1642" cor="papel" tamanho={40} som={null} />
        </CamadaV>
      </Palco916>
    </Soco>
  );
};

// ---------- 6. chamada (volta para o gancho) ----------
const Chamada: React.FC<PropsCena> = ({ cena }) => {
  const t = useTempo(cena);
  const t1 = t(1);
  const t2 = t(2);
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const palavra = "Galileu";
  const nLetras = Math.round(interpolate(frame, [(t(1, "Galileu") - 0.3) * fps, (t(1, "Galileu") + 0.5) * fps], [0, palavra.length], travar));
  const cursor = Math.floor(frame / 8) % 2 === 0;
  return (
    <Soco tempos={[t(0, "vídeo longo"), t(1, "Galileu"), t(1, "queimado")]}>
      <Palco916 fundo={<Mesa />}>
        <CamadaV ate={t2}>
          <Rotulo x={540} y={200} em={0.05} texto="documentário completo no canal" cor="destaque" tamanho={46} />
          <Item x={540} y={560} em={t(0, "julgamento")} giro={-2} som="swipe" queda>
            <div style={{ position: "relative", width: 940, height: 529, border: "10px solid #efe6d2", boxShadow: "12px 14px 0 rgba(0,0,0,0.45)" }}>
              <Img src={staticFile(`videos/${SLUG}/thumb-doc.png`)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              <div style={{ position: "absolute", left: "50%", top: "50%", width: 150, height: 106, marginLeft: -75, marginTop: -53, background: "#e8262b", borderRadius: 28, display: "flex", alignItems: "center", justifyContent: "center", opacity: 0.92 }}>
                <svg width={60} height={60} viewBox="0 0 60 60">
                  <path d="M14 8 L52 30 L14 52Z" fill="#fff" />
                </svg>
              </div>
            </div>
          </Item>
          <Item x={540} y={970} em={t1} som="pop">
            <div style={{ width: 860, background: "#fff", borderRadius: 22, padding: "20px 30px", boxShadow: "8px 10px 0 rgba(0,0,0,0.35)" }}>
              <div style={{ fontFamily: fontes.texto, fontWeight: 600, fontSize: 30, color: "#666" }}>Adicione um comentário…</div>
              <div style={{ fontFamily: fontes.texto, fontWeight: 800, fontSize: 72, color: "#111", minHeight: 86 }}>
                {palavra.slice(0, nLetras)}
                {cursor ? <span style={{ color: cores.caneta }}>|</span> : null}
              </div>
            </div>
          </Item>
          {nLetras > 0 && nLetras < palavra.length ? <Som nome="digitar" em={t(1, "Galileu") - 0.3} volume={0.25} /> : null}
          <Item x={540} y={1150} em={t(1, "manda")} giro={-3} som="whoosh">
            <div style={{ display: "flex", alignItems: "center", gap: 16, background: cores.destaque, padding: "14px 28px", borderRadius: 16, boxShadow: "6px 8px 0 rgba(0,0,0,0.35)" }}>
              <IconeCompartilhar tamanho={60} cor="#1a1424" />
              <span style={{ fontFamily: fontes.texto, fontWeight: 800, fontSize: 44, color: "#1a1424" }}>pra quem acha que foi fogueira 🔥</span>
            </div>
          </Item>
        </CamadaV>
        {/* "Afinal...": o quadro do gancho volta, para emendar no começo. */}
        <CamadaV de={t2}>
          <DesenhoV>
            <GalileuCentro semente="gancho" />
          </DesenhoV>
        </CamadaV>
      </Palco916>
    </Soco>
  );
};

export const cenas: Record<string, React.FC<PropsCena>> = { Gancho, Fogueira: FogueiraCena, Tortura, Eppur, Verdade, Chamada };

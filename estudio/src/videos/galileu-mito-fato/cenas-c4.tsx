// Capítulos 4 ("1616") e 5 ("O amigo no trono").
// Fontes: Foscarini, Lettera sopra l'opinione de' Pittagorici e del Copernico (Nápoles, 1615); Belarmino a
// Foscarini, 12/4/1615 (Opere XII, 171-172); parecer dos consultores, 24/2/1616; minuta de 26/2/1616;
// decreto do Índice, 5/3/1616; atestado de Belarmino, 26/5/1616 (Opere XIX); Bessel (1838) para a
// paralaxe; Il Saggiatore (Roma, 1623); Dialogo (Florença, 1632), quarto dia (marés, "fanciullezze",
// argumento final de Simplício e resposta de Salviati); consistório de 8/3/1632 (Artigas e Shea, 2003).
import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Contador, Som, useTremor } from "../../marca/efeitos";
import { elenco, Personagem, type Visual } from "../../marca/Personagem";
import { cores, fontes } from "../../marca/tema";
import type { PropsCena } from "../../tipos";
import { CeuNoturno, Gabinete, Palacio, Roma, Tribunal } from "./cenarios";
import { Cartao, LUGARES, LuaDesenho, MapaEuropa, MapaItalia, Sol, Terra } from "./desenhos";
import { Alegacao, Circulo, Desenho, Item, Letreiro, Lupa, Mesa, Palco169, Papel, Rotulo, travar, useProgresso, useTempo, Veredito } from "./kit";
import { Balao, Camada, SeloCera, Surge, useAno } from "./pecas";

// Os três personagens do Diálogo (não são retratos: são personagens de um livro).
const salviati: Visual = { pele: "#e3b694", cabelo: "#3a2a20", estiloCabelo: "curto", barba: "curta", roupa: "#2b2f4a", gola: "#f1ece0", sandalia: "#141215" };
const sagredo: Visual = { pele: "#dcae88", cabelo: "#6b4a2e", estiloCabelo: "longo", barba: "curta", roupa: "#7a2230", gola: "#f1ece0", sandalia: "#141215" };
const simplicio: Visual = { pele: "#e0b48c", cabelo: "#d9d4cc", estiloCabelo: "calvo-lados", barba: "longa", roupa: "#5a4a3a", traje: "batina", sandalia: "#3a2a1e" };

// Livro de capa simples (para o decreto do Índice).
const Livro: React.FC<{ titulo: string; autor: string; cor: string; faixa?: { texto: string; em: number; cor: string }; x?: number }> = ({ titulo, autor, cor, faixa }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = faixa ? interpolate(frame, [faixa.em * fps, (faixa.em + 0.25) * fps], [0, 1], travar) : 0;
  return (
    <div style={{ position: "relative", width: 230, height: 310, background: cor, border: `4px solid ${cores.ouro}`, borderRadius: "4px 12px 12px 4px", boxShadow: "10px 12px 0 rgba(0,0,0,0.35)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", padding: 16 }}>
      <div style={{ fontFamily: fontes.titulo, fontWeight: 700, fontSize: 30, color: cores.ouro, lineHeight: 1.1 }}>{titulo}</div>
      <div style={{ fontFamily: fontes.texto, fontWeight: 600, fontSize: 20, color: cores.pergaminho, marginTop: 12 }}>{autor}</div>
      {faixa ? (
        <div style={{ position: "absolute", left: -20, right: -20, top: 200, background: faixa.cor, color: "#fff", fontFamily: fontes.texto, fontWeight: 900, fontSize: 24, padding: "8px 0", transform: `rotate(-8deg) scale(${0.6 + 0.4 * p})`, opacity: p, boxShadow: "4px 6px 0 rgba(0,0,0,0.3)" }}>
          {faixa.texto}
        </div>
      ) : null}
    </div>
  );
};

// Abelha do brasão Barberini.
const Abelha: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={-10} cy={-16} rx={16} ry={10} fill="rgba(255,255,255,0.8)" transform="rotate(-20 -10 -16)" />
    <ellipse cx={10} cy={-16} rx={16} ry={10} fill="rgba(255,255,255,0.8)" transform="rotate(20 10 -16)" />
    <ellipse cx={0} cy={0} rx={14} ry={22} fill="#f2c23a" />
    <rect x={-14} y={-6} width={28} height={6} fill="#1a1424" />
    <rect x={-13} y={6} width={26} height={6} fill="#1a1424" />
    <circle cx={0} cy={-24} r={9} fill="#1a1424" />
  </g>
);

// ---------- Foscarini ----------
const Foscarini: React.FC<PropsCena> = ({ cena }) => {
  const t = useTempo(cena);
  const t1 = t(1);
  return (
    <Palco169 fundo={<Mesa />}>
      <Item x={600} y={470} em={0.1} giro={-3} som="swipe" queda>
        <Papel largura={720} fonte="impresso" rubrica="P. A. Foscarini, carmelita · Nápoles, 1615" titulo="Lettera sopra l'opinione de' Pittagorici e del Copernico" tamanho={30} linhas={[{ texto: "…a mobilidade da Terra e a estabilidade do Sol…" }, { texto: "…conciliadas com a Sagrada Escritura…" }]} />
      </Item>
      <Rotulo x={600} y={760} em={t(0, "combinavam")} texto="Copérnico + Bíblia = combinam?" cor="destaque" tamanho={44} />
      <Desenho>
        <Surge em={t1 - 0.2}>
          <Personagem visual={elenco.belarmino} altura={580} x={1640} y={1000} poses={[{ t: 0, valor: "explicando" }]} expressoes={[{ t: 0, valor: "cetico" }, { t: t(2), valor: "convencido" }]} olhar={-1} espelhar semente="fosb" />
        </Surge>
      </Desenho>
      <Item x={1220} y={560} em={t1} giro={4} som="swipe" queda>
        <Papel largura={520} fonte="manuscrito" rubrica="Roma, 12 aprile 1615" titulo="Al P. Foscarini" tamanho={28} linhas={[{ texto: "Molto Reverendo Padre…" }, { texto: "…" }]} />
      </Item>
      <Rotulo x={1220} y={300} em={t1 + 0.2} texto="Roberto Belarmino responde" cor="escuro" tamanho={38} />
      <Rotulo x={900} y={180} em={t(2, "esperta")} texto="mais esperta do que a lenda" cor="destaque" tamanho={48} giro={-3} som="brilho" />
    </Palco169>
  );
};

// ---------- os três pontos de Belarmino ----------
const Belarmino: React.FC<PropsCena> = ({ cena }) => {
  const t = useTempo(cena);
  return (
    <Palco169 fundo={<Mesa />}>
      <Item x={800} y={580} em={0.1} giro={-1} som="swipe">
        <Papel
          largura={1120}
          fonte="manuscrito"
          rubrica="Belarmino a Foscarini · 12/4/1615 · resumo fiel, tradução nossa"
          titulo="Três pontos"
          tamanho={38}
          linhas={[
            { texto: "1. Como hipótese, “para salvar as aparências”: tudo bem.", destaque: t(1, "hipótese") },
            { texto: "2. Se houvesse demonstração verdadeira, reler a Escritura", destaque: t(2, "demonstração") },
            { texto: "    com cuidado e dizer que não a entendemos.", destaque: t(3) },
            { texto: "3. Não crerei que exista tal demonstração", destaque: t(4, "não vou acreditar"), corDestaque: "#ffb3a8" },
            { texto: "    até que me seja mostrada.", destaque: t(4, "mostrem"), corDestaque: "#ffb3a8" },
          ]}
        />
      </Item>
      {[1, 2, 4].map((i, k) => (
        <Som key={i} nome="batida" em={t(i)} volume={0.3 + k * 0.05} />
      ))}
      <Desenho>
        <Personagem visual={elenco.belarmino} altura={520} x={1700} y={1010} poses={[{ t: 0, valor: "explicando" }, { t: t(4), valor: "pensando" }]} expressoes={[{ t: 0, valor: "neutro" }, { t: t(4), valor: "cetico" }]} olhar={-1} espelhar semente="bel3" />
      </Desenho>
      <Rotulo x={800} y={150} em={t(0, "três")} texto="o que Belarmino disse de fato" cor="escuro" tamanho={40} />
    </Palco169>
  );
};

// ---------- a prova que faltava: a paralaxe ----------
const Prova: React.FC<PropsCena> = ({ cena }) => {
  const t = useTempo(cena);
  const t2 = t(2);
  const anda = useProgresso(t(2, "ao longo"), t(2, "ao longo") + 2.2);
  const ang = Math.PI * anda; // de A (esquerda) a B (direita) pela metade de cima da órbita
  const sx = 820;
  const sy = 660;
  const ex = sx - Math.cos(ang) * 300;
  const ey = sy - Math.sin(ang) * 110;
  const estrela = { x: 820, y: 380 };
  // onde a estrela próxima "deveria" aparecer contra o fundo, vista da Terra
  const proj = (px: number, py: number) => px + ((estrela.x - px) / (estrela.y - py)) * (190 - py);
  const esperado = proj(ex, ey);
  return (
    <Palco169 fundo={<Mesa luz={false} />}>
      <Camada ate={t2}>
        <Alegacao texto="Galileu tinha a prova" tipo="LENDA" em={0.1} emCarimbo={t(0, "não tinha")} x={960} y={420} largura={900} tamanho={60} />
        <Rotulo x={960} y={640} em={t(1)} texto="ninguém tinha" cor="caneta" tamanho={52} />
      </Camada>
      <Camada de={t2}>
        <Desenho>
          <rect x={360} y={150} width={940} height={80} rx={10} fill="#0d1030" />
          {Array.from({ length: 26 }).map((_, i) => (
            <circle key={i} cx={380 + ((i * 137) % 900)} cy={165 + ((i * 53) % 50)} r={2.5} fill="#fff" opacity={0.7} />
          ))}
          <ellipse cx={sx} cy={sy} rx={300} ry={110} fill="none" stroke="rgba(236,220,180,0.5)" strokeWidth={3} strokeDasharray="10 10" />
          <Sol cx={sx} cy={sy} r={46} />
          <line x1={ex} y1={ey} x2={esperado} y2={190} stroke={cores.destaque} strokeWidth={3} strokeDasharray="8 8" opacity={0.8} />
          <circle cx={esperado} cy={190} r={12} fill="none" stroke={cores.destaque} strokeWidth={4} />
          <circle cx={estrela.x} cy={estrela.y} r={10} fill="#fff" />
          <circle cx={820} cy={190} r={9} fill="#fff" />
          <Terra cx={ex} cy={ey} r={22} />
        </Desenho>
        <Rotulo x={1080} y={380} em={t2 + 0.4} texto="estrela próxima" cor="papel" tamanho={30} som={null} />
        <Rotulo x={410} y={300} em={t(2, "mudar")} texto="deveria mudar de lugar" cor="destaque" tamanho={34} />
        <Rotulo x={820} y={120} em={t(3)} texto="NADA" cor="caneta" tamanho={56} som="fiasco" />
        <Rotulo x={1560} y={660} em={t(4, "argumento")} texto={"objeção séria\n(medida só em 1838)"} cor="escuro" tamanho={40} giro={3} />
        <Veredito tipo="FATO" em={t(4, "de verdade")} x={1560} y={840} giro={-8} tamanho={84} />
        <Rotulo x={170} y={1010} em={t2} texto="fora de escala" cor="escuro" tamanho={24} som={null} />
      </Camada>
    </Palco169>
  );
};

// ---------- o parecer de 24/2/1616 ----------
const Censura: React.FC<PropsCena> = ({ cena }) => {
  const t = useTempo(cena);
  const t5 = t(5);
  const tremor = useTremor(t(5, "pesou"), 16);
  return (
    <Palco169>
      <Tribunal>
        {Array.from({ length: 11 }).map((_, i) => (
          <Surge key={i} em={t(1, "onze") + i * 0.06}>
            <Personagem visual={i % 2 ? elenco.jesuita : elenco.dominicano} altura={240} x={330 + i * 126} y={880} poses={[{ t: 0, valor: "neutro" }]} expressoes={[{ t: 0, valor: "cetico" }]} semente={`c${i}`} />
          </Surge>
        ))}
      </Tribunal>
      <Letreiro x={960} y={330} em={0.1} ate={t(1) - 0.1} texto="Roma decide agir" tamanho={100} som="tambor" />
      <Rotulo x={640} y={140} em={t(1, "24")} texto="24/2/1616 · 11 consultores do Santo Ofício" cor="escuro" tamanho={38} />
      <div style={{ position: "absolute", inset: 0, transform: tremor }}>
        <Item x={900} y={480} em={t(2)} giro={-1} som="swipe" queda>
          <Papel
            largura={1100}
            fonte="impresso"
            rubrica="Parecer dos consultores · 24/2/1616 · Opere XIX"
            tamanho={36}
            linhas={[
              { texto: "Sol est centrum mundi, et omnino immobilis…" },
              { texto: "…stultam et absurdam in philosophia,", destaque: t(2, "tolo") },
              { texto: "et formaliter haereticam…", destaque: t(2, "formalmente"), corDestaque: "#ffb3a8" },
              { texto: "Terra… movetur, etiam motu diurno:" },
              { texto: "…ad minus esse in fide erroneam.", destaque: t(3, "errôneo") },
            ]}
          />
        </Item>
      </div>
      <Rotulo x={1460} y={720} em={t(4)} texto="PARECER, NÃO DOGMA" cor="escuro" tamanho={46} giro={4} som="batida" />
      <Rotulo x={1460} y={810} em={t5 + 0.3} texto="na prática: pesou" cor="caneta" tamanho={40} giro={-3} />
    </Palco169>
  );
};

// ---------- o preceito de 26/2/1616 ----------
const Preceito: React.FC<PropsCena> = ({ cena }) => {
  const t = useTempo(cena);
  const t2 = t(2);
  return (
    <Palco169>
      <Palacio noite>
        <Personagem visual={elenco.galileuJovem} altura={560} x={300} y={1000} poses={[{ t: 0, valor: "neutro" }, { t: t(5), valor: "pensando" }]} expressoes={[{ t: 0, valor: "surpreso" }, { t: t(1), valor: "neutro" }, { t: t(5), valor: "cetico" }]} olhar={1} semente="pre" />
        <Personagem visual={elenco.belarmino} altura={580} x={1650} y={1000} poses={[{ t: 0, valor: "explicando" }, { t: t2, valor: "neutro" }]} expressoes={[{ t: 0, valor: "neutro" }]} olhar={-1} espelhar semente="preb" />
      </Palacio>
      <Rotulo x={960} y={170} em={0.2} ate={t2 - 0.1} texto="26/2/1616 · advertência de Belarmino" cor="escuro" tamanho={40} />
      <Rotulo x={960} y={300} em={t(1)} ate={t2 - 0.1} texto="até aqui, todo mundo concorda" cor="destaque" tamanho={44} />
      <Item x={900} y={560} em={t2} giro={-2} som="swipe" queda>
        <Papel
          largura={940}
          fonte="manuscrito"
          rubrica="Minuta no processo · 26/2/1616 · tradução nossa"
          tamanho={34}
          linhas={[
            { texto: "…o comissário ordenou-lhe que abandone a opinião" },
            { texto: "e não a sustente, ensine ou defenda,", destaque: t(3, "sustentar") },
            { texto: "quovis modo, de qualquer modo,", destaque: t(4), corDestaque: "#ffb3a8" },
            { texto: "falando ou por escrito…", destaque: t(4, "escrito") },
            { texto: "Assinaturas:  ________   ________", tamanho: 30 },
          ]}
        />
      </Item>
      <Circulo x={680} y={690} rx={250} ry={34} em={t(2, "assinaturas")} />
      <Circulo x={640} y={590} rx={240} ry={32} em={t(4) + 0.3} />
      <Veredito tipo="DEBATE" em={t(5, "discutem")} x={1250} y={300} giro={-8} tamanho={84} />
      <Rotulo x={960} y={160} em={t(5)} texto="registro fiel? irregular? armação?" cor="papel" tamanho={40} />
      <Rotulo x={1400} y={860} em={t(6, "1633")} texto="volta em 1633" cor="destaque" tamanho={44} giro={-3} som="tambor" />
    </Palco169>
  );
};

// ---------- o decreto do Índice, 5/3/1616 ----------
const Indice: React.FC<PropsCena> = ({ cena }) => {
  const t = useTempo(cena);
  return (
    <Palco169 fundo={<Mesa />}>
      <Item x={540} y={520} em={0.1} giro={-2} som="swipe" queda>
        <Papel
          largura={760}
          fonte="impresso"
          rubrica="Congregação do Índice · Roma, 5 de março de 1616"
          titulo="Decretum"
          tamanho={34}
          linhas={[
            { texto: "Copérnico, De revolutionibus", destaque: t(1) },
            { texto: "Zúñiga, comentário a Jó", destaque: t(1) + 0.3 },
            { texto: "Foscarini, Lettera", destaque: t(2), corDestaque: "#ffb3a8" },
            { texto: "doutrina “falsa e contrária à Escritura”", destaque: t(3, "falsa") },
          ]}
        />
      </Item>
      <Item x={1130} y={620} em={t(1) - 0.2} giro={-4} som="swipe">
        <Livro titulo="De revolutionibus" autor="Copérnico" cor="#2b3a5c" faixa={{ texto: "SUSPENSO ATÉ CORREÇÃO", em: t(1, "suspenso"), cor: "#c46a1b" }} />
      </Item>
      <Item x={1420} y={640} em={t(1, "corrigido")} giro={3} som="swipe">
        <Livro titulo="In Iob" autor="Diego de Zúñiga" cor="#3a4a2b" faixa={{ texto: "SUSPENSO", em: t(1, "corrigido") + 0.3, cor: "#c46a1b" }} />
      </Item>
      <Item x={1700} y={620} em={t(2) - 0.1} giro={-2} som="swipe">
        <Livro titulo="Lettera" autor="P. A. Foscarini" cor="#5a2230" faixa={{ texto: "PROIBIDO", em: t(2, "proibido"), cor: cores.caneta }} />
      </Item>
      <Lupa de={[300, 360]} ate={[640, 700]} em={t(4)} duracao={1.4} />
      <Rotulo x={540} y={170} em={t(5)} texto="“Galilei”: nenhuma ocorrência" cor="caneta" tamanho={44} som="fiasco" />
      <Veredito tipo="FATO" em={t(5) + 0.4} x={1000} y={260} giro={8} tamanho={80} />
    </Palco169>
  );
};

// ---------- o atestado de Belarmino, 26/5/1616 ----------
const Atestado: React.FC<PropsCena> = ({ cena }) => {
  const t = useTempo(cena);
  const t1 = t(1);
  return (
    <Palco169 fundo={<Mesa />}>
      <Balao x={420} y={250} em={0.2} ate={t1} largura={360} cauda="nenhuma" tamanho={46}>
        “Abjurou!”
      </Balao>
      <Balao x={1450} y={300} em={t(0, "abjurado")} ate={t1} largura={420} cauda="nenhuma" tamanho={46}>
        “Foi punido!”
      </Balao>
      <Balao x={900} y={620} em={t(0, "castigo")} ate={t1} largura={520} cauda="nenhuma" tamanho={46}>
        “Levou penitência!”
      </Balao>
      <Item x={800} y={560} em={t1} giro={-2} som="swipe" queda>
        <Papel
          largura={940}
          fonte="manuscrito"
          rubrica="Roma, 26 de maio de 1616 · tradução nossa"
          titulo="Atestado do card. Belarmino"
          tamanho={34}
          linhas={[
            { texto: "…o sr. Galileu não abjurou…", destaque: t(2, "não abjurou") },
            { texto: "…nem recebeu penitência alguma…", destaque: t(2, "penitência") },
            { texto: "…só lhe foi notificada a declaração" },
            { texto: "de que a doutrina não pode ser defendida", destaque: t(3, "defendida") },
            { texto: "nem sustentada.", destaque: t(3, "sustentada") },
          ]}
        >
          <div style={{ position: "absolute", right: 24, bottom: 18 }}>
            <SeloCera tamanho={120} texto="· · · · · · · · · · · ·" centro="✠" />
          </div>
        </Papel>
      </Item>
      <Desenho>
        <Surge em={t(4)}>
          <Personagem visual={elenco.galileuJovem} altura={540} x={1660} y={1010} poses={[{ t: 0, valor: "apontando" }]} expressoes={[{ t: 0, valor: "convencido" }]} olhar={-1} espelhar semente="ates" />
        </Surge>
      </Desenho>
      <Rotulo x={1450} y={460} em={t(4)} texto="GUARDA ESTE PAPEL" cor="destaque" tamanho={48} giro={-4} som="batida" />
      <Lupa de={[340, 480]} ate={[760, 760]} em={t(5)} duracao={1.4} />
      <Rotulo x={800} y={160} em={t(5, "qualquer modo")} texto="sem “de qualquer modo”" cor="caneta" tamanho={40} />
      <Rotulo x={1320} y={160} em={t(5, "ensinar")} texto="sem “ensinar”" cor="caneta" tamanho={40} giro={3} />
    </Palco169>
  );
};

// ---------- Maffeo Barberini, o fã que virou papa ----------
const Barberini: React.FC<PropsCena> = ({ cena }) => {
  const t = useTempo(cena);
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const seg = frame / fps;
  const t3 = t(3);
  return (
    <Palco169>
      <Roma ceu="tarde">
        {[0, 1, 2, 3, 4].map((i) => (
          <Abelha key={i} x={300 + i * 330 + Math.sin(seg * 2 + i) * 40} y={200 + Math.cos(seg * 2.6 + i * 2) * 50 + (i % 2) * 60} s={1.4} />
        ))}
        <Surge em={0.1} ate={t3}>
          <Personagem visual={elenco.barberini} altura={600} x={560} y={1000} poses={[{ t: 0, valor: "acenando" }, { t: t(1), valor: "bracosAbertos" }]} expressoes={[{ t: 0, valor: "feliz" }]} olhar={1} semente="barb" />
        </Surge>
        <Surge em={t3}>
          <Personagem visual={elenco.urbano} altura={620} x={560} y={1000} poses={[{ t: 0, valor: "bracosAbertos" }]} expressoes={[{ t: 0, valor: "convencido" }]} olhar={1} semente="urb" />
        </Surge>
        <Surge em={t(4)}>
          <Personagem visual={elenco.galileu} altura={560} x={1600} y={1000} poses={[{ t: 0, valor: "bracosAbertos" }]} expressoes={[{ t: 0, valor: "feliz" }]} olhar={-1} espelhar semente="barg" />
        </Surge>
      </Roma>
      <Rotulo x={560} y={320} em={t(1, "Barberini")} ate={t3 - 0.1} texto="card. Maffeo Barberini" cor="escuro" tamanho={40} />
      <Rotulo x={560} y={420} em={t(1, "fã")} ate={t3 - 0.1} texto="fã nº 1 de Galileu" cor="destaque" tamanho={44} />
      <Item x={1200} y={600} em={t(2)} ate={t3 - 0.1} giro={3} som="swipe" queda>
        <Papel largura={560} fonte="manuscrito" rubrica="Maffeo Barberini · 1620" titulo="Adulatio perniciosa" tamanho={30} linhas={[{ texto: "poema em latim…" }, { texto: "…com elogio a Galileu" }]} />
      </Item>
      <Letreiro x={1100} y={330} em={t(3, "papa")} texto="URBANO VIII · 1623" tamanho={104} som="festa" />
      <Rotulo x={1080} y={470} em={t(4, "dono")} texto="o fã virou dono da empresa" cor="destaque" tamanho={46} giro={-3} />
    </Palco169>
  );
};

// ---------- O Ensaiador (1623) ----------
const Ensaiador: React.FC<PropsCena> = ({ cena }) => {
  const t = useTempo(cena);
  const t2 = t(2);
  const cometa = useProgresso(t2, t2 + 5);
  return (
    <Palco169 fundo={<Mesa />}>
      <Camada ate={t2}>
        <Item x={560} y={500} em={0.1} giro={-3} som="swipe" queda>
          <Papel largura={640} fonte="impresso" rubrica="Roma, 1623 · dedicado a Urbano VIII" titulo="Il Saggiatore" tamanho={30} linhas={[{ texto: "…questo grandissimo libro…" }, { texto: "(io dico l'universo)…" }, { texto: "…è scritto in lingua matematica…", destaque: t(1, "língua matemática") }]} />
        </Item>
        <Desenho>
          <g opacity={useProgresso(t(1, "matemática"), t(1, "matemática") + 0.4)}>
            <polygon points="1200,520 1300,340 1400,520" fill="none" stroke={cores.destaque} strokeWidth={10} />
            <circle cx={1560} cy={440} r={90} fill="none" stroke={cores.destaque} strokeWidth={10} />
            <rect x={1250} y={600} width={160} height={160} fill="none" stroke={cores.destaque} strokeWidth={10} transform="rotate(12 1330 680)" />
          </g>
        </Desenho>
        <Rotulo x={1400} y={250} em={t(1, "frase famosa")} texto="a frase famosa" cor="escuro" tamanho={40} />
      </Camada>
      <Camada de={t2}>
        <CeuNoturno>
          <g opacity={0.95}>
            <line x1={200 + cometa * 900} y1={120 + cometa * 120} x2={420 + cometa * 900} y2={60 + cometa * 120} stroke="rgba(255,255,255,0.6)" strokeWidth={10} strokeLinecap="round" />
            <circle cx={200 + cometa * 900} cy={120 + cometa * 120} r={14} fill="#fff" />
          </g>
          <Personagem visual={elenco.jesuita} altura={540} x={420} y={1000} poses={[{ t: 0, valor: "explicando" }, { t: t(3), valor: "bracosAbertos" }]} expressoes={[{ t: 0, valor: "neutro" }, { t: t(3), valor: "convencido" }]} olhar={1} semente="gra" />
          <Personagem visual={elenco.galileu} altura={560} x={1520} y={1000} poses={[{ t: 0, valor: "apontando" }, { t: t(5), valor: "pensando" }]} expressoes={[{ t: 0, valor: "convencido" }, { t: t(3), valor: "cetico" }]} olhar={-1} espelhar semente="ensg" />
        </CeuNoturno>
        <Rotulo x={420} y={250} em={t2 + 0.3} texto="Orazio Grassi, SJ" cor="escuro" tamanho={38} />
        <Rotulo x={960} y={470} em={t(2, "sarcasmo")} texto="sarcasmo: nível máximo" cor="destaque" tamanho={44} som="glitch" />
        <Rotulo x={420} y={365} em={t(4)} texto={"cometa: corpo real,\nalém da Lua ✓"} cor="papel" tamanho={36} som="acerto" />
        <Rotulo x={1520} y={330} em={t(5)} texto={"cometa: efeito\nde luz? ✗"} cor="caneta" tamanho={36} />
        <Item x={960} y={720} em={t(6)} giro={-2} som="batida">
          <div style={{ background: "rgba(10,8,24,0.9)", border: `4px solid ${cores.ouro}`, borderRadius: 16, padding: "16px 30px", fontFamily: fontes.texto, fontWeight: 800, fontSize: 38, color: cores.pergaminho, lineHeight: 1.4, textAlign: "center" }}>
            <div>
              ESTILO: <span style={{ color: cores.destaque }}>Galileu</span>
            </div>
            <div>
              ASTRONOMIA: <span style={{ color: cores.destaque }}>Grassi</span>
            </div>
            <div style={{ color: cores.caneta }}>+1 inimigo jesuíta</div>
          </div>
        </Item>
      </Camada>
    </Palco169>
  );
};

// ---------- as seis audiências de 1624 ----------
const Audiencias: React.FC<PropsCena> = ({ cena }) => {
  const t = useTempo(cena);
  const t1 = t(1);
  const t3 = t(3);
  return (
    <Palco169>
      <Roma ceu="tarde">
        <Personagem visual={elenco.galileu} altura={560} x={560} y={1000} poses={[{ t: 0, valor: "explicando" }, { t: t1, valor: "bracosAbertos" }, { t: t(2), valor: "neutro" }]} expressoes={[{ t: 0, valor: "feliz" }, { t: t(2), valor: "neutro" }]} olhar={1} semente="aug" />
        <Personagem visual={elenco.urbano} altura={600} x={1500} y={1000} poses={[{ t: 0, valor: "neutro" }, { t: t(2), valor: "explicando" }, { t: t3, valor: "apontando" }]} expressoes={[{ t: 0, valor: "feliz" }, { t: t(2), valor: "convencido" }]} olhar={-1} espelhar semente="auu" />
      </Roma>
      <Item x={300} y={300} em={0.1} ate={t1 - 0.1} giro={-3} som="swipe">
        <div style={{ background: "#efe2c2", padding: 10, boxShadow: "8px 10px 0 rgba(0,0,0,0.35)" }}>
          <MapaItalia largura={300} recorte={[150, 80, 640, 720]} alfinetes={[{ onde: LUGARES.florenca, nome: "Florença", em: 0.2 }, { onde: LUGARES.roma, nome: "Roma", em: 0.7 }]} rotas={[{ de: LUGARES.florenca, para: LUGARES.roma, em: 0.2, dur: 0.5 }]} />
        </div>
      </Item>
      <Item x={1000} y={260} em={t(0, "seis")} ate={t1 + 1} som="numero">
        <div style={{ fontFamily: fontes.titulo, fontWeight: 700, fontSize: 120, color: cores.pergaminho, textShadow: "4px 6px 0 rgba(0,0,0,0.4)", textAlign: "center", lineHeight: 1 }}>
          <Contador de={1} ate={6} em={t(0, "seis")} duracao={0.9} />
          <div style={{ fontFamily: fontes.texto, fontSize: 40, fontWeight: 800, color: cores.destaque }}>AUDIÊNCIAS · 1624</div>
        </div>
      </Item>
      <Rotulo x={960} y={480} em={t(1, "hipótese")} texto="como hipótese, pode" cor="destaque" tamanho={52} som="acerto" />
      <Balao x={1080} y={300} em={t(2, "onipotente")} ate={t3 - 0.1} largura={640} cauda="dir" tamanho={40}>
        Deus pode produzir o mesmo efeito de muitas maneiras.
      </Balao>
      <Rotulo x={760} y={250} em={t3} texto="nenhuma explicação é a única" cor="escuro" tamanho={44} />
    </Palco169>
  );
};

// ---------- o Diálogo (1632) ----------
const Dialogo: React.FC<PropsCena> = ({ cena }) => {
  const t = useTempo(cena);
  const t1 = t(1);
  const t2 = t(2);
  const ano = useAno(1624, 1632, 0.2, 1.6);
  const pers = [
    { v: salviati, nome: "SALVIATI", papel: "defende Copérnico", x: 520, em: t(3) },
    { v: sagredo, nome: "SAGREDO", papel: "o leigo esperto", x: 960, em: t(4) },
    { v: simplicio, nome: "SIMPLÍCIO", papel: "defende Aristóteles", x: 1400, em: t(5, "Simplício") },
  ];
  return (
    <Palco169>
      <Camada ate={t1}>
        <Gabinete>
          <Personagem visual={elenco.galileu} altura={560} x={1500} y={1000} poses={[{ t: 0, valor: "pensando" }]} expressoes={[{ t: 0, valor: "neutro" }]} olhar={-1} espelhar semente="dia0" />
        </Gabinete>
        <Letreiro x={760} y={520} em={0.1} texto={String(ano)} tamanho={170} som="relogio" />
      </Camada>
      <Camada de={t1 - 0.1}>
        <Mesa />
      </Camada>
      <Item x={900} y={500} em={t1} ate={t2 - 0.1} giro={-2} som="swipe" queda>
        <Papel largura={900} fonte="impresso" rubrica="Florença, fevereiro de 1632" titulo="Dialogo sopra i due massimi sistemi del mondo" tamanho={32} linhas={[{ texto: "Tolemaico, e Copernicano" }]} />
      </Item>
      <Rotulo x={1250} y={680} em={t(1, "licença")} ate={t2 - 0.1} texto="IMPRIMATUR" cor="caneta" tamanho={64} giro={-10} som="carimbo" />
      <Rotulo x={960} y={180} em={t2} texto="3 personagens · 4 dias" cor="escuro" tamanho={46} />
      <Desenho>
        {pers.map((p, i) => (
          <Surge key={p.nome} em={t2 + i * 0.15}>
            <Personagem visual={p.v} altura={500} x={p.x} y={990} poses={[{ t: 0, valor: "neutro" }, { t: p.em, valor: i === 2 ? "pensando" : "explicando" }]} expressoes={[{ t: 0, valor: "neutro" }, { t: p.em, valor: i === 2 ? "cetico" : "convencido" }]} olhar={i === 0 ? 1 : -1} semente={p.nome} />
          </Surge>
        ))}
      </Desenho>
      {pers.map((p) => (
        <Rotulo key={p.nome} x={p.x} y={400} em={p.em} texto={`${p.nome}\n${p.papel}`} cor={p.nome === "SIMPLÍCIO" ? "caneta" : "destaque"} tamanho={34} />
      ))}
    </Palco169>
  );
};

// ---------- as marés ----------
const Mares: React.FC<PropsCena> = ({ cena }) => {
  const t = useTempo(cena);
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const seg = frame / fps;
  const t1 = t(1);
  const t3 = t(3);
  const t5 = t(5);
  const balanco = Math.sin(seg * 3) * 14;
  const ang = seg * 0.8;
  return (
    <Palco169 fundo={<Mesa />}>
      <Letreiro x={960} y={170} em={0.1} ate={t1 - 0.1} texto="Quarto dia: as marés" tamanho={104} />
      <Camada de={t1} ate={t(4)}>
        <Desenho>
          <ellipse cx={560} cy={560} rx={260} ry={100} fill="none" stroke="rgba(236,220,180,0.5)" strokeWidth={3} strokeDasharray="10 10" />
          <Sol cx={560} cy={560} r={40} />
          <g transform={`translate(${560 + Math.cos(ang) * 260} ${560 + Math.sin(ang) * 100}) rotate(${seg * 200})`}>
            <Terra cx={0} cy={0} r={34} />
          </g>
          {/* bacia sacudida */}
          <g transform="translate(1320 600)">
            <path d="M-220 -40 Q-200 120 0 130 Q200 120 220 -40Z" fill="#8a6a4a" />
            <clipPath id="bacia">
              <path d="M-210 -40 Q-190 110 0 120 Q190 110 210 -40Z" />
            </clipPath>
            <g clipPath="url(#bacia)">
              <path d={`M-240 ${-10 - balanco} L240 ${-10 + balanco} L240 200 L-240 200Z`} fill="#3d7ab8" />
            </g>
            <ellipse cx={0} cy={-40} rx={220} ry={30} fill="none" stroke="#6a4a2e" strokeWidth={10} />
          </g>
        </Desenho>
        <Rotulo x={560} y={320} em={t1 + 0.3} texto="a Terra gira e anda" cor="escuro" tamanho={38} />
        <Rotulo x={1320} y={380} em={t(1, "bacia")} texto="água numa bacia sacudida" cor="escuro" tamanho={38} />
        <Rotulo x={960} y={830} em={t(2)} texto="a prova física?" cor="destaque" tamanho={46} />
        <Rotulo x={1320} y={830} em={t3} texto="teoria errada" cor="caneta" tamanho={46} giro={4} som="fiasco" />
      </Camada>
      <Camada de={t(4)}>
        <Item x={520} y={480} em={t(4)} giro={-2} som="batida">
          <Cartao largura={480} altura={300} titulo="Marés altas por dia">
            <div style={{ display: "flex", gap: 60, marginTop: 40, fontFamily: fontes.texto, color: cores.pergaminho, textAlign: "center" }}>
              <div>
                <div style={{ fontSize: 110, fontWeight: 900, color: cores.caneta }}>1</div>
                <div style={{ fontSize: 28, fontWeight: 700 }}>Galileu</div>
              </div>
              <div>
                <div style={{ fontSize: 110, fontWeight: 900, color: cores.destaque }}>
                  <Contador de={0} ate={2} em={t(4, "duas")} duracao={0.5} />
                </div>
                <div style={{ fontSize: 28, fontWeight: 700 }}>o mar</div>
              </div>
            </div>
          </Cartao>
        </Item>
        <Item x={1280} y={600} em={t5} giro={3} som="swipe">
          <Cartao largura={480} altura={360} titulo="Kepler">
            <svg width={440} height={280} viewBox="0 0 440 280">
              <LuaDesenho cx={110} cy={140} r={60} />
              <path d="M190 140 L300 140" stroke={cores.destaque} strokeWidth={8} />
              <path d="M300 120 L330 140 L300 160Z" fill={cores.destaque} />
              <path d="M340 150 Q370 110 400 150 Q370 170 340 150Z" fill="#3d7ab8" />
            </svg>
            <div style={{ fontFamily: fontes.texto, fontWeight: 700, fontSize: 30, color: cores.pergaminho, marginBottom: 10 }}>a Lua puxa a água</div>
          </Cartao>
        </Item>
        <Rotulo x={1280} y={860} em={t(6, "criancice")} texto="“fanciullezze”: criancice" cor="caneta" tamanho={46} giro={-6} som="caneta" />
      </Camada>
    </Palco169>
  );
};

// ---------- Simplício e o argumento do papa ----------
const Simplicio: React.FC<PropsCena> = ({ cena }) => {
  const t = useTempo(cena);
  const t2 = t(2);
  const t6 = t(6);
  const tremor = useTremor(t6 + 0.3, 14);
  return (
    <Palco169 fundo={<Mesa />}>
      <Item x={960} y={300} em={0.1} ate={t(5) - 0.1} giro={-1} som="swipe">
        <Papel largura={780} fonte="impresso" rubrica="Dialogo, quarto dia · a última conversa" titulo="…e o argumento final" tamanho={30} linhas={[{ texto: "Deus, por sua infinita potência," }, { texto: "poderia fazê-lo de muitos modos…", destaque: t(1, "onipotência") }]} />
      </Item>
      <Desenho>
        <Surge em={t2 - 0.1} ate={t6}>
          <Personagem visual={simplicio} altura={540} x={330} y={1000} poses={[{ t: 0, valor: "explicando" }]} expressoes={[{ t: 0, valor: "convencido" }]} olhar={1} semente="simp" />
        </Surge>
        <Surge em={t(3)} ate={t6}>
          <Personagem visual={salviati} altura={540} x={1600} y={1000} poses={[{ t: 0, valor: "bracosAbertos" }]} expressoes={[{ t: 0, valor: "feliz" }]} olhar={-1} espelhar semente="salv" />
        </Surge>
        <Surge em={t6}>
          <Personagem visual={elenco.urbano} altura={600} x={960} y={1000} poses={[{ t: 0, valor: "pensando" }]} expressoes={[{ t: 0, valor: "cetico" }]} semente="urbs" />
        </Surge>
      </Desenho>
      <Rotulo x={960} y={560} em={t(1, "na boca")} ate={t2} texto="na boca de quem?" cor="escuro" tamanho={48} som="tambor" />
      <Rotulo x={330} y={380} em={t2} ate={t6} texto="SIMPLÍCIO" cor="caneta" tamanho={60} som="fiasco" />
      <Rotulo x={1600} y={380} em={t(3)} ate={t6} texto="“admirável e angélica”" cor="destaque" tamanho={40} />
      <Rotulo x={960} y={560} em={t(4)} ate={t(5)} texto="não adiantou" cor="caneta" tamanho={52} />
      <Veredito tipo="DEBATE" em={t(5, "discutem")} x={960} y={200} giro={-6} tamanho={90} />
      <Rotulo x={960} y={330} em={t(5)} texto="zombou do papa?" cor="papel" tamanho={46} />
      <div style={{ position: "absolute", inset: 0, transform: tremor, pointerEvents: "none" }}>
        <Rotulo x={1400} y={560} em={t6 + 0.2} texto="entendeu do pior jeito" cor="caneta" tamanho={44} giro={-4} som="impacto" />
      </div>
    </Palco169>
  );
};

// ---------- o contexto: guerra e o consistório de 1632 ----------
const Guerra: React.FC<PropsCena> = ({ cena }) => {
  const t = useTempo(cena);
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const seg = frame / fps;
  const t2 = t(2);
  const t4 = t(4);
  const suor = (seg * 1.4) % 1;
  return (
    <Palco169 fundo={<Mesa />}>
      <Camada ate={t2}>
        <Item x={960} y={560} em={0.1} giro={-1} som="swipe">
          <div style={{ background: "#efe2c2", padding: 14, boxShadow: "12px 14px 0 rgba(0,0,0,0.35)" }}>
            <MapaEuropa
              largura={960}
              recorte={[300, 120, 1000, 640]}
              alfinetes={[
                { onde: LUGARES.praga, nome: "Praga, 1618", em: t(1) },
                { onde: { lon: 11.63, lat: 52.13 }, nome: "Magdeburgo, 1631", em: t(1) + 0.3 },
                { onde: { lon: 12.37, lat: 51.4 }, nome: "Breitenfeld, 1631", em: t(1) + 0.6, lado: "e" },
                { onde: LUGARES.roma, nome: "Roma", em: t(1) + 0.9 },
              ]}
            />
          </div>
        </Item>
        <Letreiro x={960} y={110} em={t(1, "Guerra")} texto="Guerra dos Trinta Anos (1618-1648)" tamanho={64} som="impacto" />
      </Camada>
      <Camada de={t2}>
        <Palacio noite>
          <Personagem visual={elenco.cardeal} altura={580} x={520} y={1000} poses={[{ t: 0, valor: "apontando" }]} expressoes={[{ t: 0, valor: "convencido" }]} fala={[{ inicio: t2, fim: t(3) }]} olhar={1} semente="borg" />
          <Personagem visual={elenco.urbano} altura={600} x={1400} y={1000} poses={[{ t: 0, valor: "surpreso" }, { t: t(3), valor: "pensando" }]} expressoes={[{ t: 0, valor: "surpreso" }, { t: t(3), valor: "cetico" }]} olhar={-1} espelhar semente="urbg" />
          {[0, 1].map((i) => (
            <path key={i} d="M0 0 Q-8 14 0 20 Q8 14 0 0Z" fill="#7ec8ff" transform={`translate(${1440 + i * 50} ${440 + ((suor + i * 0.5) % 1) * 60})`} opacity={1 - ((suor + i * 0.5) % 1)} />
          ))}
          <Surge em={t4}>
            <Personagem visual={elenco.galileu} altura={540} x={960} y={1000} poses={[{ t: 0, valor: "bracosAbertos" }]} expressoes={[{ t: 0, valor: "feliz" }]} olhar={1} semente="gban" />
            <ellipse cx={960} cy={700} rx={120} ry={22} fill="#c9a860" />
            <rect x={900} y={650} width={120} height={50} rx={6} fill="#6a1e24" />
          </Surge>
        </Palacio>
        <Rotulo x={520} y={300} em={t2 + 0.2} ate={t4 - 0.1} texto={"card. Gaspar Borgia\nconsistório, 8/3/1632"} cor="escuro" tamanho={38} />
        <Rotulo x={1400} y={300} em={t(2, "defender mal")} ate={t4 - 0.1} texto="“defende mal a causa católica”" cor="caneta" tamanho={36} giro={3} />
        <Rotulo x={1100} y={180} em={t(3, "pulso firme")} ate={t4 - 0.1} texto="precisa de pulso firme" cor="destaque" tamanho={44} />
        <Rotulo x={960} y={300} em={t(4, "bandeja")} texto="de bandeja" cor="destaque" tamanho={52} giro={-4} som="ding" />
      </Camada>
    </Palco169>
  );
};

export const cenasC4 = { Foscarini, Belarmino, Prova, Censura, Preceito, Indice, Atestado, Barberini, Ensaiador, Audiencias, Dialogo, Mares, Simplicio, Guerra };

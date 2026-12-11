// Abertura e capítulo 1 ("O homem da luneta").
// Fontes: Viviani, Racconto istorico (1654); pedido de patente de Lipperhey (Haia, out. 1608);
// Sidereus Nuncius (Veneza, mar. 1610); Tycho Brahe, De mundi aetherei recentioribus phaenomenis (1588).
import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Som, TextoImpacto, useTremor } from "../../marca/efeitos";
import { IconeTrofeu } from "../../marca/icones";
import { elenco, Personagem } from "../../marca/Personagem";
import { cores, fontes } from "../../marca/tema";
import type { PropsCena } from "../../tipos";
import { CeuNoturno, Florenca, Gabinete, Pisa } from "./cenarios";
import {
  Balanca,
  CartaoIcone,
  Cartao,
  FaseVenus,
  IconeCompasso,
  IconeCorrente,
  IconeFogo,
  IconeGrade,
  IconeLuneta,
  IconeOculos,
  Jupiter,
  LUGARES,
  LuaDesenho,
  MapaItalia,
  Pasta,
  Sistema,
} from "./desenhos";
import { Alegacao, Item, Letreiro, Mesa, Palco169, Papel, Recorte, Rotulo, Traco, travar, useProgresso, useTempo, Veredito, Veu } from "./kit";

// ---------- gancho ----------
const Gancho: React.FC<PropsCena> = ({ cena }) => {
  const t = useTempo(cena);
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tFrase = t(0, "a frase");
  const tLenda = t(0, "dele") + 0.2;
  const t1 = t(1);
  const t2 = t(2);
  const tremor = useTremor(tLenda, 18);
  const some1 = interpolate(frame, [(t1 - 0.2) * fps, t1 * fps], [1, 0], travar);
  const some2 = interpolate(frame, [(t2 - 0.2) * fps, t2 * fps], [1, 0], travar);
  return (
    <Palco169 fundo={<Mesa />}>
      <AbsoluteFill style={{ transform: tremor }}>
        <div style={{ opacity: some1 }}>
          <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 520 }}>
            <TextoImpacto
              topo={90}
              tamanho={118}
              palavras={[
                { texto: "Galileu", em: t(0, "Galileu") },
                { texto: "nunca disse", em: t(0, "nunca"), destaque: true },
                { texto: "a frase", em: tFrase },
                { texto: "mais famosa", em: t(0, "mais famosa") },
              ]}
            />
          </div>
          <Item x={960} y={640} em={t(0, "famosa") + 0.1} giro={-3} som="swipe" queda>
            <Papel largura={1020} rasgado fitas tamanho={40}>
              <div style={{ fontFamily: fontes.titulo, fontStyle: "italic", fontWeight: 600, fontSize: 120, color: tinta2, textAlign: "center", whiteSpace: "nowrap" }}>“Eppur si muove”</div>
            </Papel>
          </Item>
          <Veredito tipo="LENDA" em={tLenda} x={1300} y={720} tamanho={110} />
        </div>
        <div style={{ opacity: some2 }}>
          {[
            { x: 470, icone: <IconeFogo t={150} />, texto: "queimado", w: "queimado" },
            { x: 960, icone: <IconeCorrente t={150} />, texto: "torturado", w: "torturado" },
            { x: 1450, icone: <IconeGrade t={150} />, texto: "masmorra", w: "masmorra" },
          ].map((c, i) => (
            <Item key={c.texto} x={c.x} y={470} em={t(1, c.w) - 0.25} giro={i === 1 ? 2 : -2} som="batida">
              <CartaoIcone icone={c.icone} texto={c.texto} x={t(1, c.w) + 0.15} />
            </Item>
          ))}
          {[0, 1, 2].map((i) => (
            <Som key={i} nome="caneta" em={t(1, ["queimado", "torturado", "masmorra"][i]) + 0.15} volume={0.3} />
          ))}
        </div>
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
          <g opacity={frame >= t2 * fps ? 1 : 0}>
            <Personagem visual={elenco.galileu} altura={640} x={380} y={1010} poses={[{ t: t2, valor: "surpreso" }]} expressoes={[{ t: t2, valor: "surpreso" }]} olhar={1} semente="g0" />
          </g>
        </svg>
        <Letreiro x={1130} y={430} em={t(2, "condenado")} texto="CONDENADO" tamanho={170} som="impacto" giro={-3} />
        <Rotulo x={1130} y={600} em={t(2, "Inquisição")} texto="pela Inquisição, em 1633" cor="escuro" tamanho={46} />
        <Veredito tipo="FATO" em={t(2, "Inquisição") + 0.5} x={1520} y={330} giro={8} tamanho={84} />
      </AbsoluteFill>
    </Palco169>
  );
};
const tinta2 = "#2a1d14";

// ---------- duas versões ----------
const DuasVersoes: React.FC<PropsCena> = ({ cena }) => {
  const t = useTempo(cena);
  const tErr = t(3);
  const tVende = t(4);
  return (
    <Palco169 fundo={<Mesa />}>
      <Letreiro x={960} y={150} em={t(0) + 0.25} texto="2 versões" tamanho={110} />
      <Item x={520} y={520} em={t(1)} giro={-4} som="swipe" queda>
        <Recorte largura={720} jornal="O LIVRE-PENSADOR" manchete={"A Igreja contra a ciência"} sub="Gênio queimado pela Inquisição!" tamanho={70} />
      </Item>
      <Item x={1400} y={540} em={t(2)} giro={3} som="swipe" queda>
        <Recorte largura={720} jornal="O DEFENSOR DA FÉ" manchete={"Galileu mereceu"} sub="Arrogante desafiou o papa e pagou" tamanho={78} />
      </Item>
      <Traco d="M200 300 L860 760" em={tErr} />
      <Traco d="M860 300 L200 760" em={tErr + 0.2} />
      <Traco d="M1080 320 L1740 780" em={tErr + 0.35} />
      <Traco d="M1740 320 L1080 780" em={tErr + 0.55} />
      <Som nome="caneta" em={tErr} volume={0.4} />
      <Rotulo x={520} y={830} em={tErr + 0.4} texto="ERRADO" cor="caneta" tamanho={56} />
      <Rotulo x={1400} y={850} em={tErr + 0.7} texto="ERRADO" cor="caneta" tamanho={56} giro={3} />
      <Rotulo x={960} y={300} em={tVende + 0.3} texto="mas vendem muito bem" cor="destaque" tamanho={52} giro={-4} som="festa" />
    </Palco169>
  );
};

// ---------- o arquivo ----------
const Arquivo: React.FC<PropsCena> = ({ cena }) => {
  const t = useTempo(cena);
  const abre = useProgresso(t(1, "existem"), t(1, "existem") + 0.6);
  const t2009 = t(1, "2009");
  const tPlano = t(2);
  const tCarimbos = t(3);
  const docs = [
    { nome: "Sentença", x: 1300, y: 300, g: 6 },
    { nome: "Abjuração", x: 1520, y: 470, g: -5 },
    { nome: "Atas dos\ninterrogatórios", x: 1260, y: 640, g: 3 },
    { nome: "Cartas", x: 1600, y: 760, g: -8 },
  ];
  const tirar = interpolate(useProgresso(tPlano - 0.3, tPlano), [0, 1], [1, 0]);
  return (
    <Palco169 fundo={<Mesa />}>
      <div style={{ opacity: tirar }}>
        <Item x={640} y={480} em={0.1} som="impacto" volume={0.45} giro={-3} queda>
          <Pasta largura={900} abre={abre} etiqueta="Processo Galilei" sub="SANCTUM OFFICIUM · 1611-1741" />
        </Item>
        {docs.map((d, i) => (
          <Item key={d.nome} x={d.x} y={d.y} em={t(1, "existem") + 0.4 + i * 0.25} giro={d.g} som="swipe" volume={0.22}>
            <Papel largura={360} fonte="impresso" tamanho={30} fitas={false}>
              <div style={{ fontFamily: fontes.titulo, fontWeight: 600, fontSize: 44, color: tinta2, whiteSpace: "pre", lineHeight: 1.05 }}>{d.nome}</div>
              <div style={{ height: 8, background: "rgba(42,29,20,0.25)", margin: "14px 0 8px", width: "90%" }} />
              <div style={{ height: 8, background: "rgba(42,29,20,0.25)", margin: "8px 0", width: "70%" }} />
            </Papel>
          </Item>
        ))}
        <Rotulo x={640} y={860} em={t2009} texto="Arquivo do Vaticano · 2009" cor="destaque" tamanho={46} />
      </div>
      {[
        { x: 400, txt: "1. abrir a pasta", w: "abrir" },
        { x: 960, txt: "2. ler os documentos", w: "ler" },
        { x: 1520, txt: "3. carimbar", w: "carimbar" },
      ].map((p, i) => (
        <Rotulo key={p.txt} x={p.x} y={360} em={t(2, p.w)} ate={tCarimbos - 0.1} texto={p.txt} cor="escuro" tamanho={50} giro={i === 1 ? 1 : -2} som="batida" />
      ))}
      <Veredito tipo="FATO" em={t(3, "Fato")} x={430} y={560} giro={-8} tamanho={100} />
      <Veredito tipo="LENDA" em={t(3, "lenda")} x={960} y={600} giro={6} tamanho={100} />
      <Veredito tipo="DEBATE" em={t(3, "briga")} x={1500} y={560} giro={-5} tamanho={90} />
    </Palco169>
  );
};

// ---------- Pisa e Pádua ----------
const PisaCena: React.FC<PropsCena> = ({ cena }) => {
  const t = useTempo(cena);
  const t3 = t(3);
  const mapa = useProgresso(t3 - 0.2, t3 + 0.2);
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <Palco169>
      <Pisa torreX={1500}>
        <Personagem
          visual={elenco.galileuJovem}
          altura={600}
          x={560}
          y={1000}
          poses={[
            { t: 0, valor: "acenando" },
            { t: t(1), valor: "explicando" },
            { t: t(2, "matemática"), valor: "apontando" },
            { t: t3, valor: "explicando" },
          ]}
          expressoes={[
            { t: 0, valor: "feliz" },
            { t: t(2, "largou"), valor: "cetico" },
            { t: t(2, "matemática"), valor: "convencido" },
          ]}
          olhar={1}
          semente="pisa"
        />
      </Pisa>
      <Rotulo x={560} y={300} em={t(0, "Galileu Galilei")} ate={t(1)} texto={"GALILEU GALILEI\n1564-1642"} cor="escuro" tamanho={48} />
      <Letreiro x={560} y={260} em={t(1, "Pisa")} ate={t(2)} texto="Pisa, 1564" tamanho={110} />
      <Rotulo x={1080} y={300} em={t(2, "medicina")} ate={t3} texto="medicina" cor="papel" tamanho={52} />
      {frame < t3 * fps ? <Traco d="M960 300 L1200 300" em={t(2, "largou")} largura={10} /> : null}
      <Rotulo x={1080} y={420} em={t(2, "matemática")} ate={t3} texto="MATEMÁTICA" cor="destaque" tamanho={60} />
      <div style={{ position: "absolute", left: 860, top: 120, transform: `translateX(${(1 - mapa) * 1000}px) rotate(2deg)`, opacity: mapa > 0 ? 1 : 0 }}>
        <div style={{ background: "#efe2c2", padding: 14, boxShadow: "12px 14px 0 rgba(0,0,0,0.35)" }}>
          <MapaItalia
            largura={600}
            recorte={[150, 80, 560, 560]}
            alfinetes={[
              { onde: LUGARES.pisa, nome: "Pisa", em: t3, lado: "e" },
              { onde: LUGARES.padua, nome: "Pádua", em: t(3, "Pádua"), lado: "e" },
              { onde: LUGARES.veneza, nome: "Veneza", em: t(3, "Veneza") },
            ]}
            rotas={[{ de: LUGARES.pisa, para: LUGARES.padua, em: t(3, "Pádua") - 0.4, dur: 0.6 }]}
          />
        </div>
      </div>
      <Rotulo x={1160} y={790} em={t(3, "dezoito")} texto="18 anos (1592-1610)" cor="destaque" tamanho={44} />
      <Item x={1640} y={420} em={t(3, "oficina")} som="pop">
        <IconeCompasso t={150} />
      </Item>
      <Rotulo x={1640} y={570} em={t(3, "oficina")} texto="compassos à venda" cor="escuro" tamanho={34} giro={3} />
    </Palco169>
  );
};

// ---------- a torre ----------
const Torre: React.FC<PropsCena> = ({ cena }) => {
  const t = useTempo(cena);
  const queda = useProgresso(t(0, "caem juntas") - 0.6, t(0, "caem juntas") + 0.3);
  const y = 230 + queda * queda * 600;
  const t1 = t(1);
  return (
    <Palco169>
      <Pisa torreX={1380}>
        <circle cx={1420} cy={y} r={30} fill="#3a3a48" />
        <circle cx={1500} cy={y} r={16} fill="#3a3a48" />
        <Personagem
          visual={elenco.galileuJovem}
          altura={420}
          x={1640}
          y={1000}
          poses={[
            { t: 0, valor: "apontando" },
            { t: t(2), valor: "bracosAbertos" },
          ]}
          expressoes={[
            { t: 0, valor: "neutro" },
            { t: t(2), valor: "cetico" },
          ]}
          olhar={-1}
          semente="torre"
        />
      </Pisa>
      <Item x={560} y={360} em={t1} giro={-3} som="swipe" queda>
        <Papel largura={820} rubrica="V. Viviani, Racconto istorico (1654) · tradução livre" titulo="A vida de Galileu" tamanho={32}>
          <div style={{ fontFamily: fontes.titulo, fontStyle: "italic", fontSize: 34, color: tinta2, lineHeight: 1.25 }}>
            “…com repetidas experiências, feitas do alto do <span style={{ background: cores.destaque }}>campanário de Pisa</span>, diante dos outros professores e de todos os estudantes…”
          </div>
        </Papel>
      </Item>
      <Rotulo x={560} y={640} em={t(1, "décadas")} texto="escrito uns 60 anos depois" cor="caneta" tamanho={42} />
      <Rotulo x={1640} y={480} em={t(2, "nunca")} texto="Galileu: nenhuma linha" cor="escuro" tamanho={38} />
      <Alegacao texto="Jogou bolas do alto da Torre de Pisa" tipo="DEBATE" em={t(3) - 0.1} emCarimbo={t(3, "testemunha")} x={720} y={820} largura={1040} tamanho={48} />
    </Palco169>
  );
};

// ---------- a luneta ----------
const Luneta: React.FC<PropsCena> = ({ cena }) => {
  const t = useTempo(cena);
  const t2 = t(2);
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const aumento = interpolate(frame, [t(2, "melhorando") * fps, t(2, "vinte") * fps], [3, 20], travar);
  return (
    <Palco169>
      <Gabinete>
        <Personagem
          visual={elenco.galileuJovem}
          altura={560}
          x={880}
          y={1000}
          poses={[
            { t: 0, valor: "neutro" },
            { t: t2, valor: "explicando" },
            { t: t(3, "apontar"), valor: "apontando" },
          ]}
          expressoes={[
            { t: 0, valor: "neutro" },
            { t: t2, valor: "convencido" },
          ]}
          olhar={1}
          semente="lun"
        />
      </Gabinete>
      <Veu opacidade={0.25} />
      <Alegacao texto="Galileu inventou o telescópio" tipo="LENDA" em={0.1} emCarimbo={t(0, "não inventou")} x={700} y={200} largura={980} />
      <Item x={460} y={560} em={t(1, "1608")} giro={-4} som="swipe" queda>
        <Papel largura={620} fonte="impresso" rubrica="Haia, Estados Gerais · outubro de 1608" titulo="Pedido de patente" tamanho={30}>
          <div style={{ fontFamily: fontes.titulo, fontSize: 34, color: tinta2 }}>
            de <span style={{ background: cores.destaque, fontWeight: 600 }}>Hans Lipperhey</span>, oculista de Middelburg, por um instrumento “para ver de longe”.
          </div>
          <div style={{ marginTop: 14 }}>
            <IconeOculos t={160} />
          </div>
        </Papel>
      </Item>
      <Item x={1450} y={560} em={t2} som="pop">
        <div style={{ textAlign: "center" }}>
          <IconeLuneta t={220} />
          <div style={{ fontFamily: fontes.titulo, fontWeight: 600, fontSize: 150, color: cores.destaque, WebkitTextStroke: "4px #0a0818", paintOrder: "stroke fill" }}>
            {Math.round(aumento)}x
          </div>
        </div>
      </Item>
      <Som nome="contador" em={t(2, "melhorando")} volume={0.35} />
      {[
        { y: 300, txt: "apontar para o céu", w: "apontar" },
        { y: 420, txt: "olhar com método", w: "método" },
        { y: 540, txt: "PUBLICAR TUDO", w: "publicar" },
      ].map((p, i) => (
        <Rotulo key={p.txt} x={1450} y={p.y} em={t(3, p.w)} texto={p.txt} cor={i === 2 ? "destaque" : "escuro"} tamanho={i === 2 ? 58 : 46} giro={i % 2 ? 2 : -2} som="batida" />
      ))}
    </Palco169>
  );
};

// ---------- o Mensageiro das Estrelas ----------
const Mensageiro: React.FC<PropsCena> = ({ cena }) => {
  const t = useTempo(cena);
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tJup = t(3);
  const noite = Math.min(3, Math.max(0, Math.floor((frame / fps - tJup) / 0.7)));
  const luas = [
    [-1.9, 1.2, -0.6, 2.6],
    [1.4, -1.0, 2.2, -2.8],
    [-0.8, 2.0, 1.2, 1.6],
    [3.2, -2.5, -3.1, 0.7],
  ];
  const via = useProgresso(t(2), t(2) + 1.2);
  return (
    <Palco169>
      <CeuNoturno />
      <Item x={430} y={470} em={0.1} giro={-4} som="swipe" queda>
        <Papel largura={560} fonte="impresso" tamanho={30} fitas>
          <div style={{ textAlign: "center", fontFamily: fontes.titulo, color: tinta2 }}>
            <div style={{ fontSize: 66, fontWeight: 600, letterSpacing: 2 }}>SIDEREVS</div>
            <div style={{ fontSize: 66, fontWeight: 600, letterSpacing: 2 }}>NVNCIVS</div>
            <div style={{ fontSize: 28, marginTop: 14, fontStyle: "italic" }}>“O Mensageiro das Estrelas”</div>
            <div style={{ height: 6, background: "rgba(42,29,20,0.3)", margin: "18px 40px" }} />
            <div style={{ fontSize: 30, letterSpacing: 4 }}>VENETIIS · MDCX</div>
          </div>
        </Papel>
      </Item>
      <Rotulo x={430} y={170} em={t(0, "março")} ate={t(4) - 0.1} texto="março de 1610" cor="destaque" tamanho={50} />
      <Item x={1000} y={330} em={t(1)} som="pop">
        <svg width={300} height={300}>
          <LuaDesenho cx={150} cy={150} r={130} />
        </svg>
      </Item>
      <Rotulo x={1000} y={530} em={t(1, "montanhas")} texto="montanhas" cor="escuro" tamanho={40} />
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        {new Array(90).fill(0).map((_, i) => {
          const x = 1200 + ((i * 137) % 640);
          const y = 120 + ((i * 53) % 220) + (x - 1200) * 0.15;
          return <circle key={i} cx={x} cy={y} r={2 + (i % 3)} fill="#fff" opacity={via * (0.5 + 0.5 * ((i * 7) % 3) / 2)} />;
        })}
        <path d="M1180 160 Q1500 210 1880 320" stroke="rgba(255,255,255,0.25)" strokeWidth={90 * (1 - via)} fill="none" strokeLinecap="round" />
      </svg>
      <Rotulo x={1520} y={420} em={t(2, "estrelas")} texto="Via Láctea = estrelas" cor="escuro" tamanho={40} />
      <Item x={1260} y={720} em={tJup} som="pop">
        <svg width={900} height={200} style={{ overflow: "visible" }}>
          <Jupiter cx={450} cy={100} r={52} />
          {luas[noite].map((d, i) => (
            <circle key={i} cx={450 + d * 95} cy={100} r={11} fill="#f2ead6" />
          ))}
        </svg>
      </Item>
      <Rotulo x={1260} y={860} em={tJup + 0.2} texto={`noite ${noite + 1}`} cor="papel" tamanho={36} som={null} />
      <Rotulo x={960} y={160} em={t(4)} texto="nem tudo gira em torno da Terra" cor="destaque" tamanho={58} giro={-3} som="batida" />
    </Palco169>
  );
};

// ---------- as Estrelas Mediceias ----------
const Medici: React.FC<PropsCena> = ({ cena }) => {
  const t = useTempo(cena);
  return (
    <Palco169>
      <Florenca ceu="crepusculo">
        <Personagem
          visual={elenco.galileuJovem}
          altura={560}
          x={330}
          y={1010}
          poses={[
            { t: 0, valor: "apontando" },
            { t: t(2), valor: "bracosAbertos" },
            { t: t(3), valor: "pensando" },
          ]}
          expressoes={[
            { t: 0, valor: "feliz" },
            { t: t(1), valor: "convencido" },
          ]}
          olhar={1}
          semente="med"
        />
      </Florenca>
      <Item x={1080} y={230} em={0.1} som="pop">
        <svg width={760} height={160} style={{ overflow: "visible" }}>
          <Jupiter cx={380} cy={80} r={56} />
          {[-2.4, -1.3, 1.5, 2.6].map((d, i) => (
            <circle key={i} cx={380 + d * 110} cy={80} r={13} fill="#f2ead6" />
          ))}
        </svg>
      </Item>
      <Rotulo x={1080} y={360} em={t(0, "Mediceias")} texto="ESTRELAS MEDICEIAS" cor="destaque" tamanho={58} />
      <Item x={1650} y={300} em={t(0, "Medici")} som="batida">
        <svg width={220} height={260} viewBox="0 0 220 260">
          <path d="M10 10 H210 V150 Q210 230 110 252 Q10 230 10 150Z" fill={cores.ouro} stroke="#8a6a2a" strokeWidth={8} />
          {[
            [110, 60, "#2f5aa8"],
            [60, 100, "#b3202a"],
            [160, 100, "#b3202a"],
            [70, 150, "#b3202a"],
            [150, 150, "#b3202a"],
            [110, 195, "#b3202a"],
          ].map(([x, y, c], i) => (
            <circle key={i} cx={x as number} cy={y as number} r={20} fill={c as string} />
          ))}
        </svg>
      </Item>
      <Rotulo x={1650} y={460} em={t(0, "Florença")} texto="os Medici" cor="escuro" tamanho={38} />
      <Rotulo x={700} y={520} em={t(1)} texto="FUNCIONOU" cor="destaque" tamanho={64} giro={-6} som="ding" />
      <Item x={1250} y={620} em={t(2)} giro={-3} som="swipe" queda>
        <Papel largura={720} fonte="manuscrito" rubrica="Florença · julho de 1610" titulo="Nomeação" tamanho={32}>
          <div style={{ fontFamily: fontes.titulo, fontStyle: "italic", fontSize: 36, color: tinta2 }}>
            Galileu Galilei, <span style={{ background: cores.destaque }}>Filósofo e Matemático</span> do Sereníssimo Grão-Duque da Toscana
          </div>
          <svg width={110} height={110} style={{ position: "absolute", right: 30, bottom: 20 }}>
            <circle cx={55} cy={55} r={46} fill="#9a1c22" />
            <circle cx={55} cy={55} r={32} fill="none" stroke="#c43a3a" strokeWidth={4} />
          </svg>
        </Papel>
      </Item>
      <Item x={1640} y={820} em={t(3, "bajulação")} som="festa">
        <div style={{ display: "flex", alignItems: "center", gap: 16, background: "rgba(10,8,24,0.88)", border: `3px solid ${cores.ouro}`, padding: "14px 24px", borderRadius: 14 }}>
          <IconeTrofeu tamanho={90} />
          <span style={{ fontFamily: fontes.texto, fontWeight: 800, fontSize: 36, color: cores.pergaminho, whiteSpace: "pre" }}>{"Bajulação\ndo século"}</span>
        </div>
      </Item>
    </Palco169>
  );
};

// ---------- as fases de Vênus ----------
const Venus: React.FC<PropsCena> = ({ cena }) => {
  const t = useTempo(cena);
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ang = (frame / fps) * 1.1;
  const fases = [
    { f: 0.95, r: 26 },
    { f: 0.7, r: 36 },
    { f: 0.45, r: 52 },
    { f: 0.2, r: 74 },
  ];
  return (
    <Palco169 fundo={<Mesa />}>
      <Letreiro x={960} y={470} em={t(0) + 0.2} ate={t(0, "Vênus tem fases") - 0.1} texto="Fim de 1610" tamanho={120} />
      {fases.map((p, i) => (
        <Item key={i} x={960 + (i - 1.5) * 230} y={160} em={t(0, "Vênus tem fases") + i * 0.18} som="pop" volume={0.2}>
          <svg width={170} height={170}>
            <FaseVenus cx={85} cy={85} r={p.r} f={p.f} />
          </svg>
        </Item>
      ))}
      <Rotulo x={960} y={290} em={t(0, "fases")} texto="Vênus tem fases" cor="destaque" tamanho={48} />
      <Item x={360} y={580} em={t(1)} giro={-3} som="swipe">
        <Cartao largura={440} altura={440} titulo="Ptolomeu">
          <Sistema tipo="ptolomeu" ang={ang} tamanho={370} />
        </Cartao>
      </Item>
      <Traco d="M160 380 L560 780" em={t(1, "derrubava")} largura={14} />
      <Traco d="M560 380 L160 780" em={t(1, "derrubava") + 0.15} largura={14} />
      <Item x={960} y={580} em={t(2)} giro={2} som="swipe">
        <Cartao largura={440} altura={440} titulo="Copérnico">
          <Sistema tipo="copernico" ang={ang} tamanho={370} />
        </Cartao>
      </Item>
      <Rotulo x={960} y={815} em={t(2, "não provava")} texto="ainda não provado" cor="caneta" tamanho={40} />
      <Item x={1560} y={580} em={t(3)} giro={-2} som="swipe">
        <Cartao largura={440} altura={440} titulo="Tycho Brahe">
          <Sistema tipo="tycho" ang={frame >= t(4) * fps ? ang : 0} tamanho={370} />
        </Cartao>
      </Item>
      <Rotulo x={1560} y={815} em={t(5, "cabiam")} texto="também explica ✓" cor="destaque" tamanho={44} som="acerto" />
      <Rotulo x={170} y={1010} em={t(1)} texto="fora de escala" cor="escuro" tamanho={24} som={null} />
    </Palco169>
  );
};

// ---------- indícios x prova ----------
const Indicios: React.FC<PropsCena> = ({ cena }) => {
  const t = useTempo(cena);
  const inclina = interpolate(useProgresso(t(1), t(2)), [0, 1], [0, -1]);
  return (
    <Palco169>
      <Gabinete>
        <Personagem
          visual={elenco.galileuJovem}
          altura={560}
          x={300}
          y={1000}
          poses={[
            { t: 0, valor: "bracosAbertos" },
            { t: t(2), valor: "pensando" },
          ]}
          expressoes={[
            { t: 0, valor: "convencido" },
            { t: t(2), valor: "cetico" },
          ]}
          olhar={1}
          semente="ind"
        />
      </Gabinete>
      <Veu opacidade={0.3} />
      <Rotulo x={330} y={300} em={t(0, "vitória")} ate={t(2)} texto="Copérnico venceu!" cor="papel" tamanho={46} />
      <Item x={1150} y={520} em={t(1) - 0.2} som="batida">
        <Balanca
          inclina={inclina}
          rotuloE="INDÍCIOS"
          rotuloD="PROVA"
          esquerda={
            <div style={{ display: "flex", gap: 6, alignItems: "flex-end" }}>
              <svg width={80} height={80}>
                <Jupiter cx={40} cy={40} r={34} />
              </svg>
              <svg width={80} height={80}>
                <FaseVenus cx={40} cy={40} r={34} f={0.3} />
              </svg>
              <svg width={80} height={80}>
                <circle cx={40} cy={40} r={34} fill={cores.sol} />
                <circle cx={30} cy={34} r={6} fill="#5a3a1a" />
                <circle cx={50} cy={48} r={4} fill="#5a3a1a" />
              </svg>
            </div>
          }
          direita={<div style={{ fontFamily: fontes.titulo, fontWeight: 600, fontSize: 110, color: cores.caneta }}>{useProgresso(t(2), t(2) + 0.1) > 0 ? "?" : ""}</div>}
        />
      </Item>
      <Rotulo x={1150} y={190} em={t(3, "custar caro")} texto="vai custar caro" cor="caneta" tamanho={54} giro={-3} som="alerta" />
    </Palco169>
  );
};

export const cenasC1 = { Gancho, DuasVersoes, Arquivo, Pisa: PisaCena, Torre, Luneta, Mensageiro, Medici, Venus, Indicios };

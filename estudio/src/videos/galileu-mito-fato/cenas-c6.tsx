// Capítulos 6 ("O processo") e 7 ("A sentença").
// Fontes: atas e cartas do processo (Opere XIX): atestado médico de 17/12/1632; ordem de 30/12/1632;
// interrogatórios de 12/4, 30/4, 10/5 e 21/6/1633; decisão de 16/6/1633; sentença e abjuração de
// 22/6/1633. Finocchiaro, "Prison and Torture as False but Well-Founded Myths" (2021). Baretti, The
// Italian Library (Londres, 1757), p. 52. Livio, Galileo and the Science Deniers (2020), sobre a pintura.
import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Som, useTremor } from "../../marca/efeitos";
import { elenco, Personagem, type Visual } from "../../marca/Personagem";
import { cores, fontes } from "../../marca/tema";
import type { PropsCena } from "../../tipos";
import { Palacio, Roma, Toscana, Tribunal } from "./cenarios";
import { LUGARES, MapaItalia } from "./desenhos";
import { Alegacao, Circulo, Item, Letreiro, Mesa, Palco169, Papel, Recorte, Rotulo, tinta, travar, useProgresso, useTempo, Veredito, Veu } from "./kit";
import { Balao, Camada, Envelope } from "./pecas";

const notario: Visual = { pele: "#d9a882", cabelo: "#2b211b", estiloCabelo: "curto", barba: "curta", roupa: "#2a2730", gola: "#ece6da", sandalia: "#141215" };

// Genuflexório (o personagem fica atrás, parecendo ajoelhado).
const Genuflexorio: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-170} y={-40} width={340} height={46} rx={8} fill="#6d4e3c" />
    <path d="M-160 6 L160 6 L150 230 L-150 230Z" fill="#5a4032" />
    <rect x={-150} y={180} width={300} height={50} fill="#4a3428" />
  </g>
);

// ---------- a intimação ----------
const Intimacao: React.FC<PropsCena> = ({ cena }) => {
  const t = useTempo(cena);
  const t1 = t(1);
  const t3 = t(3);
  const t4 = t(4);
  const tremor = useTremor(t(3, "acorrentado"), 16);
  return (
    <Palco169>
      <Toscana ceu="tarde">
        <Personagem
          visual={elenco.galileu}
          altura={540}
          x={1560}
          y={1000}
          poses={[{ t: 0, valor: "neutro" }, { t: t(2), valor: "pensando" }, { t: t3, valor: "surpreso" }, { t: t4, valor: "neutro" }]}
          expressoes={[{ t: 0, valor: "neutro" }, { t: t3, valor: "surpreso" }, { t: t4, valor: "cetico" }]}
          olhar={-1}
          espelhar
          semente="int"
        />
      </Toscana>
      <Item x={620} y={460} em={0.1} ate={t1 - 0.1} giro={-3} som="swipe" queda>
        <Papel largura={720} fonte="impresso" rubrica="verão de 1632" titulo="Diálogo: venda suspensa" tamanho={32} linhas={[{ texto: "…e uma comissão especial examina o livro." }]} />
      </Item>
      <Item x={620} y={460} em={t1} ate={t3 - 0.1} giro={3} som="swipe" queda>
        <Envelope largura={560} de="Santo Ofício · outono de 1632" para="Ao sr. Galileu Galilei: venha a Roma" />
      </Item>
      <Item x={1140} y={380} em={t(2, "atestados")} ate={t3 - 0.1} giro={-4} som="pop">
        <Papel largura={420} fonte="manuscrito" rubrica="Florença, 17/12/1632" titulo="Atestado médico" tamanho={26} linhas={[{ texto: "três médicos assinam…" }]} />
      </Item>
      <Rotulo x={1560} y={360} em={t(2, "sessenta")} ate={t3 - 0.1} texto="68 anos" cor="escuro" tamanho={40} />
      <div style={{ position: "absolute", inset: 0, transform: tremor }}>
        <Balao x={760} y={400} em={t3} ate={t4} largura={680} cauda="dir" tamanho={44}>
          Se não vier por bem, virá preso e{" "}
          <span style={{ color: cores.caneta }}>ACORRENTADO</span>.
        </Balao>
      </div>
      <Rotulo x={760} y={230} em={t3} ate={t4} texto="Roma, 30/12/1632" cor="papel" tamanho={36} som={null} />
      <Item x={660} y={480} em={t4 + 0.15} giro={-2} som="swipe">
        <div style={{ background: "#efe2c2", padding: 12, boxShadow: "10px 12px 0 rgba(0,0,0,0.35)" }}>
          <MapaItalia
            largura={460}
            recorte={[150, 80, 640, 720]}
            alfinetes={[
              { onde: LUGARES.florenca, nome: "Florença", em: t4 },
              { onde: LUGARES.roma, nome: "Roma", em: t4 + 1.2 },
            ]}
            rotas={[{ de: LUGARES.florenca, para: LUGARES.roma, em: t4 + 0.1, dur: 1.4 }]}
          />
        </div>
      </Item>
      <Rotulo x={760} y={520} em={t(5, "quarentena")} texto="QUARENTENA (peste)" cor="caneta" tamanho={38} giro={-6} som="alerta" />
    </Palco169>
  );
};

// ---------- a chegada a Roma ----------
const Chegada: React.FC<PropsCena> = ({ cena }) => {
  const t = useTempo(cena);
  const t3 = t(3);
  return (
    <Palco169>
      <Camada ate={t3}>
        <Roma ceu="crepusculo">
          <g fill="#2e2448">
            <rect x={560} y={520} width={560} height={300} />
            <rect x={620} y={440} width={90} height={90} />
            <rect x={970} y={440} width={90} height={90} />
            {[600, 680, 760, 840, 920, 1000, 1060].map((x) => (
              <rect key={x} x={x} y={600} width={34} height={60} fill="#f0c66a" opacity={0.75} />
            ))}
          </g>
          <Personagem visual={elenco.galileu} altura={520} x={1450} y={1000} poses={[{ t: 0, valor: "acenando" }, { t: t(2), valor: "explicando" }]} expressoes={[{ t: 0, valor: "cetico" }, { t: t(2), valor: "feliz" }]} olhar={-1} espelhar semente="che" />
          <Personagem visual={notario} altura={470} x={1700} y={1000} poses={[{ t: 0, valor: "neutro" }]} expressoes={[{ t: 0, valor: "neutro" }]} olhar={-1} espelhar semente="cri" />
          <rect x={1590} y={900} width={90} height={70} rx={8} fill="#6a4a2e" />
        </Roma>
        <Letreiro x={840} y={190} em={t(0, "13")} texto="Roma, 13/2/1633" tamanho={100} />
        <Alegacao texto="Jogado numa masmorra" tipo="LENDA" em={t(1)} emCarimbo={t(1, "cela")} x={840} y={340} largura={760} tamanho={48} />
        <Rotulo x={840} y={575} em={t(2, "Villa Medici")} texto="Villa Medici, casa do embaixador da Toscana" cor="destaque" tamanho={38} />
      </Camada>
      <Camada de={t3}>
        <Palacio noite>
          <rect x={300} y={700} width={420} height={120} rx={10} fill="#e8dcc0" />
          <rect x={300} y={660} width={80} height={60} rx={10} fill="#f4efe4" />
          <rect x={1000} y={700} width={360} height={24} fill="#6d4e3c" />
          <rect x={1020} y={724} width={20} height={96} fill="#5a3522" />
          <rect x={1320} y={724} width={20} height={96} fill="#5a3522" />
          <ellipse cx={1180} cy={690} rx={120} ry={18} fill="#c9a860" />
          <ellipse cx={1150} cy={676} rx={40} ry={14} fill="#c98a45" />
          <circle cx={1220} cy={676} r={16} fill="#8a3a2a" />
        </Palacio>
        <Rotulo x={760} y={250} em={t3 + 0.2} texto="aposentos no prédio do Santo Ofício" cor="escuro" tamanho={38} />
        <Rotulo x={510} y={600} em={t(4, "criado")} texto="cama + criado" cor="papel" tamanho={36} />
        <Rotulo x={1180} y={580} em={t(4, "embaixada")} texto="comida da embaixada" cor="destaque" tamanho={36} giro={3} />
        <Veredito tipo="FATO" em={t(4, "embaixada") + 0.5} x={1500} y={420} giro={8} tamanho={84} />
      </Camada>
    </Palco169>
  );
};

// ---------- 12/4/1633: o primeiro interrogatório ----------
const Interrogatorio: React.FC<PropsCena> = ({ cena }) => {
  const t = useTempo(cena);
  const t1 = t(1);
  const t2 = t(2);
  const t3 = t(3);
  return (
    <Palco169>
      <Tribunal>
        <Personagem visual={elenco.dominicano} altura={560} x={1320} y={1000} poses={[{ t: 0, valor: "neutro" }, { t: t1, valor: "apontando" }, { t: t3, valor: "pensando" }]} expressoes={[{ t: 0, valor: "neutro" }, { t: t1, valor: "convencido" }, { t: t3, valor: "cetico" }]} olhar={-1} espelhar semente="mac" />
        <Personagem visual={notario} altura={420} x={1700} y={900} poses={[{ t: 0, valor: "pensando" }]} expressoes={[{ t: 0, valor: "neutro" }]} olhar={-1} espelhar semente="not" />
        <Personagem visual={elenco.galileu} altura={540} x={460} y={1000} poses={[{ t: 0, valor: "neutro" }, { t: t2, valor: "pensando" }, { t: t(2, "puxa"), valor: "apontando" }, { t: t3, valor: "explicando" }]} expressoes={[{ t: 0, valor: "neutro" }, { t: t2, valor: "cetico" }, { t: t3, valor: "convencido" }]} olhar={1} semente="gint" />
      </Tribunal>
      <Letreiro x={560} y={150} em={0.1} ate={t1} texto="12/4/1633" tamanho={110} som="tambor" />
      <Rotulo x={1420} y={400} em={t(1, "Maculano")} ate={t2} texto="Vincenzo Maculano, OP · comissário" cor="escuro" tamanho={34} />
      <Item x={1060} y={250} em={t(1, "papel")} ate={t3 - 0.1} giro={-3} som="swipe">
        <Papel largura={520} fonte="manuscrito" rubrica="minuta de 26/2/1616" tamanho={30} linhas={[{ texto: "…quovis modo…", destaque: t(1, "qualquer modo"), corDestaque: "#ffb3a8" }, { texto: "…teneat, doceat aut defendat…" }]} />
      </Item>
      <Rotulo x={460} y={230} em={t(2, "não se lembra")} ate={t3 - 0.1} texto="“não me lembro dessa parte”" cor="papel" tamanho={36} />
      <Item x={820} y={470} em={t(2, "atestado")} ate={t3 - 0.1} giro={4} som="batida">
        <Papel largura={440} fonte="manuscrito" rubrica="26/5/1616" titulo="Atestado de Belarmino" tamanho={26} linhas={[{ texto: "…nem defender nem sustentar" }]} />
      </Item>
      <Rotulo x={820} y={610} em={t(2, "guardou")} ate={t3 - 0.1} texto={<span><s>GUARDA ESTE PAPEL</s> AGORA!</span>} cor="destaque" tamanho={38} giro={-4} som="ding" />
      <Rotulo x={760} y={250} em={t3 + 0.3} texto="“não defendi Copérnico”" cor="papel" tamanho={44} />
      <Rotulo x={760} y={370} em={t(4, "fracos")} texto="“mostrei que os argumentos eram fracos”" cor="papel" tamanho={36} giro={2} />
    </Palco169>
  );
};

// ---------- 30/4/1633: a saída negociada ----------
const Acordo: React.FC<PropsCena> = ({ cena }) => {
  const t = useTempo(cena);
  const t2 = t(2);
  const t3 = t(3);
  return (
    <Palco169>
      <Camada ate={t2}>
        <Mesa />
        {[0, 1, 2].map((i) => (
          <Item key={i} x={480 + i * 480} y={480} em={t(1, "três") + i * 0.2} giro={-3 + i * 3} som="swipe">
            <Papel largura={400} fonte="manuscrito" rubrica={["Oreggi", "Inchofer", "Pasqualigo"][i]} titulo="Parecer" tamanho={28} linhas={[{ texto: "defende Copérnico:" }, { texto: "SIM", destaque: t(1, "sim") + i * 0.15, corDestaque: "#ffb3a8" }]} />
          </Item>
        ))}
        <Item x={960} y={560} em={0.05} ate={t(1, "três") - 0.1} giro={2} som={null}>
          <Papel largura={720} fonte="manuscrito" rubrica="1º depoimento · 12/4/1633 · resumo" tamanho={32} linhas={[{ texto: "“No livro, não defendi Copérnico." }, { texto: "Mostrei o contrário.”" }]} />
        </Item>
        <Rotulo x={960} y={180} em={0.1} texto="ninguém acreditou" cor="caneta" tamanho={52} som="fiasco" />
      </Camada>
      <Camada de={t2}>
        <Palacio noite>
          <rect x={860} y={300} width={200} height={520} fill="#1a1424" />
          <rect x={955} y={300} width={10} height={520} fill="#f0c66a" opacity={0.85} />
          <Personagem visual={elenco.dominicano} altura={540} x={600} y={1000} poses={[{ t: 0, valor: "explicando" }]} expressoes={[{ t: 0, valor: "convencido" }]} olhar={1} semente="acm" />
          <Personagem visual={elenco.galileu} altura={540} x={1320} y={1000} poses={[{ t: 0, valor: "pensando" }, { t: t3, valor: "explicando" }]} expressoes={[{ t: 0, valor: "cetico" }, { t: t3, valor: "neutro" }]} olhar={-1} espelhar semente="acg" />
        </Palacio>
        <Rotulo x={760} y={220} em={t2 + 0.2} ate={t3 - 0.1} texto="portas fechadas" cor="escuro" tamanho={42} />
      </Camada>
      <Item x={790} y={280} em={t3} giro={-2} som="swipe" queda>
        <Papel
          largura={900}
          fonte="manuscrito"
          rubrica="Depoimento de 30/4/1633 · tradução nossa"
          tamanho={34}
          linhas={[
            { texto: "…deixei os argumentos fortes demais," },
            { texto: "por uma vã ambição e o gosto de parecer", destaque: t(3, "vaidade") },
            { texto: "mais esperto que o comum dos homens…", destaque: t(3, "esperto") },
          ]}
        />
      </Item>
      <Rotulo x={900} y={760} em={t(4, "acrescentar")} texto="+1 ou 2 dias no Diálogo, refutando tudo" cor="destaque" tamanho={40} giro={-2} />
    </Palco169>
  );
};

// ---------- 16/6/1633: a decisão ----------
const Decisao: React.FC<PropsCena> = ({ cena }) => {
  const t = useTempo(cena);
  const itens = [
    { txt: "interrogar sobre a intenção", em: t(2, "intenção") },
    { txt: "…mesmo com ameaça de tortura", em: t(2, "tortura"), cor: cores.caneta },
    { txt: "abjurar", em: t(3, "abjuraria") },
    { txt: "prisão a critério do tribunal", em: t(3, "preso") },
    { txt: "Diálogo proibido", em: t(3, "proibido") },
  ];
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <Palco169>
      <Tribunal>
        {[620, 820, 1100, 1300].map((x, i) => (
          <Personagem key={x} visual={elenco.cardeal} altura={420} x={x} y={760} poses={[{ t: 0, valor: "neutro" }]} expressoes={[{ t: 0, valor: "cetico" }]} semente={`dc${i}`} />
        ))}
        <Personagem visual={elenco.urbano} altura={480} x={960} y={760} poses={[{ t: 0, valor: "neutro" }, { t: t(1, "decisão"), valor: "apontando" }]} expressoes={[{ t: 0, valor: "cetico" }]} semente="dcu" />
        <rect x={420} y={600} width={1080} height={70} fill="#8a1a22" />
        <rect x={420} y={660} width={1080} height={140} fill="#6d121a" />
      </Tribunal>
      <Rotulo x={960} y={200} em={t(1, "16")} texto="16/6/1633 · reunião presidida pelo papa" cor="escuro" tamanho={40} />
      <Rotulo x={420} y={380} em={0.2} ate={t(1)} texto="o acordo não fechou" cor="caneta" tamanho={44} som="fiasco" />
      <Item x={960} y={760} em={t(2) - 0.1} giro={-1} som="swipe">
        <div style={{ width: 860, background: tinta.papel, padding: "18px 30px", boxShadow: "10px 12px 0 rgba(0,0,0,0.35)" }}>
          {itens.map((it) => {
            const p = interpolate(frame, [it.em * fps, (it.em + 0.25) * fps], [0, 1], travar);
            return (
              <div key={it.txt} style={{ opacity: p, transform: `translateX(${(1 - p) * 30}px)`, fontFamily: fontes.texto, fontWeight: 700, fontSize: 32, color: it.cor ?? tinta.tinta, margin: "4px 0" }}>
                ☐ {it.txt}
              </div>
            );
          })}
        </div>
      </Item>
      {itens.map((it) => (
        <Som key={it.txt} nome="clique" em={it.em} volume={0.25} />
      ))}
    </Palco169>
  );
};

// ---------- 21/6/1633: o último interrogatório ----------
const Tortura: React.FC<PropsCena> = ({ cena }) => {
  const t = useTempo(cena);
  const t3 = t(3);
  const t7 = t(7);
  return (
    <Palco169 fundo={<Mesa />}>
      <Letreiro x={560} y={150} em={0.1} ate={t3 - 0.1} texto="21/6/1633" tamanho={100} som="tambor" />
      <Rotulo x={560} y={280} em={t(1, "tortura")} ate={t3 - 0.1} texto="lembram a tortura" cor="caneta" tamanho={44} som="alerta" />
      <Item x={760} y={540} em={t(2)} giro={-1} som="swipe" queda>
        <Papel
          largura={1100}
          fonte="manuscrito"
          rubrica="Ata de 21/6/1633 · Opere XIX, 361-362 · tradução nossa"
          tamanho={34}
          linhas={[
            { texto: "“Eu não sustento nem sustentei essa opinião de Copérnico", destaque: t3 },
            { texto: "desde que me mandaram abandoná-la.", destaque: t3 + 1.2 },
            { texto: "De resto, estou aqui nas mãos de vocês;", destaque: t(4) },
            { texto: "façam o que quiserem.”", destaque: t(5) },
            { texto: "…como nada mais se pôde obter, foi mandado de volta.", destaque: t(6, "nada mais"), corDestaque: "#c9b6ff" },
          ]}
        />
      </Item>
      <Veredito tipo="LENDA" em={t7} x={1550} y={330} giro={-10} tamanho={96} />
      <Rotulo x={1550} y={450} em={t7 + 0.1} texto="torturado" cor="papel" tamanho={40} som={null} />
      <Veredito tipo="FATO" em={t(8)} x={1550} y={700} giro={8} tamanho={96} />
      <Rotulo x={1550} y={820} em={t(8) + 0.1} texto="ameaçado" cor="papel" tamanho={40} som={null} />
    </Palco169>
  );
};

// ---------- de onde vem o mito da tortura ----------
const MitoTortura: React.FC<PropsCena> = ({ cena }) => {
  const t = useTempo(cena);
  const t3 = t(3);
  const anos = useProgresso(t(5), t(5) + 2.2);
  return (
    <Palco169 fundo={<Mesa />}>
      <Camada ate={t3}>
        <Item x={520} y={420} em={0.1} giro={-4} som="swipe" queda>
          <Recorte largura={680} jornal="GAZETA ILUSTRADA · SÉC. XIX" manchete="Galileu torturado!" sub="(manchete imaginária)" tamanho={70} />
        </Item>
        <Item x={1300} y={500} em={t(1)} giro={2} som="swipe" queda>
          <Papel largura={720} fonte="manuscrito" rubrica="Sentença de 22/6/1633 · lida em público" tamanho={34} linhas={[{ texto: "…giudicassimo esser necessario" }, { texto: "venir contro di te al rigoroso esame…", destaque: t(1, "exame rigoroso") }]} />
        </Item>
        <Rotulo x={1300} y={760} em={t(2, "nome da tortura")} texto="“exame rigoroso” = tortura, no jargão" cor="caneta" tamanho={38} />
      </Camada>
      <Camada de={t3}>
        <Item x={960} y={360} em={t3} giro={-1} som="batida">
          <div style={{ width: 1400, height: 20, background: "rgba(236,220,180,0.25)", borderRadius: 10, position: "relative" }}>
            <div style={{ width: `${anos * 100}%`, height: "100%", background: cores.caneta, borderRadius: 10 }} />
            <div style={{ position: "absolute", left: 0, top: 34, fontFamily: fontes.texto, fontWeight: 800, fontSize: 36, color: cores.pergaminho }}>1633</div>
            <div style={{ position: "absolute", right: 0, top: 34, fontFamily: fontes.texto, fontWeight: 800, fontSize: 36, color: cores.pergaminho, opacity: anos }}>c. 1877</div>
            <div style={{ position: "absolute", left: "50%", top: -70, transform: "translateX(-50%)", fontFamily: fontes.texto, fontWeight: 800, fontSize: 40, color: cores.destaque }}>autos trancados 🔒</div>
          </div>
        </Item>
        <Rotulo x={960} y={560} em={t(4, "Finocchiaro")} texto={"“mito falso, mas bem fundado”\nMaurice Finocchiaro"} cor="escuro" tamanho={44} />
        <Rotulo x={960} y={760} em={t(5, "duzentos")} texto="~250 anos com motivo para acreditar" cor="destaque" tamanho={40} />
      </Camada>
    </Palco169>
  );
};

// ---------- 22/6/1633: a sentença ----------
const Minerva: React.FC<PropsCena> = ({ cena }) => {
  const t = useTempo(cena);
  const t1 = t(1);
  return (
    <Palco169>
      <Camada ate={t1}>
        <Roma ceu="tarde">
          <g fill="#3a2d55">
            <rect x={600} y={460} width={720} height={360} />
            <path d="M600 460 L960 300 L1320 460Z" />
            <circle cx={960} cy={400} r={46} fill="#5a4a78" />
            <rect x={900} y={640} width={120} height={180} fill="#241d3a" />
          </g>
        </Roma>
        <Letreiro x={960} y={170} em={t(0, "22")} texto="22 de junho de 1633" tamanho={96} />
        <Rotulo x={960} y={560} em={t(0, "Minerva")} texto="Santa Maria sopra Minerva, Roma" cor="escuro" tamanho={40} />
      </Camada>
      <Camada de={t1}>
        <Mesa />
        <Item x={800} y={540} em={t1} giro={-1} som="swipe" queda>
          <Papel
            largura={1100}
            fonte="manuscrito"
            rubrica="Sentença · 22/6/1633 · Opere XIX"
            tamanho={34}
            linhas={[
              { texto: "…ti sei reso a questo S. Off.o vehementemente" },
              { texto: "sospetto d'heresia,", destaque: t(1, "suspeito"), corDestaque: "#ffb3a8" },
              { texto: "cioè d'haver tenuto e creduto dottrina falsa", destaque: t(3, "falsa") },
              { texto: "e contraria alle Sacre e divine Scritture…", destaque: t(3, "Escritura") },
              { texto: "…e che si possa tener e difendere per probabile…", destaque: t(4, "provável") },
            ]}
          />
        </Item>
        <Circulo x={425} y={520} rx={150} ry={30} em={t(2, "suspeito")} />
        <Rotulo x={1560} y={600} em={t(2, "suspeito")} texto="SUSPEITO" cor="caneta" tamanho={52} giro={-5} som="caneta" />
      </Camada>
    </Palco169>
  );
};

// ---------- as assinaturas ----------
const Assinaturas: React.FC<PropsCena> = ({ cena }) => {
  const t = useTempo(cena);
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tSete = t(2);
  const nomes = [
    { n: "Felice Centini", ok: true },
    { n: "Guido Bentivoglio", ok: true },
    { n: "Desiderio Scaglia", ok: true },
    { n: "Antonio Barberini", ok: true },
    { n: "Gaspar Borgia", ok: false },
    { n: "Berlinghiero Gessi", ok: true },
    { n: "Fabrizio Verospi", ok: true },
    { n: "Laudivio Zacchia", ok: false },
    { n: "Marzio Ginetti", ok: true },
    { n: "Francesco Barberini", ok: false },
  ];
  let k = 0;
  const contagem = Math.max(0, Math.ceil(t(1, "quantos") + 1.2 - frame / fps));
  return (
    <Palco169 fundo={<Mesa />}>
      <Item x={620} y={540} em={0.1} giro={-1} som="swipe">
        <div style={{ width: 860, background: tinta.papel, padding: "22px 34px", boxShadow: "10px 12px 0 rgba(0,0,0,0.35)" }}>
          <div style={{ fontFamily: fontes.texto, fontWeight: 700, fontSize: 22, letterSpacing: 2, color: "#7a6a58" }}>CARDEAIS LISTADOS NA SENTENÇA</div>
          {nomes.map((c) => {
            const i = c.ok ? k++ : -1;
            const em = tSete + 0.12 * Math.max(0, i);
            const p = c.ok ? interpolate(frame, [em * fps, (em + 0.2) * fps], [0, 1], travar) : 0;
            return (
              <div key={c.n} style={{ display: "flex", alignItems: "center", gap: 18, fontFamily: fontes.titulo, fontSize: 32, color: tinta.tinta, margin: "2px 0", height: 44 }}>
                <span style={{ width: 300 }}>{c.n}</span>
                <span style={{ flex: 1, borderBottom: "2px solid rgba(42,29,20,0.35)", position: "relative", height: 30 }}>
                  {c.ok ? (
                    <span style={{ position: "absolute", left: 10, bottom: 0, fontStyle: "italic", fontSize: 30, color: "#2a3a8a", clipPath: `inset(0 ${(1 - p) * 100}% 0 0)` }}>{c.n.split(" ")[1]} ~~~</span>
                  ) : null}
                </span>
              </div>
            );
          })}
        </div>
      </Item>
      <Rotulo x={1450} y={220} em={t(1)} ate={tSete} texto="Chuta aí: quantos assinaram?" cor="destaque" tamanho={44} />
      {frame >= t(1, "quantos") * fps && frame < tSete * fps ? (
        <div style={{ position: "absolute", left: 1350, top: 320, width: 200, textAlign: "center", fontFamily: fontes.titulo, fontWeight: 700, fontSize: 180, color: cores.pergaminho }}>{contagem || ""}</div>
      ) : null}
      <Som nome="relogio" em={t(1, "quantos")} volume={0.35} />
      <Letreiro x={1450} y={380} em={tSete} texto="7 de 10" tamanho={150} som="impacto" />
      <Circulo x={620} y={532} rx={440} ry={26} em={t(3, "Borgia")} />
      <Circulo x={620} y={670} rx={440} ry={26} em={t(3, "Zacchia")} som={false} />
      <Circulo x={620} y={762} rx={440} ry={26} em={t(3, "Francesco")} som={false} />
      <Rotulo x={1450} y={560} em={t(3, "sobrinho")} texto="F. Barberini: sobrinho do papa" cor="escuro" tamanho={36} />
      <Rotulo x={1450} y={660} em={t(4, "ninguém sabe")} texto="motivo: ninguém sabe ao certo" cor="papel" tamanho={36} />
      <Rotulo x={1450} y={760} em={t(5, "papa")} texto="papa: nenhuma assinatura" cor="caneta" tamanho={36} />
      <Rotulo x={1450} y={860} em={t(6, "definição")} texto="NÃO É ATO INFALÍVEL" cor="destaque" tamanho={44} giro={-3} som="batida" />
    </Palco169>
  );
};

// ---------- as penas ----------
const Penas: React.FC<PropsCena> = ({ cena }) => {
  const t = useTempo(cena);
  const sai = useProgresso(0.1, t(2, "três anos") + 0.8);
  const linhas = [
    { txt: "DIÁLOGO .............. PROIBIDO", em: t(0, "proibido") },
    { txt: "PRISÃO FORMAL ..... a critério do tribunal", em: t(1, "critério") },
    { txt: "7 SALMOS PENITENCIAIS", em: t(2, "salmos") },
    { txt: "1x por semana · 3 anos", em: t(2, "três anos") },
  ];
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <Palco169 fundo={<Mesa />}>
      <div style={{ position: "absolute", left: 560, top: 120, width: 800, height: 60, background: "#2a2730", borderRadius: 10, boxShadow: "8px 10px 0 rgba(0,0,0,0.35)" }} />
      <div style={{ position: "absolute", left: 600, top: 170, width: 720, height: 80 + sai * 640, overflow: "hidden" }}>
        <div style={{ background: "#f6f1e6", padding: "24px 36px", fontFamily: "monospace", fontSize: 34, color: "#1a1424", boxShadow: "6px 8px 0 rgba(0,0,0,0.3)", minHeight: 700 }}>
          <div style={{ textAlign: "center", fontWeight: 900, letterSpacing: 4 }}>RECIBO DA SENTENÇA</div>
          <div style={{ textAlign: "center", fontSize: 24, opacity: 0.7 }}>Santo Ofício · Roma · 22/06/1633</div>
          <div style={{ borderTop: "3px dashed #1a1424", margin: "16px 0" }} />
          {linhas.map((l) => (
            <div key={l.txt} style={{ opacity: frame >= l.em * fps ? 1 : 0, margin: "14px 0", fontWeight: 700 }}>
              {l.txt}
            </div>
          ))}
          <div style={{ borderTop: "3px dashed #1a1424", margin: "16px 0" }} />
        </div>
      </div>
      {linhas.map((l) => (
        <Som key={l.txt} nome="digitar" em={l.em} volume={0.3} />
      ))}
      <Veredito tipo="FATO" em={t(2, "três anos") + 0.6} x={1450} y={760} giro={-8} tamanho={90} />
    </Palco169>
  );
};

// ---------- a abjuração (tom sóbrio) ----------
const Abjuracao: React.FC<PropsCena> = ({ cena }) => {
  const t = useTempo(cena);
  const zoom = interpolate(useProgresso(0, cena.duracao), [0, 1], [1, 1.12]);
  return (
    <Palco169>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${zoom})`, transformOrigin: "35% 60%" }}>
        <Tribunal>
          <Personagem visual={elenco.galileu} altura={540} x={560} y={1060} poses={[{ t: 0, valor: "pensando" }]} expressoes={[{ t: 0, valor: "neutro" }, { t: t(3), valor: "cetico" }]} olhar={1} semente="abj" />
          <Genuflexorio x={560} y={820} />
        </Tribunal>
        <Veu opacidade={0.25} />
      </div>
      <Item x={1240} y={500} em={t(1) - 0.2} giro={-1} som={null}>
        <Papel
          largura={760}
          fonte="manuscrito"
          rubrica="Abjuração · 22/6/1633 · tradução nossa"
          tamanho={36}
          linhas={[
            { texto: "Com coração sincero e fé não fingida," },
            { texto: "abjuro, maldigo e detesto", destaque: t(1, "abjuro"), corDestaque: "#c9b6ff" },
            { texto: "os ditos erros e heresias…" },
          ]}
        />
      </Item>
      <Rotulo x={560} y={330} em={t(2)} texto="69 anos" cor="escuro" tamanho={44} som={null} />
    </Palco169>
  );
};

// ---------- Eppur si muove ----------
const Eppur: React.FC<PropsCena> = ({ cena }) => {
  const t = useTempo(cena);
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t2 = t(2);
  const t3 = t(3);
  const t5 = t(5);
  const congela = frame >= t3 * fps;
  const tremor = useTremor(t(0, "bate o pé"), 20);
  return (
    <Palco169 fundo={<Mesa />}>
      <Camada ate={t5}>
        <div style={{ position: "absolute", inset: 0, transform: congela ? "rotate(-3deg) scale(0.62) translate(-300px, -120px)" : tremor, filter: congela ? "sepia(0.85) contrast(0.9)" : "none", border: congela ? "28px solid #f4efe4" : "none", boxShadow: congela ? "16px 18px 0 rgba(0,0,0,0.4)" : "none", overflow: "hidden" }}>
          <Tribunal>
            <Personagem visual={elenco.galileu} altura={580} x={700} y={1000} poses={[{ t: 0, valor: "neutro" }, { t: t(0, "levanta"), valor: "bracosAbertos" }, { t: t(0, "murmura"), valor: "apontando" }]} expressoes={[{ t: 0, valor: "neutro" }, { t: t(0, "levanta"), valor: "convencido" }]} olhar={1} semente="epp" />
          </Tribunal>
          <Letreiro x={1240} y={380} em={t(0, "Eppur")} texto="“Eppur si muove”" tamanho={110} som="impacto" />
        </div>
        <Rotulo x={1240} y={540} em={t(1)} ate={t3} texto="“e, no entanto, ela se move”" cor="papel" tamanho={44} som={null} />
        <Rotulo x={1240} y={660} em={t2} ate={t3} texto="Bonito." cor="destaque" tamanho={52} som="brilho" />
        <Rotulo x={1400} y={620} em={t3 + 0.2} texto="ninguém registrou na época" cor="caneta" tamanho={42} giro={3} som="fiasco" />
        <Rotulo x={1400} y={740} em={t(4, "autos")} texto="nem as atas, nem Viviani" cor="escuro" tamanho={38} giro={-2} />
      </Camada>
      <Camada de={t5}>
        <Item x={760} y={500} em={t5} giro={-2} som="swipe" queda>
          <Papel
            largura={1060}
            fonte="impresso"
            rubrica="G. Baretti, The Italian Library · Londres, 1757, p. 52"
            tamanho={34}
            linhas={[
              { texto: "“…was put into the Inquisition for six years,", destaque: t(6, "seis anos"), corDestaque: "#ffb3a8" },
              { texto: "and put to the torture…", destaque: t(6, "torturado"), corDestaque: "#ffb3a8" },
              { texto: "…stamping with his foot, in a contemplative mood," },
              { texto: "said, Eppur si move…”", destaque: t5 + 1.5 },
            ]}
          />
        </Item>
        <Rotulo x={760} y={180} em={t5 + 0.3} texto="1ª vez impressa: 1757, 124 anos depois" cor="destaque" tamanho={40} />
        <Veredito tipo="LENDA" em={t(7) - 0.1} x={1520} y={650} giro={-10} tamanho={84} />
        <Rotulo x={1520} y={770} em={t(7)} texto="3 lendas pelo preço de 1" cor="caneta" tamanho={36} som={null} />
        <Rotulo x={760} y={780} em={t(8, "segundo processo")} texto="atalho para o 2º processo" cor="escuro" tamanho={40} giro={2} />
      </Camada>
    </Palco169>
  );
};

export const cenasC6 = { Intimacao, Chegada, Interrogatorio, Acordo, Decisao, Tortura, MitoTortura, Minerva, Assinaturas, Penas, Abjuracao, Eppur };

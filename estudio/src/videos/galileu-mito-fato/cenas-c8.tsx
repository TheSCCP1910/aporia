// Capítulos 8 ("Prisão sem grades") e 9 ("Quem estava certo?").
// Fontes: Sobel, Galileo's Daughter (1999), cartas de Maria Celeste; Discorsi (Leiden, Elzevir, 1638);
// Milton, Areopagitica (1644); Museo Galileo (dedo médio, inv. 2432); Bradley, Phil. Trans. 35 (1729);
// Bessel (1838); Foucault (1851); edição de Pádua (1744); Índices de 1758 e 1835; decisão de 1822;
// João Paulo II, discurso de 31/10/1992; Finocchiaro, Retrying Galileo (2005); Ratzinger, discurso de 1990.
import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Contador, Som } from "../../marca/efeitos";
import { elenco, Personagem, type Visual } from "../../marca/Personagem";
import { cores, fontes } from "../../marca/tema";
import type { PropsCena } from "../../tipos";
import { CeuNoturno, Gabinete, Roma, Toscana } from "./cenarios";
import { LUGARES, MapaItalia, Pasta } from "./desenhos";
import { Alegacao, Desenho, Item, Letreiro, Mesa, Palco169, Papel, Recorte, Rotulo, tinta, travar, useProgresso, useTempo, Veredito, Veu } from "./kit";
import { Camada, Surge } from "./pecas";

const bento: Visual = { pele: "#efcdb0", cabelo: "#f2f0ea", estiloCabelo: "curto", barba: "nenhuma", roupa: "#f6f3ec", traje: "batina", capa: "#b3202a", chapeu: { tipo: "solideu", cor: "#ffffff" }, sandalia: "#7a1418" };
const ratzinger: Visual = { ...bento, roupa: "#1f1d22", capa: "#b3202a", chapeu: { tipo: "solideu", cor: "#b3202a" }, sandalia: "#141215" };
const discipulo: Visual = { pele: "#e3b694", cabelo: "#5a3a26", estiloCabelo: "curto", barba: "nenhuma", roupa: "#2a2730", gola: "#ece6da", sandalia: "#141215" };

// Quadro de placar com duas colunas (Galileu × seus juízes).
type ItemPlacar = { txt: string; ok: boolean; em: number };
const Quadro: React.FC<{ esquerda: ItemPlacar[]; direita: ItemPlacar[] }> = ({ esquerda, direita }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const coluna = (titulo: string, itens: ItemPlacar[]) => (
    <div style={{ flex: 1, padding: "0 30px" }}>
      <div style={{ fontFamily: fontes.titulo, fontWeight: 700, fontSize: 56, color: cores.destaque, textAlign: "center", borderBottom: `4px solid ${cores.ouro}`, paddingBottom: 10, marginBottom: 16 }}>{titulo}</div>
      {itens.map((it) => {
        const p = interpolate(frame, [it.em * fps, (it.em + 0.2) * fps], [0, 1], travar);
        return (
          <div key={it.txt} style={{ display: "flex", alignItems: "center", gap: 18, opacity: p, transform: `scale(${0.8 + 0.2 * p})`, transformOrigin: "0 50%", margin: "10px 0", fontFamily: fontes.texto, fontWeight: 700, fontSize: 36, color: cores.pergaminho }}>
            <span style={{ width: 52, height: 52, borderRadius: 26, background: it.ok ? "#2f8a3e" : cores.caneta, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 900 }}>{it.ok ? "✓" : "✗"}</span>
            {it.txt}
          </div>
        );
      })}
    </div>
  );
  return (
    <div style={{ position: "absolute", left: 140, top: 120, width: 1640, height: 720, background: "rgba(10,8,24,0.88)", border: `6px solid ${cores.ouro}`, borderRadius: 22, padding: "30px 10px", display: "flex", boxShadow: "14px 16px 0 rgba(0,0,0,0.4)" }}>
      {coluna("GALILEU", esquerda)}
      <div style={{ width: 4, background: cores.ouro, opacity: 0.6 }} />
      {coluna("SEUS JUÍZES", direita)}
    </div>
  );
};

// ---------- da prisão à prisão domiciliar ----------
const Prisao: React.FC<PropsCena> = ({ cena }) => {
  const t = useTempo(cena);
  const t2 = t(2);
  const t5 = t(5);
  return (
    <Palco169 fundo={<Mesa />}>
      <Camada ate={t2}>
        <Alegacao texto="Apodreceu numa prisão" tipo="LENDA" em={0.1} emCarimbo={t(1, "trocada")} x={960} y={420} largura={900} tamanho={60} />
        <Rotulo x={960} y={620} em={t(1, "trocada")} texto="pena trocada em poucos dias" cor="destaque" tamanho={44} />
      </Camada>
      <Item x={600} y={520} em={t2} giro={-2} som="swipe">
        <div style={{ background: "#efe2c2", padding: 12, boxShadow: "10px 12px 0 rgba(0,0,0,0.35)" }}>
          <MapaItalia
            largura={560}
            recorte={[150, 80, 640, 720]}
            alfinetes={[
              { onde: LUGARES.roma, nome: "Roma", em: t2 },
              { onde: LUGARES.siena, nome: "Siena", em: t(3) + 0.3 },
              { onde: LUGARES.arcetri, nome: "Arcetri", em: t(4) + 0.3, lado: "e" },
            ]}
            rotas={[
              { de: LUGARES.roma, para: LUGARES.siena, em: t(3), dur: 0.6 },
              { de: LUGARES.siena, para: LUGARES.arcetri, em: t(4), dur: 0.5 },
            ]}
          />
        </div>
      </Item>
      <Rotulo x={1380} y={250} em={t2} texto="Roma · Villa Medici" cor="escuro" tamanho={40} />
      <Rotulo x={1380} y={380} em={t(3)} texto={"Siena · ~5 meses\nhóspede do arcebispo Piccolomini"} cor="escuro" tamanho={36} />
      <Rotulo x={1380} y={530} em={t(4)} texto={"Arcetri · dez. 1633\nvila Il Gioiello"} cor="escuro" tamanho={36} />
      <Rotulo x={1380} y={680} em={t5} texto="sair? só com permissão" cor="caneta" tamanho={40} />
      <Veredito tipo="FATO" em={t(6, "domiciliar")} x={1380} y={830} giro={-6} tamanho={80} />
    </Palco169>
  );
};

// ---------- Maria Celeste (tom sóbrio) ----------
const MariaCeleste: React.FC<PropsCena> = ({ cena }) => {
  const t = useTempo(cena);
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const seg = frame / fps;
  const t1 = t(1);
  const t3 = t(3);
  const chama = 1 - useProgresso(t3 + 1, t(4) + 1.2);
  const escuro = useProgresso(t3, t(4) + 1);
  const voando = seg >= t1 && seg < t3;
  return (
    <Palco169>
      <Toscana ceu="crepusculo">
        {/* convento de San Matteo e a vila de Galileu */}
        <g fill="#6a5a48">
          <rect x={160} y={560} width={420} height={260} />
          <path d="M140 560 L370 440 L600 560Z" fill="#7a4a3a" />
          <rect x={520} y={440} width={50} height={130} />
        </g>
        <g fill="#8a7a62">
          <rect x={1320} y={600} width={440} height={220} />
          <path d="M1300 600 L1540 500 L1780 600Z" fill="#7a4a3a" />
          <rect x={1380} y={660} width={60} height={70} fill="#f0c66a" opacity={0.8} />
        </g>
        <Personagem visual={elenco.mariaCeleste} altura={500} x={700} y={1000} poses={[{ t: 0, valor: "neutro" }, { t: t1, valor: "explicando" }, { t: t(2), valor: "pensando" }]} expressoes={[{ t: 0, valor: "feliz" }, { t: t(2), valor: "neutro" }]} olhar={1} semente="mce" />
        <Personagem visual={elenco.galileu} altura={520} x={1240} y={1000} poses={[{ t: 0, valor: "neutro" }]} expressoes={[{ t: 0, valor: "feliz" }, { t: t3, valor: "neutro" }]} olhar={-1} espelhar semente="mcg" />
        {voando
          ? [0, 1, 2].map((i) => {
              const p = ((seg - t1) * 0.6 + i / 3) % 1;
              const x = 760 + p * 440;
              const y = 560 - Math.sin(p * Math.PI) * 220;
              return <rect key={i} x={x - 30} y={y - 20} width={60} height={40} rx={4} fill="#f4efe4" stroke="#b9a57e" strokeWidth={3} transform={`rotate(${-10 + p * 20} ${x} ${y})`} />;
            })
          : null}
      </Toscana>
      <div style={{ position: "absolute", inset: 0, background: `rgba(5,7,15,${0.55 * escuro})` }} />
      <Rotulo x={370} y={360} em={0.3} ate={t3} texto="convento de San Matteo" cor="escuro" tamanho={36} />
      <Rotulo x={740} y={275} em={t(1, "Maria Celeste")} ate={t(2, "salmos")} texto="irmã Maria Celeste" cor="papel" tamanho={40} />
      <Item x={1160} y={240} em={t(2, "salmos")} ate={t3} giro={-2} som="swipe">
        <Papel largura={520} fonte="manuscrito" titulo="Salmos penitenciais" rubrica="Vulgata" tamanho={30} linhas={[{ texto: "6 · 31 · 37 · 50 · 101 · 129 · 142" }]} />
      </Item>
      <Rotulo x={960} y={430} em={t(2, "no lugar")} ate={t3} texto="ela rezou no lugar dele" cor="destaque" tamanho={40} />
      <Desenho>
        <g opacity={escuro}>
          <rect x={940} y={560} width={40} height={140} rx={6} fill="#f4efe4" />
          <ellipse cx={960} cy={540 + (1 - chama) * 10} rx={14 * chama} ry={30 * chama} fill={cores.sol} />
        </g>
      </Desenho>
      <Rotulo x={960} y={330} em={t3 + 0.3} texto="† 2 de abril de 1634 · 33 anos" cor="papel" tamanho={44} som={null} />
    </Palco169>
  );
};

// ---------- as Duas Novas Ciências ----------
const DuasCiencias: React.FC<PropsCena> = ({ cena }) => {
  const t = useTempo(cena);
  const t2 = t(2);
  const t3 = t(3);
  const t4 = t(4);
  const bola = useProgresso(t2 + 0.3, t2 + 1.6);
  const voo = useProgresso(t2 + 1.6, t2 + 2.4);
  // bola desce o plano e sai em parábola
  const bx = bola < 1 ? 260 + bola * 360 : 620 + voo * 260;
  const by = bola < 1 ? 420 + bola * 220 : 640 + voo * voo * 220;
  return (
    <Palco169>
      <Gabinete>
        <Personagem visual={elenco.galileu} altura={540} x={1500} y={1000} poses={[{ t: 0, valor: "pensando" }, { t: t(1), valor: "explicando" }]} expressoes={[{ t: 0, valor: "neutro" }]} olhar={-1} espelhar semente="dcg" />
        <Personagem visual={discipulo} altura={480} x={1180} y={1000} poses={[{ t: 0, valor: "pensando" }]} expressoes={[{ t: 0, valor: "neutro" }]} olhar={1} semente="dcd" />
        <Surge em={t4}>
          <Personagem visual={elenco.milton} altura={500} x={820} y={1000} poses={[{ t: 0, valor: "acenando" }]} expressoes={[{ t: 0, valor: "feliz" }]} olhar={1} semente="mil" />
        </Surge>
      </Gabinete>
      <Veu opacidade={0.2} />
      <Rotulo x={1500} y={330} em={t(0, "cego")} ate={t2} texto="cego por volta de 1638" cor="escuro" tamanho={38} />
      <Camada de={t2} ate={t3}>
        <Desenho>
          <rect x={160} y={300} width={860} height={600} rx={18} fill="#141838" stroke={cores.ouro} strokeWidth={4} />
          <path d="M220 420 L620 650 L620 670 L220 670Z" fill="#8a6a4a" />
          <path d="M620 650 Q760 660 900 860" stroke={cores.destaque} strokeWidth={4} strokeDasharray="10 10" fill="none" opacity={voo} />
          <circle cx={bx} cy={by - 18} r={18} fill="#e8e4d8" />
        </Desenho>
        <Rotulo x={590} y={260} em={t2} texto="Duas Novas Ciências" cor="destaque" tamanho={46} />
        <Rotulo x={590} y={850} em={t(2, "movimento")} texto="queda dos corpos · resistência dos materiais" cor="papel" tamanho={32} />
      </Camada>
      <Item x={620} y={460} em={t3} ate={t4 + 0.2} giro={-2} som="swipe" queda>
        <Papel largura={780} fonte="impresso" rubrica="Leida, Elzevir, 1638" titulo="Discorsi e dimostrazioni matematiche intorno a due nuove scienze" tamanho={30} />
      </Item>
      <Rotulo x={620} y={700} em={t(3, "Holanda")} ate={t4 + 0.2} texto="impresso na Holanda protestante" cor="caneta" tamanho={38} />
      <Rotulo x={820} y={380} em={t4 + 0.2} texto="John Milton, 1638" cor="papel" tamanho={40} />
      <Item x={760} y={200} em={t(5)} giro={-1} som="swipe">
        <Papel largura={1000} fonte="impresso" rubrica="Milton, Areopagitica (1644)" tamanho={32} linhas={[{ texto: "“…I found and visited the famous Galileo, grown old," }, { texto: "a prisoner to the Inquisition…”", destaque: t(5, "prisioneiro") }]} />
      </Item>
    </Palco169>
  );
};

// ---------- a morte e o dedo ----------
const Morte: React.FC<PropsCena> = ({ cena }) => {
  const t = useTempo(cena);
  const t1 = t(1);
  const t2 = t(2);
  const t3 = t(3);
  const t4 = t(4);
  return (
    <Palco169 fundo={<Mesa luz={false} />}>
      <Camada ate={t1}>
        <CeuNoturno>
          <rect x={900} y={560} width={60} height={200} rx={6} fill="#f4efe4" />
          <ellipse cx={930} cy={540} rx={18} ry={36} fill={cores.sol} />
        </CeuNoturno>
        <Letreiro x={960} y={300} em={0.2} texto="Arcetri, 8 de janeiro de 1642" tamanho={84} som="tambor" />
        <Rotulo x={1180} y={660} em={t(0, "setenta")} texto="77 anos" cor="papel" tamanho={44} som={null} />
      </Camada>
      <Camada de={t1} ate={t4}>
        <Item x={560} y={480} em={t1} ate={t2} giro={-2} som="swipe">
          <Papel largura={620} fonte="manuscrito" rubrica="grão-duque Fernando II" titulo="Projeto de túmulo" tamanho={30} linhas={[{ texto: "mausoléu em Santa Croce…", risco: t(1, "Roma") + 0.6 }]} />
        </Item>
        <Rotulo x={1360} y={420} em={t(1, "Roma")} ate={t2} texto="Roma: homenagear um condenado? Não." cor="caneta" tamanho={38} />
        <Desenho>
          <g opacity={useProgresso(t2, t2 + 0.3) * (1 - useProgresso(t3 - 0.2, t3))}>
            <rect x={760} y={420} width={400} height={300} fill="#3a2e44" stroke="#c9a860" strokeWidth={6} />
            <rect x={880} y={600} width={160} height={60} fill="#6a5a48" />
          </g>
          <g opacity={useProgresso(t3, t3 + 0.3)}>
            <rect x={640} y={640} width={640} height={120} fill="#d9d2c4" />
            <rect x={700} y={540} width={520} height={100} fill="#e8e2d4" />
            <circle cx={960} cy={440} r={70} fill="#efe9dc" />
            <rect x={600} y={760} width={720} height={40} fill="#bfb6a6" />
          </g>
        </Desenho>
        <Rotulo x={960} y={300} em={t2} ate={t3} texto="salinha lateral de Santa Croce" cor="escuro" tamanho={40} />
        <Letreiro x={960} y={250} em={t3} texto="1737: túmulo monumental" tamanho={84} />
      </Camada>
      <Camada de={t4}>
        <Desenho>
          <rect x={860} y={760} width={200} height={60} fill="#6a4a2e" />
          <path d="M880 760 L880 420 Q960 300 1040 420 L1040 760Z" fill="rgba(200,220,255,0.18)" stroke="rgba(220,235,255,0.7)" strokeWidth={5} />
          <rect x={940} y={520} width={40} height={230} rx={20} fill="#e2c3a2" />
          <path d="M944 540 Q960 528 976 540" stroke="#b8946e" strokeWidth={4} fill="none" />
          <rect x={920} y={700} width={80} height={60} rx={10} fill="#c9a860" />
        </Desenho>
        <Rotulo x={960} y={250} em={t4 + 0.2} texto="tiraram alguns dedos na mudança (1737)" cor="escuro" tamanho={38} />
        <Rotulo x={1400} y={600} em={t(5, "museu")} texto={"dedo médio, mão direita\nMuseo Galileo, Florença"} cor="papel" tamanho={36} />
        <Rotulo x={600} y={520} em={t(6)} texto="apontado para cima ☝" cor="destaque" tamanho={44} giro={-4} som="ding" />
      </Camada>
    </Palco169>
  );
};

// ---------- o placar ----------
const Placar: React.FC<PropsCena> = ({ cena }) => {
  const t = useTempo(cena);
  return (
    <Palco169 fundo={<Mesa />}>
      <Quadro
        esquerda={[
          { txt: "a Terra se move", ok: true, em: t(1, "a Terra se move") },
          { txt: "marés", ok: false, em: t(2, "marés") },
          { txt: "cometas", ok: false, em: t(2, "cometas") },
          { txt: "elipses de Kepler", ok: false, em: t(2, "elípticas") },
          { txt: "tinha a prova?", ok: false, em: t(3, "prova") },
        ]}
        direita={[]}
      />
      <Som nome="acerto" em={t(1, "a Terra se move")} volume={0.35} />
      {["marés", "cometas", "elípticas"].map((w) => (
        <Som key={w} nome="fiasco" em={t(2, w)} volume={0.2} />
      ))}
      <Rotulo x={1400} y={500} em={0.2} ate={t(1)} texto="Então, meu nobre…" cor="destaque" tamanho={52} />
    </Palco169>
  );
};

// ---------- as evidências que vieram depois ----------
const Evidencias: React.FC<PropsCena> = ({ cena }) => {
  const t = useTempo(cena);
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const marcos = [
    { ano: 1642, txt: "morre Galileu", em: 0.1, x: 260 },
    { ano: 1729, txt: "Bradley: aberração da luz", em: t(0, "1729"), x: 720 },
    { ano: 1838, txt: "Bessel: paralaxe", em: t(1, "1838"), x: 1180 },
    { ano: 1851, txt: "Foucault: pêndulo", em: t(2, "1851"), x: 1640 },
  ];
  const ang = Math.sin((frame / fps) * 2.2) * 0.35;
  return (
    <Palco169 fundo={<Mesa />}>
      <div style={{ position: "absolute", left: 260, top: 295, width: 1380, height: 10, background: cores.ouro, borderRadius: 5 }} />
      {marcos.map((m, i) => (
        <Item key={m.ano} x={m.x - 180} y={283} ancora="topo-esquerda" em={m.em} som={i ? "batida" : null}>
          <div style={{ textAlign: "center", width: 360 }}>
            <div style={{ width: 34, height: 34, borderRadius: 17, background: i ? cores.destaque : cores.caneta, margin: "0 auto" }} />
            <div style={{ fontFamily: fontes.titulo, fontWeight: 700, fontSize: 72, color: cores.pergaminho }}>{m.ano}</div>
            <div style={{ fontFamily: fontes.texto, fontWeight: 700, fontSize: 30, color: cores.pergaminho }}>{m.txt}</div>
            {i ? (
              <div style={{ fontFamily: fontes.texto, fontWeight: 800, fontSize: 28, color: cores.destaque, marginTop: 6 }}>
                +<Contador de={0} ate={m.ano - 1642} em={m.em + 0.2} duracao={0.6} /> anos
              </div>
            ) : null}
          </div>
        </Item>
      ))}
      <Desenho>
        <g opacity={useProgresso(t(2, "pêndulo"), t(2, "pêndulo") + 0.3)}>
          <line x1={1640} y1={560} x2={1640 + Math.sin(ang) * 300} y2={560 + Math.cos(ang) * 300} stroke="#c9a860" strokeWidth={4} />
          <circle cx={1640 + Math.sin(ang) * 300} cy={560 + Math.cos(ang) * 300} r={26} fill="#c9a860" />
        </g>
      </Desenho>
      <Rotulo x={760} y={720} em={t(3)} texto="Galileu não viu nenhuma" cor="caneta" tamanho={48} som="fiasco" />
    </Palco169>
  );
};

// ---------- os juízes ----------
const Juizes: React.FC<PropsCena> = ({ cena }) => {
  const t = useTempo(cena);
  return (
    <Palco169 fundo={<Mesa />}>
      <Quadro
        esquerda={[
          { txt: "a Terra se move", ok: true, em: 0 },
          { txt: "marés", ok: false, em: 0 },
          { txt: "cometas", ok: false, em: 0 },
          { txt: "elipses de Kepler", ok: false, em: 0 },
          { txt: "tinha a prova?", ok: false, em: 0 },
        ]}
        direita={[
          { txt: "não havia prova", ok: true, em: t(0, "não havia prova") },
          { txt: "astronomia virou fé", ok: false, em: t(2, "questão de fé") },
          { txt: "livro aprovado pela censura", ok: false, em: t(3, "censura") },
          { txt: "juramento de joelhos", ok: false, em: t(4, "joelhos") },
          { txt: "Índice por 200+ anos", ok: false, em: t(5, "duzentos") },
        ]}
      />
      <Som nome="acerto" em={t(0, "não havia prova")} volume={0.35} />
      {[
        [2, "questão de fé"],
        [3, "censura"],
        [4, "joelhos"],
        [5, "duzentos"],
      ].map(([i, w]) => (
        <Som key={w as string} nome="fiasco" em={t(i as number, w as string)} volume={0.2} />
      ))}
      <Rotulo x={1380} y={700} em={t(1, "erro")} texto="o erro que importa" cor="caneta" tamanho={40} />
    </Palco169>
  );
};

// ---------- o recuo lento ----------
const Recuo: React.FC<PropsCena> = ({ cena }) => {
  const t = useTempo(cena);
  const marcos = [
    { ano: "1744", txt: "Diálogo reimpresso em Pádua, com a sentença junto", em: t(1, "1744") },
    { ano: "1758", txt: "Índice deixa de proibir em geral a Terra em movimento", em: t(2, "1758") },
    { ano: "1822", txt: "Santo Ofício libera ensinar como opinião dos astrônomos", em: t(3, "1822") },
    { ano: "1835", txt: "Diálogo e Copérnico saem do Índice", em: t(4, "1835") },
  ];
  return (
    <Palco169 fundo={<Mesa />}>
      <Letreiro x={960} y={150} em={0.1} texto="A Igreja recua devagar" tamanho={90} />
      {marcos.map((m, i) => (
        <Item key={m.ano} x={390 + i * 380} y={540} em={m.em} giro={i % 2 ? 2 : -2} som="batida">
          <Papel largura={350} fonte="impresso" tamanho={28} fitas>
            <div style={{ fontFamily: fontes.titulo, fontWeight: 700, fontSize: 84, color: tinta.tinta, lineHeight: 1 }}>{m.ano}</div>
            <div style={{ fontFamily: fontes.texto, fontWeight: 600, fontSize: 28, color: tinta.tinta, marginTop: 12, lineHeight: 1.25 }}>{m.txt}</div>
          </Papel>
        </Item>
      ))}
      <Rotulo x={1530} y={780} em={t(4, "Índice") + 0.3} texto="202 anos depois" cor="destaque" tamanho={40} />
    </Palco169>
  );
};

// ---------- João Paulo II, 1992 ----------
const JoaoPaulo: React.FC<PropsCena> = ({ cena }) => {
  const t = useTempo(cena);
  const t2 = t(2);
  return (
    <Palco169 fundo={<Mesa />}>
      <Desenho>
        <Personagem visual={elenco.joaoPaulo} altura={560} x={1620} y={1010} poses={[{ t: 0, valor: "neutro" }, { t: t2, valor: "explicando" }]} expressoes={[{ t: 0, valor: "neutro" }, { t: t(5), valor: "feliz" }]} olhar={-1} espelhar semente="jp" />
      </Desenho>
      {[
        { ano: "1979", txt: "pede reexame", em: t(0, "1979"), x: 300 },
        { ano: "1981", txt: "cria a comissão", em: t(1, "1981"), x: 700 },
        { ano: "1992", txt: "discurso final", em: t2, x: 1100 },
      ].map((m) => (
        <Item key={m.ano} x={m.x} y={170} em={m.em} som="batida">
          <div style={{ textAlign: "center", fontFamily: fontes.texto, color: cores.pergaminho }}>
            <div style={{ fontFamily: fontes.titulo, fontWeight: 700, fontSize: 64 }}>{m.ano}</div>
            <div style={{ fontWeight: 700, fontSize: 28 }}>{m.txt}</div>
          </div>
        </Item>
      ))}
      <Rotulo x={700} y={290} em={t(1, "onze")} texto="11 anos de trabalho" cor="destaque" tamanho={34} />
      <Item x={740} y={620} em={t2 + 0.3} giro={-1} som="swipe" queda>
        <Papel
          largura={1100}
          fonte="impresso"
          rubrica="João Paulo II · Pontifícia Academia das Ciências · 31/10/1992 · tradução nossa"
          tamanho={33}
          linhas={[
            { texto: "…uma trágica incompreensão mútua…", destaque: t(3, "trágica") },
            { texto: "…a maioria dos teólogos não percebeu a distinção", destaque: t(4, "erro") },
            { texto: "entre a Sagrada Escritura e a sua interpretação…", destaque: t(4, "literal") },
            { texto: "…Galileu, crente sincero, mostrou-se mais perspicaz", destaque: t(5, "perspicaz"), corDestaque: "#c9b6ff" },
            { texto: "do que os teólogos que se lhe opunham.", destaque: t(5, "combateram"), corDestaque: "#c9b6ff" },
          ]}
        />
      </Item>
    </Palco169>
  );
};

// ---------- o "perdão" e a briga de historiadores ----------
const Perdao: React.FC<PropsCena> = ({ cena }) => {
  const t = useTempo(cena);
  const t1 = t(1);
  return (
    <Palco169 fundo={<Mesa />}>
      <Camada ate={t1 + 2.5}>
        {[
          { j: "JORNAL DA MANHÃ", m: "Igreja reabilita Galileu", x: 470, y: 380, g: -4 },
          { j: "THE DAILY COURIER", m: "Galileo was right", x: 1150, y: 330, g: 3 },
          { j: "EL DIARIO", m: "Galileo, rehabilitado", x: 820, y: 640, g: -1 },
        ].map((r, i) => (
          <Item key={r.j} x={r.x} y={r.y} em={0.1 + i * 0.35} giro={r.g} som="swipe" queda>
            <Recorte largura={640} jornal={`${r.j} · 1/11/1992`} manchete={r.m} tamanho={58} />
          </Item>
        ))}
        <Rotulo x={960} y={180} em={0.3} texto="manchetes fictícias, no tom das reais" cor="escuro" tamanho={30} som={null} />
      </Camada>
      <Item x={1500} y={760} em={t1} giro={4} som="carimbo">
        <div style={{ background: tinta.papel, padding: "16px 26px", fontFamily: fontes.texto, fontWeight: 800, fontSize: 36, color: tinta.tinta, boxShadow: "8px 10px 0 rgba(0,0,0,0.35)" }}>
          Sentença de 1633: <span style={{ color: cores.caneta }}>nunca anulada</span>
        </div>
      </Item>
      <Camada de={t(2)}>
        <Item x={520} y={560} em={t(2)} giro={-3} som="swipe">
          <Papel largura={520} fonte="impresso" rubrica="M. A. Finocchiaro · 2005" titulo="Retrying Galileo, 1633-1992" tamanho={28} />
        </Item>
        <Rotulo x={520} y={320} em={t(2, "vago")} texto="“vago: culpa só dos teólogos?”" cor="caneta" tamanho={38} />
        <Rotulo x={1180} y={420} em={t(3)} texto={"“o máximo que uma instituição\nde 2.000 anos costuma fazer”"} cor="papel" tamanho={36} giro={2} />
        <Veredito tipo="DEBATE" em={t(4, "briga")} x={1180} y={600} giro={-8} tamanho={90} />
      </Camada>
    </Palco169>
  );
};

// ---------- La Sapienza, 2008 ----------
const Sapienza: React.FC<PropsCena> = ({ cena }) => {
  const t = useTempo(cena);
  const t2 = t(2);
  const t3 = t(3);
  return (
    <Palco169>
      <Camada ate={t3}>
        <Roma ceu="tarde">
          <g fill="#c9b79a">
            <rect x={520} y={460} width={880} height={360} />
            {[580, 700, 820, 940, 1060, 1180, 1300].map((x) => (
              <rect key={x} x={x} y={500} width={40} height={320} fill="#b3a184" />
            ))}
            <rect x={500} y={430} width={920} height={40} fill="#a8967a" />
          </g>
          <Personagem visual={bento} altura={540} x={1640} y={1000} poses={[{ t: 0, valor: "neutro" }, { t: t(1, "cancelou"), valor: "pensando" }]} expressoes={[{ t: 0, valor: "neutro" }, { t: t(1, "cancelou"), valor: "cetico" }]} olhar={-1} espelhar semente="ben" />
        </Roma>
        <Letreiro x={960} y={170} em={0.1} ate={t(1)} texto="O caso ainda queima" tamanho={96} som="impacto" />
        <Rotulo x={960} y={300} em={t(1)} texto="La Sapienza, Roma · janeiro de 2008" cor="escuro" tamanho={40} />
        <Rotulo x={960} y={640} em={t(1, "cancelou")} texto="VISITA CANCELADA" cor="caneta" tamanho={56} giro={-6} som="carimbo" />
        <Item x={420} y={560} em={t(1, "protestos")} giro={-4} som="swipe">
          <Papel largura={420} fonte="impresso" titulo="Carta de professores" rubrica="protesto" tamanho={26} linhas={[{ texto: "…contra a visita…" }]} />
        </Item>
        <Rotulo x={960} y={420} em={t2} texto="motivo: um discurso de 1990" cor="papel" tamanho={40} />
      </Camada>
      <Camada de={t3}>
        <Mesa />
        <Desenho>
          <Personagem visual={ratzinger} altura={520} x={1650} y={1010} poses={[{ t: 0, valor: "explicando" }]} expressoes={[{ t: 0, valor: "neutro" }]} olhar={-1} espelhar semente="rat" />
        </Desenho>
        <Item x={760} y={480} em={t3} giro={-1} som="swipe" queda>
          <Papel
            largura={1100}
            fonte="impresso"
            rubrica="Card. Joseph Ratzinger · discurso de 1990 · tradução nossa"
            tamanho={33}
            linhas={[
              { texto: "Feyerabend: “…o veredito contra Galileu", destaque: t(3, "racional"), corDestaque: "#ffb3a8" },
              { texto: "foi racional e justo…”", destaque: t(3, "justa"), corDestaque: "#ffb3a8" },
              { texto: "…seria tolice construir sobre isso", destaque: t(4, "tolice") },
              { texto: "uma apologética apressada.", destaque: t(4, "apressada") },
            ]}
          />
        </Item>
        <Rotulo x={760} y={180} em={t(5)} texto="não adiantou" cor="caneta" tamanho={48} som="fiasco" />
        <Rotulo x={760} y={820} em={t(6)} texto="1633 → 2008: arma para os dois lados" cor="destaque" tamanho={42} giro={-2} />
      </Camada>
    </Palco169>
  );
};

// ---------- conclusão: a pasta se fecha ----------
const Conclusao: React.FC<PropsCena> = ({ cena }) => {
  const t = useTempo(cena);
  const t1 = t(1);
  const t4 = t(4);
  const fecha = 1 - useProgresso(t4, t4 + 0.8);
  return (
    <Palco169 fundo={<Mesa />}>
      <Camada ate={t1}>
        <Rotulo x={620} y={360} em={0.2} texto="ciência × fé" cor="papel" tamanho={60} />
        <Rotulo x={1300} y={360} em={t(0, "gênio")} texto="gênio arrogante castigado" cor="papel" tamanho={50} giro={2} />
        <Veredito tipo="LENDA" em={t(0, "guerra") + 0.4} x={620} y={520} tamanho={84} />
        <Veredito tipo="LENDA" em={t(0, "castigo")} x={1300} y={520} tamanho={84} giro={8} />
      </Camada>
      <Camada de={t1} ate={t4}>
        {[
          { txt: "um tribunal que leu a Bíblia como manual de astronomia", em: t1, y: 300 },
          { txt: "um cientista genial que prometeu uma prova que não tinha", em: t(2), y: 480 },
          { txt: "um papa que se sentiu traído por um amigo", em: t(3), y: 660 },
        ].map((l, i) => (
          <Rotulo key={l.txt} x={960} y={l.y} em={l.em} texto={l.txt} cor={i === 1 ? "destaque" : "escuro"} tamanho={44} giro={i % 2 ? 1 : -1} som="batida" />
        ))}
        <Desenho>
          <Surge em={t1}>
            <Personagem visual={elenco.cardeal} altura={330} x={560} y={1030} poses={[{ t: 0, valor: "neutro" }]} expressoes={[{ t: 0, valor: "cetico" }]} olhar={1} semente="cc1" />
          </Surge>
          <Surge em={t(2)}>
            <Personagem visual={elenco.galileu} altura={330} x={960} y={1030} poses={[{ t: 0, valor: "explicando" }]} expressoes={[{ t: 0, valor: "convencido" }]} olhar={1} semente="cc2" />
          </Surge>
          <Surge em={t(3)}>
            <Personagem visual={elenco.urbano} altura={330} x={1360} y={1030} poses={[{ t: 0, valor: "neutro" }]} expressoes={[{ t: 0, valor: "cetico" }]} olhar={-1} espelhar semente="cc3" />
          </Surge>
        </Desenho>
      </Camada>
      <Camada de={t4}>
        <Item x={760} y={600} em={t4} giro={-2} som="impacto" volume={0.4}>
          <Pasta largura={760} abre={fecha} etiqueta="Processo Galilei" sub="CASO ENCERRADO? · 1633-1992" />
        </Item>
        <Desenho>
          <Personagem visual={elenco.galileu} altura={540} x={1600} y={1010} poses={[{ t: 0, valor: "neutro" }]} expressoes={[{ t: 0, valor: "feliz" }]} olhar={-1} espelhar semente="conc" />
        </Desenho>
        <Rotulo x={760} y={130} em={t4 + 0.1} texto="A lenda é mais simples." cor="papel" tamanho={46} />
        <Rotulo x={760} y={215} em={t(5)} texto="Os documentos são mais interessantes." cor="destaque" tamanho={46} som="brilho" />
      </Camada>
    </Palco169>
  );
};

export const cenasC8 = { Prisao, MariaCeleste, DuasCiencias, Morte, Placar, Evidencias, Juizes, Recuo, JoaoPaulo, Perdao, Sapienza, Conclusao };

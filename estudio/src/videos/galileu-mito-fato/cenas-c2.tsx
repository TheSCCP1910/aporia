// Capítulos 2 ("Roma aplaude") e 3 ("A carta").
// Fontes: Belarmino aos matemáticos do Colégio Romano, 19/4/1611, e resposta de 24/4/1611 (Opere XI);
// Heilbron, The Sun in the Church (1999); Firpo, Il processo di Giordano Bruno (1993), para a lista de
// acusações; Castelli a Galileu, 14/12/1613, e Carta a Castelli, 21/12/1613 (Opere V e XI);
// Lorini a Sfondrati, 7/2/1615 (Opere XIX); Camerota, Giudice e Ricciardo, Notes and Records 73 (2019);
// Carta à grã-duquesa Cristina (1615, impressa em 1636), Opere V.
import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { Som, useTremor } from "../../marca/efeitos";
import { elenco, Personagem } from "../../marca/Personagem";
import { cores, fontes } from "../../marca/tema";
import type { PropsCena } from "../../tipos";
import { Gabinete, Igreja, Palacio, Roma } from "./cenarios";
import { Cartao, IconeLuneta, LUGARES, MapaItalia, Sistema } from "./desenhos";
import { Alegacao, Circulo, Desenho, Item, Letreiro, Lupa, Mesa, Palco169, Papel, Rotulo, tinta, useProgresso, useTempo, Veredito, Veu } from "./kit";
import { Balao, Calendario1582, Camada, Envelope, Escada, Estatua, Faixa, LivroIndex, MesaCafe, Meridiana, Pulpito, SeloCera, SolPare, Surge, useAno } from "./pecas";

// ---------- 1611: Roma aplaude ----------
const Roma1611: React.FC<PropsCena> = ({ cena }) => {
  const t = useTempo(cena);
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t1 = t(1);
  const t2 = t(2, "escrito") + 0.2;
  const t3 = t(3);
  const perguntas = [
    { txt: "Há estrelas invisíveis a olho nu?", ok: true },
    { txt: "Saturno é triplo?", ok: true },
    { txt: "Vênus tem fases?", ok: true },
    { txt: "A Lua é montanhosa?", ok: false },
    { txt: "Júpiter tem quatro luas?", ok: true },
  ];
  return (
    <Palco169>
      <Roma ceu="tarde">
        <Personagem
          visual={elenco.galileuJovem}
          altura={560}
          x={300}
          y={1000}
          poses={[
            { t: 0, valor: "acenando" },
            { t: t1, valor: "explicando" },
            { t: t3, valor: "bracosAbertos" },
          ]}
          expressoes={[
            { t: 0, valor: "feliz" },
            { t: t1, valor: "neutro" },
            { t: t2, valor: "convencido" },
            { t: t3, valor: "feliz" },
          ]}
          olhar={1}
          semente="r11"
        />
        <Surge em={t1} ate={t3}>
          <Personagem visual={elenco.belarmino} altura={600} x={1640} y={1000} poses={[{ t: 0, valor: "pensando" }]} expressoes={[{ t: 0, valor: "cetico" }]} olhar={-1} espelhar semente="bel11" />
        </Surge>
        {[820, 1060, 1300].map((x, i) => (
          <Surge key={x} em={t3 + i * 0.12}>
            <Personagem visual={elenco.jesuita} altura={520} x={x} y={1000} poses={[{ t: 0, valor: i === 1 ? "bracosAbertos" : "acenando" }]} expressoes={[{ t: 0, valor: "feliz" }]} olhar={-1} semente={`js${i}`} />
          </Surge>
        ))}
      </Roma>
      <Letreiro x={960} y={190} em={t(0, "Roma")} ate={t1 - 0.1} texto="Roma, 1611" tamanho={110} />
      <Rotulo x={960} y={320} em={t(0, "celebridade")} ate={t1 - 0.1} texto="recebido como celebridade" cor="destaque" tamanho={46} som="festa" />
      <Item x={1450} y={600} em={t(0, "Roma") - 0.2} ate={t1 - 0.1} giro={3} som="swipe">
        <div style={{ background: "#efe2c2", padding: 12, boxShadow: "10px 12px 0 rgba(0,0,0,0.35)" }}>
          <MapaItalia
            largura={420}
            recorte={[150, 80, 640, 720]}
            alfinetes={[
              { onde: LUGARES.florenca, nome: "Florença", em: t(0, "Roma") },
              { onde: LUGARES.roma, nome: "Roma", em: t(0, "Roma") + 0.5 },
            ]}
            rotas={[{ de: LUGARES.florenca, para: LUGARES.roma, em: t(0, "Roma"), dur: 0.5 }]}
          />
        </div>
      </Item>
      <Item x={880} y={540} em={t(1, "perguntou")} ate={t3 - 0.1} giro={-2} som="swipe" queda>
        <Papel largura={800} fonte="impresso" rubrica="Card. Belarmino aos matemáticos do Colégio Romano · 19/4/1611" titulo="Perguntas" tamanho={34}>
          {perguntas.map((q, i) => {
            const em = t2 + i * 0.16;
            const visivel = frame >= em * fps;
            return (
              <div key={q.txt} style={{ display: "flex", alignItems: "center", gap: 20, margin: "10px 0", fontFamily: fontes.texto, fontSize: 34, fontWeight: 600, color: tinta.tinta }}>
                <span style={{ width: 48, textAlign: "center", fontWeight: 900, fontSize: 44, color: q.ok ? "#2f8a3e" : "#d9822b", opacity: visivel ? 1 : 0 }}>{q.ok ? "✓" : "?"}</span>
                <span>
                  {i + 1}. {q.txt}
                </span>
              </div>
            );
          })}
        </Papel>
      </Item>
      {perguntas.map((q, i) => (
        <Som key={q.txt} nome={q.ok ? "acerto" : "clique"} em={t2 + i * 0.16} volume={0.22} />
      ))}
      <Rotulo x={1640} y={370} em={t1 + 0.3} ate={t(2) - 0.1} texto="Roberto Belarmino, SJ" cor="escuro" tamanho={36} />
      <Rotulo x={1000} y={130} em={t(1, "jesuítas")} ate={t3 - 0.1} texto="Clávio · Grienberger · Maelcote" cor="papel" tamanho={36} som={null} />
      <Rotulo x={1060} y={420} em={t(3, "sessão solene")} texto="Sessão solene no Colégio Romano" cor="destaque" tamanho={50} som="festa" />
    </Palco169>
  );
};

// ---------- a lenda da Igreja inimiga da ciência ----------
const Inimiga: React.FC<PropsCena> = ({ cena }) => {
  const t = useTempo(cena);
  const t1 = t(1);
  const t4 = t(4);
  const t5 = t(5);
  const sol = useProgresso(t(3, "furo"), t(3, "furo") + 3);
  const cal = useProgresso(t(2, "reforma"), t(2, "reforma") + 0.4);
  const veu = useProgresso(t4 - 0.2, t4 + 0.4);
  const tremor = useTremor(t5 + 0.6, 16);
  return (
    <Palco169 fundo={<Mesa />}>
      <Camada ate={t1}>
        <Alegacao texto="A Igreja era inimiga da ciência" tipo="LENDA" em={0.1} emCarimbo={t(0, "inimiga")} x={960} y={480} largura={1100} tamanho={60} />
      </Camada>
      <Camada ate={t4 + 0.1}>
      <Item x={420} y={520} em={t1} giro={-3} som="swipe">
        <Cartao largura={420} altura={460} titulo="Colégio Romano">
          <svg width={400} height={380} viewBox="0 0 400 380">
            <Personagem visual={elenco.jesuita} altura={640} x={170} y={700} poses={[{ t: 0, valor: "apontando" }]} expressoes={[{ t: 0, valor: "feliz" }]} olhar={1} semente="inim" />
          </svg>
          <div style={{ position: "absolute", right: 24, bottom: 20 }}>
            <IconeLuneta t={120} />
          </div>
        </Cartao>
      </Item>
      <Rotulo x={420} y={800} em={t(1, "padres") } texto="astrônomos de batina" cor="destaque" tamanho={38} />
      <Item x={960} y={480} em={t(2)} giro={2} som="swipe">
        <Calendario1582 largura={440} p={cal} />
      </Item>
      <Rotulo x={960} y={720} em={t(2, "1582")} texto="calendário gregoriano" cor="destaque" tamanho={38} giro={2} />
      <Item x={1500} y={500} em={t(3)} giro={-2} som="swipe">
        <Meridiana tamanho={440} p={sol} />
      </Item>
      <Rotulo x={1500} y={740} em={t(3, "medir o Sol")} texto="meridiana · San Petronio, Bolonha, 1655" cor="escuro" tamanho={30} giro={-2} />
      </Camada>
      <div style={{ position: "absolute", inset: 0, background: `rgba(5,7,15,${0.45 * veu})` }} />
      <div style={{ position: "absolute", inset: 0, transform: tremor }}>
        <Item x={720} y={520} em={t(4, "Índice")} giro={-4} som="impacto" volume={0.4}>
          <LivroIndex largura={330} />
        </Item>
        <Item x={1230} y={500} em={t(4, "Inquisição")} giro={6} som="carimbo" volume={0.4}>
          <SeloCera tamanho={360} />
        </Item>
        <Rotulo x={1230} y={740} em={t(4, "Inquisição") + 0.2} texto="Inquisição Romana (1542)" cor="escuro" tamanho={36} />
        <Veredito tipo="FATO" em={t5 + 0.5} x={960} y={790} giro={-6} tamanho={96} />
      </div>
    </Palco169>
  );
};

// ---------- Giordano Bruno (tom sóbrio) ----------
const Bruno: React.FC<PropsCena> = ({ cena }) => {
  const t = useTempo(cena);
  const t1 = t(1);
  const t3 = t(3);
  const t5 = t(5);
  return (
    <Palco169>
      <Roma ceu="crepusculo">
        <Estatua x={1540} y={900} altura={640} />
        <Surge em={t5}>
          <Personagem visual={elenco.galileuJovem} altura={560} x={360} y={1000} poses={[{ t: 0, valor: "explicando" }]} expressoes={[{ t: 0, valor: "neutro" }]} olhar={1} semente="bru" />
        </Surge>
      </Roma>
      <Veu opacidade={0.38} />
      <Letreiro x={720} y={200} em={0.1} ate={t1 - 0.1} texto="17 de fevereiro de 1600" tamanho={88} som="tambor" />
      <Rotulo x={720} y={320} em={t(0, "Giordano")} ate={t1 - 0.1} texto="Giordano Bruno · Campo de' Fiori, Roma" cor="escuro" tamanho={40} som={null} />
      <Rotulo x={1540} y={170} em={t(0, "Giordano") + 0.3} ate={t3} texto="estátua de 1889" cor="papel" tamanho={30} som={null} />
      <Camada ate={t3}>
        <Alegacao texto="Galileu foi queimado" tipo="LENDA" em={t1} emCarimbo={t(2)} x={720} y={520} largura={900} tamanho={60} />
      </Camada>
      <Item x={720} y={520} em={t3} ate={t5 - 0.1} giro={-2} som="swipe">
        <Papel
          largura={860}
          fonte="impresso"
          rubrica="Acusações conhecidas (reconstrução de L. Firpo)"
          tamanho={38}
          linhas={[
            { texto: "contra a Trindade", destaque: t(4, "Trindade") },
            { texto: "divindade de Cristo e encarnação", destaque: t(4, "divindade") },
            { texto: "Eucaristia (transubstanciação)", destaque: t(4, "Eucaristia") },
            { texto: "virgindade de Maria", destaque: t(4, "Eucaristia") + 0.4 },
            { texto: "mundos infinitos e eternos" },
          ]}
        />
      </Item>
      <Camada ate={t5}>
        <Circulo x={600} y={652} rx={240} ry={40} em={t(3, "astronomia")} />
      </Camada>
      <Rotulo x={1220} y={760} em={t(3, "astronomia") + 0.3} ate={t5 - 0.1} texto="a parte cosmológica" cor="caneta" tamanho={34} giro={-4} />
      <Rotulo x={960} y={330} em={t5 + 0.1} texto="Fevereiro de 1600: Galileu dava aula em Pádua" cor="papel" tamanho={42} />
    </Palco169>
  );
};

// ---------- o café da manhã de 1613 ----------
const Jantar: React.FC<PropsCena> = ({ cena }) => {
  const t = useTempo(cena);
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t2 = t(2);
  const t3 = t(3);
  const t4 = t(4);
  const t5 = t(5);
  const tCris = t(2, "Cristina");
  const tCast = t(2, "Castelli");
  return (
    <Palco169>
      <Palacio>
        <MesaCafe x={960} y={760} />
        <Surge em={tCris}>
          <Personagem visual={elenco.cristina} altura={580} x={360} y={1000} poses={[{ t: 0, valor: "neutro" }, { t: t3, valor: "explicando" }, { t: t4, valor: "apontando" }]} expressoes={[{ t: 0, valor: "neutro" }, { t: t3, valor: "cetico" }]} olhar={1} semente="cri" />
        </Surge>
        <Surge em={tCast}>
          <Personagem visual={elenco.castelli} altura={560} x={1560} y={1000} poses={[{ t: 0, valor: "neutro" }, { t: t5, valor: "surpreso" }]} expressoes={[{ t: 0, valor: "feliz" }, { t: t5, valor: "surpreso" }]} olhar={-1} semente="cas" />
        </Surge>
      </Palacio>
      <Rotulo x={960} y={560} em={t(0, "café da manhã")} ate={t2 - 0.1} texto="café da manhã (o café ainda não era moda)" cor="papel" tamanho={34} />
      <Letreiro x={960} y={190} em={t(1)} ate={t3 - 0.1} texto="Dezembro de 1613" tamanho={100} />
      <Rotulo x={960} y={310} em={t(1, "Medici")} ate={t3 - 0.1} texto="corte dos Medici, Pisa" cor="escuro" tamanho={40} />
      <Rotulo x={420} y={400} em={tCris + 0.2} ate={t3 - 0.1} texto={"Cristina de Lorena\ngrã-duquesa-mãe"} cor="escuro" tamanho={32} />
      <Rotulo x={1520} y={400} em={tCast + 0.2} ate={t3 - 0.1} texto={"Benedetto Castelli\nmonge, aluno de Galileu"} cor="escuro" tamanho={32} />
      <Balao x={560} y={330} em={t3} ate={t4 - 0.05} largura={420} cauda="esq">
        E a Bíblia?
      </Balao>
      <Item x={860} y={380} em={t4} giro={-2} som="swipe">
        <div style={{ display: "flex", alignItems: "center", gap: 30, background: "#fff", borderRadius: 40, padding: "26px 40px", boxShadow: "8px 10px 0 rgba(0,0,0,0.3)" }}>
          <div style={{ width: 300, background: "#f3ead6", border: "4px solid #7a5a3a", padding: "18px 22px", fontFamily: fontes.titulo, color: tinta.tinta }}>
            <div style={{ fontSize: 26, fontWeight: 700, letterSpacing: 2, color: "#8a1a22" }}>JOSUÉ 10</div>
            <div style={{ fontSize: 30, fontStyle: "italic", lineHeight: 1.2, marginTop: 8 }}>“Sol, detém-te…”</div>
          </div>
          <SolPare tamanho={230} giro={frame < t4 * fps + 12 ? (frame / fps) * 120 : 0} />
        </div>
      </Item>
      <Som nome="relogio" em={t4 + 0.4} volume={0.3} />
      <Rotulo x={860} y={640} em={t(5, "parou o quê")} texto="parou o quê?" cor="caneta" tamanho={60} giro={-4} som="fiasco" />
    </Palco169>
  );
};

// ---------- a Carta a Castelli ----------
const CastelliCena: React.FC<PropsCena> = ({ cena }) => {
  const t = useTempo(cena);
  const t1 = t(1);
  const t3 = t(3);
  return (
    <Palco169>
      <Gabinete>
        <Personagem
          visual={elenco.galileuJovem}
          altura={560}
          x={1560}
          y={1000}
          poses={[{ t: 0, valor: "pensando" }, { t: t1, valor: "explicando" }]}
          expressoes={[{ t: 0, valor: "surpreso" }, { t: t1, valor: "convencido" }]}
          olhar={-1}
          espelhar
          semente="cast"
        />
      </Gabinete>
      <Item x={720} y={470} em={0.1} ate={t1 - 0.1} giro={-5} som="swipe" queda>
        <Envelope largura={560} de="de Benedetto Castelli, Pisa" para="Ao Sr. Galileu Galilei, Florença" />
      </Item>
      <Item x={760} y={560} em={t1} giro={-2} som="swipe" queda>
        <Papel
          largura={920}
          fonte="manuscrito"
          rubrica="Galileu a Castelli · Florença, 21 de dezembro de 1613 · tradução nossa"
          titulo="Carta a Castelli"
          tamanho={38}
          linhas={[
            { texto: "…a Sagrada Escritura não pode", destaque: t(2, "não erra") },
            { texto: "mentir nem errar…", destaque: t(2, "não erra") + 0.3 },
            { texto: "…pode, porém, errar algum dos seus", destaque: t(2, "pode errar"), corDestaque: "#ffb3a8" },
            { texto: "intérpretes e expositores…", destaque: t(2, "pode errar") + 0.3, corDestaque: "#ffb3a8" },
          ]}
        />
      </Item>
      <Rotulo x={520} y={200} em={t(3, "salvação")} texto="ensina: a salvação ✓" cor="destaque" tamanho={44} som="acerto" />
      <Rotulo x={1080} y={200} em={t(3, "astronomia")} texto="não ensina: astronomia" cor="caneta" tamanho={44} giro={2} />
      <Rotulo x={760} y={860} em={t3 - 0.6} ate={t3 + 0.1} texto="Bíblia: língua do povo" cor="escuro" tamanho={34} som={null} />
    </Palco169>
  );
};

// ---------- o sermão de Caccini ----------
const Caccini: React.FC<PropsCena> = ({ cena }) => {
  const t = useTempo(cena);
  const t1 = t(1);
  const t2 = t(2);
  const tGal = t(3, "Galilaei");
  const marca = useProgresso(tGal, tGal + 0.4);
  const t4 = t(4);
  return (
    <Palco169>
      <Igreja>
        <clipPath id="cac-chao">
          <rect x={0} y={0} width={1920} height={815} />
        </clipPath>
        <Surge em={t(1, "Caccini")}>
          <g clipPath="url(#cac-chao)">
          <Personagem
            visual={elenco.dominicano}
            altura={560}
            x={1335}
            y={1000}
            poses={[{ t: 0, valor: "apontando" }, { t: t2, valor: "bracosAbertos" }, { t: t4, valor: "apontando" }]}
            expressoes={[{ t: 0, valor: "convencido" }]}
            fala={[{ inicio: t1, fim: t4 + 1 }]}
            olhar={-1}
            espelhar
            semente="cac"
          />
          </g>
        </Surge>
        <Pulpito />
        <Surge em={t4 - 0.2}>
          <Personagem visual={elenco.galileuJovem} altura={540} x={300} y={1000} poses={[{ t: 0, valor: "pensando" }]} expressoes={[{ t: 0, valor: "cetico" }]} olhar={1} semente="cacg" />
        </Surge>
      </Igreja>
      {[0, 1, 2, 3, 4].map((i) => (
        <Item key={i} x={560 + i * 180} y={520 + (i % 2) * 60} em={0.1 + i * 0.22} ate={t1 - 0.1} giro={-8 + i * 4} som="swipe" volume={0.18}>
          <Papel largura={300} fonte="manuscrito" tamanho={22} fitas={false} rubrica={`cópia ${i + 1}`} linhas={[{ texto: "Carta a Castelli…" }, { texto: "…a Escritura…" }]} />
        </Item>
      ))}
      <Rotulo x={960} y={250} em={0.4} ate={t1 - 0.1} texto="cópias feitas à mão" cor="destaque" tamanho={46} />
      <Rotulo x={1335} y={370} em={t(1, "Caccini") + 0.2} ate={t(3) - 0.1} texto="Tommaso Caccini, OP" cor="escuro" tamanho={36} />
      <Rotulo x={640} y={520} em={t(1, "Florença")} ate={t2 - 0.1} texto={"Santa Maria Novella, Florença\n4º domingo do Advento, 1614"} cor="papel" tamanho={36} />
      <Item x={620} y={270} em={t(2, "Homens")} giro={-1} som="batida">
        <Faixa largura={1060} sub="“Homens da Galileia, por que estais olhando para o céu?” (Atos 1,11)">
          VIRI{" "}
          <span style={{ background: `linear-gradient(90deg, ${cores.destaque} ${marca * 100}%, transparent ${marca * 100}%)`, padding: "0 6px" }}>GALILAEI</span>, QVID STATIS ASPICIENTES IN CAELVM?
        </Faixa>
      </Item>
      <Som nome="marca-texto" em={tGal} volume={0.4} />
      <Rotulo x={720} y={560} em={t4 + 0.1} texto="trocadilho grátis" cor="destaque" tamanho={52} giro={-5} som="fiasco" />
    </Palco169>
  );
};

// ---------- a denúncia de Lorini ----------
const Lorini: React.FC<PropsCena> = ({ cena }) => {
  const t = useTempo(cena);
  const t1 = t(1);
  const t2 = t(2);
  return (
    <Palco169 fundo={<Mesa />}>
      <Desenho>
        <Surge em={t1}>
          <Personagem visual={elenco.galileuJovem} altura={560} x={1660} y={1010} poses={[{ t: 0, valor: "apontando" }, { t: t2, valor: "explicando" }]} expressoes={[{ t: 0, valor: "cetico" }, { t: t2, valor: "convencido" }]} olhar={-1} espelhar semente="lor" />
        </Surge>
      </Desenho>
      <Item x={560} y={540} em={0.1} giro={-3} som="swipe" queda>
        <Papel
          largura={700}
          fonte="manuscrito"
          rubrica="Cópia da Carta a Castelli que chegou a Roma"
          tamanho={34}
          linhas={[
            { texto: "…na Escritura há proposições…", destaque: t(0, "investigação"), corDestaque: "rgba(232,52,58,0.35)" },
            { texto: "…falsas quanto ao sentido nu", destaque: t(0, "investigação") + 0.3, corDestaque: "rgba(232,52,58,0.35)" },
            { texto: "das palavras…", destaque: t(0, "investigação") + 0.6, corDestaque: "rgba(232,52,58,0.35)" },
          ]}
        />
      </Item>
      <Item x={1280} y={480} em={t(0, "Roma")} ate={t1 - 0.1} giro={4} som="swipe">
        <Envelope largura={520} de="de fr. Niccolò Lorini, OP · 7/2/1615" para="Ao Ilmo. card. Sfondrati, Roma" />
      </Item>
      <Rotulo x={1280} y={760} em={t(0, "investigação")} ate={t1 - 0.1} texto="pedido: investigar" cor="caneta" tamanho={44} />
      <Rotulo x={560} y={230} em={t(1, "piorada")} texto="piorada pelos inimigos?" cor="caneta" tamanho={44} giro={-3} />
      <Item x={1180} y={560} em={t(2, "versão")} giro={3} som="swipe" queda>
        <Papel largura={560} fonte="manuscrito" rubrica="enviada por Galileu a Roma, fev. 1615" titulo="A verdadeira" tamanho={30} linhas={[{ texto: "…a Escritura…" }, { texto: "…segundo ele, esta…" }]} />
      </Item>
      <Rotulo x={1180} y={330} em={t(2, "segundo ele")} texto="(segundo ele)" cor="papel" tamanho={36} />
      <Letreiro x={880} y={560} em={t(2, "verdadeira") + 0.2} texto="?" tamanho={220} cor={cores.destaque} som="tambor" />
    </Palco169>
  );
};

// ---------- 2018: a carta original aparece ----------
const Carta2018: React.FC<PropsCena> = ({ cena }) => {
  const t = useTempo(cena);
  const t1 = t(1);
  const t2 = t(2);
  const t3 = t(3);
  const t4 = t(4);
  const ano = useAno(1615, 2018, 0.3, 1.6);
  return (
    <Palco169 fundo={<Mesa />}>
      <Camada ate={t1}>
        <Letreiro x={960} y={420} em={0.1} texto={String(ano)} tamanho={220} som="relogio" />
        <Rotulo x={960} y={620} em={t(0, "ninguém")} texto="400 anos de dúvida" cor="destaque" tamanho={50} />
      </Camada>
      <Item x={720} y={540} em={t1} ate={t3 - 0.1} giro={-2} som="swipe">
        <Papel
          largura={760}
          fonte="impresso"
          cor="#f4efe4"
          fitas={false}
          rubrica="Royal Society, Londres · catálogo"
          titulo="EL/G1/1"
          tamanho={40}
          linhas={[{ texto: "Galilei, Galileo: carta autógrafa" }, { texto: "21 Oct 1613", risco: t(1, "data errada"), troca: { em: t(1, "data errada") + 0.4, texto: "21 Dec 1613" } }]}
        />
      </Item>
      <Lupa de={[300, 700]} ate={[820, 600]} em={t(1, "achou")} duracao={1.6} />
      <Rotulo x={720} y={200} em={t(1, "Ricciardo")} ate={t3 - 0.1} texto="Salvatore Ricciardo · agosto de 2018" cor="escuro" tamanho={40} />
      <Rotulo x={1440} y={360} em={t(1, "Londres")} ate={t2 - 0.1} texto="Royal Society, Londres" cor="papel" tamanho={38} />
      <Desenho>
        <Surge em={t2}>
          <Personagem visual={elenco.galileuJovem} altura={540} x={1660} y={1010} poses={[{ t: 0, valor: "pensando" }, { t: t4, valor: "explicando" }]} expressoes={[{ t: 0, valor: "surpreso" }, { t: t3, valor: "cetico" }]} olhar={-1} espelhar semente="c18" />
        </Surge>
      </Desenho>
      <Rotulo x={1600} y={420} em={t2 + 0.2} ate={t4 - 0.1} texto="constrangedor" cor="caneta" tamanho={44} giro={4} />
      <Camada ate={t4}>
        <Rotulo x={760} y={420} em={t3} texto="versão dura = a do próprio Galileu" cor="destaque" tamanho={52} />
        <Veredito tipo="FATO" em={t(3, "Galileu") + 0.2} x={760} y={600} tamanho={110} giro={-8} />
      </Camada>
      <Item x={700} y={560} em={t4} giro={-2} som="swipe" queda>
        <Papel
          largura={900}
          fonte="manuscrito"
          rubrica="Original, com as rasuras do próprio Galileu · tradução nossa"
          tamanho={42}
          linhas={[
            { texto: "…há na Escritura muitas proposições" },
            { texto: "falsas", risco: t(4, "riscou"), troca: { em: t(5, "passou"), texto: "que parecem diferentes da verdade" } },
            { texto: "quanto ao sentido nu das palavras…" },
          ]}
        />
      </Item>
      <Som nome="caneta" em={t(4, "riscou")} volume={0.4} />
    </Palco169>
  );
};

// ---------- a Carta à grã-duquesa Cristina ----------
const Cristina: React.FC<PropsCena> = ({ cena }) => {
  const t = useTempo(cena);
  const tIr = t(2, "como se vai");
  const tVai = t(2, "não como vai");
  return (
    <Palco169 fundo={<Mesa />}>
      <Item x={640} y={290} em={0.1} giro={-2} som="swipe" queda>
        <Papel
          largura={980}
          fonte="manuscrito"
          rubrica="Galileu à grã-duquesa Cristina de Lorena · 1615 · Opere V"
          titulo="Carta à grã-duquesa"
          tamanho={40}
          linhas={[
            { texto: "…l'intenzione dello Spirito Santo essere" },
            { texto: "d'insegnarci come si vadia al cielo,", destaque: tIr },
            { texto: "e non come vadia il cielo.", destaque: tVai, corDestaque: "#c9b6ff" },
          ]}
        />
      </Item>
      <Rotulo x={1480} y={560} em={t(1, "Baronio")} texto={"frase atribuída ao\ncard. Cesare Baronio"} cor="escuro" tamanho={38} giro={3} />
      <Item x={420} y={660} em={tIr} giro={-3} som="subida">
        <Escada tamanho={260} />
      </Item>
      <Rotulo x={420} y={835} em={tIr + 0.2} texto="como se vai ao céu ✓" cor="destaque" tamanho={40} som="acerto" />
      <Item x={1000} y={660} em={tVai} giro={2} som="swipe">
        <Cartao largura={300} altura={250}>
          <Sistema tipo="copernico" ang={1} tamanho={220} />
        </Cartao>
      </Item>
      <Rotulo x={1000} y={835} em={tVai + 0.2} texto="como vai o céu: é com a astronomia" cor="caneta" tamanho={36} giro={-2} />
    </Palco169>
  );
};

export const cenasC2 = { Roma1611, Inimiga, Bruno, Jantar, Castelli: CastelliCena, Caccini, Lorini, Carta2018, Cristina };

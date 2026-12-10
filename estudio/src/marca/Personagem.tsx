// Personagem humano em vetor plano, montado por parâmetros.
// Pisca sozinho, mexe a boca quando fala e muda de pose com transição suave.
// Os braços usam cinemática inversa: a pose diz só onde fica cada mão.
import React, { useId } from "react";
import { random, spring, useCurrentFrame, useVideoConfig } from "remotion";

export type Pose = "neutro" | "apontando" | "pensando" | "bracosAbertos" | "explicando" | "surpreso" | "acenando";
export type Expressao = "neutro" | "feliz" | "surpreso" | "cetico" | "convencido";

export type Visual = {
  pele: string;
  cabelo: string;
  estiloCabelo: "careca" | "curto" | "cacheado" | "longo" | "calvo-lados" | "franja";
  barba: "nenhuma" | "curta" | "longa";
  roupa: string; // cor principal (túnica, quíton, camisa)
  manto?: string; // faixa diagonal (himátio) ou casaco
  sandalia?: string; // sandália ou sapato
  // Opcionais para épocas depois da Antiguidade (sem eles, o desenho é o mesmo de antes):
  traje?: "quiton" | "batina" | "vestido"; // batina/vestido: veste longa até os pés
  gola?: string; // gola caída (séc. XVII) ou romeira clara
  capa?: string; // murça: capa curta sobre os ombros (cardeal, papa, frade)
  chapeu?: { tipo: "solideu" | "barrete" | "veu"; cor: string };
};

type Marco<T> = { t: number; valor: T }; // t em segundos, relativo à Sequence

export type PropsPersonagem = {
  visual: Visual;
  altura: number; // em px, da cabeça aos pés
  x: number; // centro dos pés
  y: number; // linha do chão
  poses?: Marco<Pose>[];
  expressoes?: Marco<Expressao>[];
  fala?: { inicio: number; fim: number }[]; // intervalos em que a boca se mexe
  olhar?: number; // -1 (esquerda) a 1 (direita)
  espelhar?: boolean;
  semente?: string;
};

// Coordenadas internas: 400 × 1000, pés em y = 960.
const OMBRO_E = { x: 142, y: 285 };
const OMBRO_D = { x: 258, y: 285 };
const BRACO = 150;
const ANTEBRACO = 138;

const maos: Record<Pose, { e: [number, number]; d: [number, number] }> = {
  neutro: { e: [118, 560], d: [282, 560] },
  apontando: { e: [118, 560], d: [470, 210] },
  pensando: { e: [235, 440], d: [222, 222] },
  bracosAbertos: { e: [-70, 360], d: [470, 360] },
  explicando: { e: [118, 560], d: [370, 400] },
  surpreso: { e: [70, 150], d: [330, 150] },
  acenando: { e: [118, 560], d: [400, 120] },
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// Valor atual de uma linha do tempo de marcos, com transição em mola.
const useLinhaDoTempo = <T,>(marcos: Marco<T>[] | undefined, padrao: T) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lista = marcos && marcos.length ? [...marcos].sort((a, b) => a.t - b.t) : [{ t: 0, valor: padrao }];
  const agora = frame / fps;
  let i = 0;
  while (i + 1 < lista.length && lista[i + 1].t <= agora) i++;
  const atual = lista[i].valor;
  const anterior = i > 0 ? lista[i - 1].valor : atual;
  const p = i > 0 ? spring({ frame: frame - lista[i].t * fps, fps, config: { damping: 18, stiffness: 120 } }) : 1;
  return { atual, anterior, p };
};

// Cinemática inversa de dois ossos. Escolhe o cotovelo do lado de fora do corpo.
const ik = (o: { x: number; y: number }, alvo: [number, number]) => {
  const [tx, ty] = alvo;
  const dx = tx - o.x;
  const dy = ty - o.y;
  const d = Math.min(Math.max(Math.hypot(dx, dy), Math.abs(BRACO - ANTEBRACO) + 1), BRACO + ANTEBRACO - 1);
  const base = Math.atan2(dy, dx);
  const a = Math.acos((BRACO * BRACO + d * d - ANTEBRACO * ANTEBRACO) / (2 * BRACO * d));
  const candidatos = [base + a, base - a].map((ang) => ({ x: o.x + BRACO * Math.cos(ang), y: o.y + BRACO * Math.sin(ang) }));
  const cotovelo = candidatos.sort((p, q) => Math.abs(q.x - 200) - Math.abs(p.x - 200) || q.y - p.y)[0];
  const ang2 = Math.atan2(ty - cotovelo.y, tx - cotovelo.x);
  const mao = { x: cotovelo.x + ANTEBRACO * Math.cos(ang2), y: cotovelo.y + ANTEBRACO * Math.sin(ang2) };
  return { cotovelo, mao };
};

const sombrear = (hex: string, f: number) => {
  const n = parseInt(hex.slice(1), 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.max(0, Math.min(255, Math.round(v * f))));
  return `rgb(${c.join(",")})`;
};

export const Personagem: React.FC<PropsPersonagem> = ({
  visual,
  altura,
  x,
  y,
  poses,
  expressoes,
  fala = [],
  olhar = 0,
  espelhar = false,
  semente = "p",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const idCabeca = `cabeca-${useId().replace(/:/g, "")}`;
  const t = frame / fps;
  const escala = altura / 920;

  // Pose (posição das mãos) com transição.
  const pose = useLinhaDoTempo(poses, "neutro" as Pose);
  const mE: [number, number] = [
    lerp(maos[pose.anterior].e[0], maos[pose.atual].e[0], pose.p),
    lerp(maos[pose.anterior].e[1], maos[pose.atual].e[1], pose.p),
  ];
  const mD: [number, number] = [
    lerp(maos[pose.anterior].d[0], maos[pose.atual].d[0], pose.p),
    lerp(maos[pose.anterior].d[1], maos[pose.atual].d[1], pose.p),
  ];
  // Aceno: a mão balança enquanto a pose for "acenando".
  if (pose.atual === "acenando") mD[0] += Math.sin(t * 9) * 28 * pose.p;
  const bE = ik(OMBRO_E, mE);
  const bD = ik(OMBRO_D, mD);

  const expr = useLinhaDoTempo(expressoes, "neutro" as Expressao).atual;

  // Respiração e piscada (determinísticas).
  const respira = Math.sin(t * 2.2 + random(semente) * 6) * 3;
  const periodo = 2.6 + random(`${semente}-b`) * 2;
  const fase = (t + random(`${semente}-c`) * periodo) % periodo;
  const piscando = fase < 0.12 || expr === "convencido";

  // Boca: abre e fecha enquanto fala.
  const falando = fala.some((f) => t >= f.inicio && t <= f.fim);
  const abertura = falando ? 3 + Math.abs(Math.sin(t * 17) * 9 + Math.sin(t * 7.3) * 4) : 0;

  const longa = visual.traje === "batina" || visual.traje === "vestido";
  const pele = visual.pele;
  const peleSombra = sombrear(pele, 0.85);
  const roupa = visual.roupa;
  const roupaSombra = sombrear(roupa, 0.82);
  const ox = olhar * 5;

  const braco = (b: ReturnType<typeof ik>, ombro: { x: number; y: number }) => (
    <g>
      <line x1={ombro.x} y1={ombro.y} x2={b.cotovelo.x} y2={b.cotovelo.y} stroke={roupa} strokeWidth={46} strokeLinecap="round" />
      <line x1={b.cotovelo.x} y1={b.cotovelo.y} x2={b.mao.x} y2={b.mao.y} stroke={pele} strokeWidth={32} strokeLinecap="round" />
      <circle cx={b.mao.x} cy={b.mao.y} r={23} fill={pele} />
    </g>
  );

  return (
    <g transform={`translate(${x}, ${y}) scale(${espelhar ? -escala : escala}, ${escala}) translate(-200, -960)`}>
      {/* sombra no chão */}
      <ellipse cx={200} cy={962} rx={120} ry={16} fill="rgba(0,0,0,0.28)" />
      {/* pernas e sandálias (com veste longa, só os pés aparecem) */}
      {longa ? null : (
        <>
          <rect x={160} y={640} width={32} height={300} rx={14} fill={peleSombra} />
          <rect x={208} y={640} width={32} height={300} rx={14} fill={pele} />
        </>
      )}
      <path d="M150 930 h52 q6 22 -6 24 h-50 q-6 -10 4 -24z" fill={visual.sandalia ?? "#6b4a2b"} />
      <path d="M198 930 h52 q10 14 4 24 h-50 q-12 -2 -6 -24z" fill={visual.sandalia ?? "#6b4a2b"} />
      <g transform={`translate(0, ${respira})`}>
        {longa ? (
          <>
            {/* veste longa (batina, hábito, vestido): dos ombros aos pés, um pouco aberta embaixo */}
            <path
              d={visual.traje === "vestido" ? "M128 270 Q200 248 272 270 L330 936 Q200 956 70 936 Z" : "M128 270 Q200 248 272 270 L306 934 Q200 950 94 934 Z"}
              fill={roupa}
            />
            <path d={visual.traje === "vestido" ? "M232 262 Q272 270 272 270 L330 936 Q284 946 250 948 Q270 600 232 262Z" : "M232 262 Q272 270 272 270 L306 934 Q270 944 246 946 Q262 600 232 262Z"} fill={roupaSombra} opacity={0.55} />
            <path d="M200 300 L198 940" stroke={roupaSombra} strokeWidth={5} opacity={0.6} />
            <path d="M160 330 L130 930 M240 330 L272 930" stroke={roupaSombra} strokeWidth={4} opacity={0.45} />
          </>
        ) : (
          <>
            {/* corpo: quíton até o joelho */}
            <path d={`M128 270 Q200 248 272 270 L300 680 Q200 705 100 680 Z`} fill={roupa} />
            {/* sombra lateral do tecido: dá volume sem contorno */}
            <path d="M232 262 Q272 270 272 270 L300 680 Q262 692 236 696 Q254 480 232 262Z" fill={roupaSombra} opacity={0.55} />
            <path d="M200 300 L196 690" stroke={roupaSombra} strokeWidth={5} opacity={0.6} />
            <path d="M160 330 L140 680 M240 330 L262 680" stroke={roupaSombra} strokeWidth={4} opacity={0.5} />
          </>
        )}
        {visual.manto ? (
          <path d="M120 285 Q170 270 285 520 L300 680 Q260 690 240 640 Q170 420 112 330 Z" fill={visual.manto} />
        ) : null}
        <rect x={130} y={455} width={140} height={14} rx={6} fill={roupaSombra} />
        {/* murça: capa curta sobre os ombros */}
        {visual.capa ? (
          <g>
            <path d="M112 286 Q200 246 288 286 L304 420 Q200 452 96 420 Z" fill={visual.capa} />
            <path d="M236 262 Q288 286 288 286 L304 420 Q276 432 248 438 Q262 340 236 262Z" fill={sombrear(visual.capa, 0.8)} opacity={0.6} />
          </g>
        ) : null}
        {/* pescoço */}
        <rect x={182} y={205} width={36} height={62} rx={10} fill={peleSombra} />
        {/* gola caída */}
        {visual.gola ? (
          <g>
            <path d="M162 252 L238 252 L262 300 Q200 316 138 300 Z" fill={visual.gola} />
            <path d="M200 256 L200 310" stroke={sombrear(visual.gola, 0.85)} strokeWidth={4} />
          </g>
        ) : null}
        {/* cabeça */}
        <g transform={`translate(0, ${respira * 0.4})`}>
          {visual.chapeu?.tipo === "veu" ? (
            <path d="M124 160 Q114 44 200 40 Q286 44 276 160 L300 318 Q200 340 100 318 Z" fill={visual.chapeu.cor} />
          ) : null}
          <ellipse cx={138} cy={150} rx={12} ry={18} fill={peleSombra} />
          <ellipse cx={262} cy={150} rx={12} ry={18} fill={peleSombra} />
          <ellipse cx={200} cy={145} rx={62} ry={76} fill={pele} />
          <clipPath id={idCabeca}>
            <ellipse cx={200} cy={145} rx={62} ry={76} />
          </clipPath>
          {/* sombra lateral presa ao rosto (antes vazava para fora da cabeça) */}
          <ellipse cx={236} cy={150} rx={44} ry={64} fill={peleSombra} opacity={0.35} clipPath={`url(#${idCabeca})`} />
          <circle cx={166} cy={168} r={11} fill="#e0806a" opacity={0.25} />
          <circle cx={234} cy={168} r={11} fill="#e0806a" opacity={0.25} />
          {visual.chapeu?.tipo === "veu" ? null : <Cabelo estilo={visual.estiloCabelo} cor={visual.cabelo} />}
          <Barba estilo={visual.barba} cor={visual.cabelo} />
          {visual.chapeu ? <Chapeu tipo={visual.chapeu.tipo} cor={visual.chapeu.cor} /> : null}
          {/* sobrancelhas */}
          <g stroke={sombrear(visual.cabelo, 0.8)} strokeWidth={6} strokeLinecap="round" fill="none">
            <path d={expr === "cetico" ? "M164 112 L190 118" : expr === "surpreso" ? "M164 108 Q177 98 190 106" : "M164 118 Q177 112 190 118"} />
            <path d={expr === "cetico" ? "M210 112 Q223 102 236 110" : expr === "surpreso" ? "M210 106 Q223 98 236 108" : "M210 118 Q223 112 236 118"} />
          </g>
          {/* olhos */}
          {piscando ? (
            <g stroke="#2a1d14" strokeWidth={4} strokeLinecap="round">
              <path d={`M170 ${expr === "convencido" ? 140 : 138} q8 ${expr === "convencido" ? -4 : 4} 16 0`} fill="none" />
              <path d={`M214 ${expr === "convencido" ? 140 : 138} q8 ${expr === "convencido" ? -4 : 4} 16 0`} fill="none" />
            </g>
          ) : (
            <g>
              <ellipse cx={178} cy={138} rx={11} ry={expr === "surpreso" ? 12 : 9} fill="#fff" />
              <ellipse cx={222} cy={138} rx={11} ry={expr === "surpreso" ? 12 : 9} fill="#fff" />
              <circle cx={178 + ox} cy={139} r={5.5} fill="#2a1d14" />
              <circle cx={222 + ox} cy={139} r={5.5} fill="#2a1d14" />
            </g>
          )}
          {/* nariz */}
          <path d="M200 146 Q194 170 200 178 Q206 180 210 176" stroke={peleSombra} strokeWidth={5} fill="none" strokeLinecap="round" />
          {/* boca */}
          {abertura > 0 ? (
            <ellipse cx={200} cy={198} rx={14} ry={abertura / 2 + 2} fill="#5a2a22" />
          ) : expr === "feliz" || expr === "convencido" ? (
            <path d="M184 194 Q200 210 216 194" stroke="#5a2a22" strokeWidth={5} fill="none" strokeLinecap="round" />
          ) : expr === "surpreso" ? (
            <ellipse cx={200} cy={200} rx={9} ry={12} fill="#5a2a22" />
          ) : expr === "cetico" ? (
            <path d="M186 200 Q200 194 216 196" stroke="#5a2a22" strokeWidth={5} fill="none" strokeLinecap="round" />
          ) : (
            <path d="M186 198 L214 198" stroke="#5a2a22" strokeWidth={5} strokeLinecap="round" />
          )}
        </g>
        {/* braços por cima do corpo */}
        {braco(bE, OMBRO_E)}
        {braco(bD, OMBRO_D)}
      </g>
    </g>
  );
};

const Cabelo: React.FC<{ estilo: Visual["estiloCabelo"]; cor: string }> = ({ estilo, cor }) => {
  switch (estilo) {
    case "careca":
      return null;
    case "calvo-lados":
      return (
        <g fill={cor}>
          <path d="M136 170 Q126 96 166 84 Q150 110 158 170 Z" />
          <path d="M264 170 Q274 96 234 84 Q250 110 242 170 Z" />
        </g>
      );
    case "curto":
      return <path d="M138 140 Q132 62 200 62 Q268 62 262 140 Q252 96 200 94 Q148 96 138 140Z" fill={cor} />;
    case "franja":
      // Cabelo ondulado penteado para a frente, em mechas sobre a testa (retrato de Platão por Silânion).
      return (
        <g fill={cor}>
          <path d="M134 168 Q118 60 200 54 Q282 60 266 168 L256 160 Q258 120 248 104 Q242 122 228 108 Q218 124 206 108 Q194 124 182 108 Q170 122 160 104 Q144 118 144 160Z" />
          <path d="M210 62 Q252 66 266 120 L266 168 L256 160 Q258 112 240 90 Q228 72 210 62Z" fill="#000" opacity={0.15} />
        </g>
      );
    case "longo":
      return <path d="M134 230 Q118 60 200 60 Q282 60 266 230 L250 230 Q256 100 200 96 Q144 100 150 230Z" fill={cor} />;
    case "cacheado":
    default:
      return (
        <g fill={cor}>
          {[
            [146, 110, 22],
            [166, 82, 24],
            [196, 70, 26],
            [228, 78, 24],
            [252, 104, 22],
            [140, 140, 16],
            [260, 140, 16],
          ].map(([cx, cy, r], i) => (
            <circle key={i} cx={cx} cy={cy} r={r} />
          ))}
        </g>
      );
  }
};

// Chapéus: solidéu (calota no alto da cabeça), barrete (de cardeal ou de clérigo, quadrado com
// três cristas) e véu de freira (o fundo do véu é desenhado atrás da cabeça; aqui vêm a faixa da
// testa e o barbicacho branco).
const Chapeu: React.FC<{ tipo: "solideu" | "barrete" | "veu"; cor: string }> = ({ tipo, cor }) => {
  if (tipo === "solideu") {
    return <path d="M156 84 Q200 52 244 84 Q200 74 156 84Z" fill={cor} />;
  }
  if (tipo === "barrete") {
    return (
      <g fill={cor}>
        <path d="M140 98 Q136 66 150 54 L250 54 Q264 66 260 98 Q200 86 140 98Z" />
        <path d="M152 56 Q166 34 182 56Z M186 56 Q200 30 214 56Z M218 56 Q234 34 248 56Z" />
        <circle cx={200} cy={38} r={8} />
      </g>
    );
  }
  return (
    <g>
      <path d="M140 100 Q200 78 260 100 L260 118 Q200 98 140 118Z" fill="#f4f0e6" />
      <path d="M142 186 Q200 262 258 186 L270 262 Q200 292 130 262Z" fill="#f4f0e6" />
      <path d="M140 100 Q200 78 260 100" stroke={cor} strokeWidth={6} fill="none" />
    </g>
  );
};

const Barba: React.FC<{ estilo: Visual["barba"]; cor: string }> = ({ estilo, cor }) => {
  if (estilo === "nenhuma") return null;
  const longa = estilo === "longa";
  return (
    <g fill={cor}>
      <path
        d={
          longa
            ? "M140 150 Q140 210 170 238 Q200 290 230 238 Q260 210 260 150 Q250 190 228 186 Q200 176 172 186 Q150 190 140 150Z"
            : "M142 152 Q146 214 200 228 Q254 214 258 152 Q248 192 228 188 Q200 180 172 188 Q152 192 142 152Z"
        }
      />
      {/* bigode */}
      <path d="M178 186 Q200 176 222 186 Q210 192 200 188 Q190 192 178 186Z" />
    </g>
  );
};

// Elenco fixo do canal: mesma cara em todos os vídeos.
export const elenco = {
  aristarco: {
    pele: "#e0b48c",
    cabelo: "#d9d4cc",
    estiloCabelo: "calvo-lados",
    barba: "longa",
    roupa: "#efe6d2",
    manto: "#3d6e9e",
  },
  cleantes: {
    pele: "#d39a72",
    cabelo: "#3a2a20",
    estiloCabelo: "curto",
    barba: "longa",
    roupa: "#8a5a3c",
    manto: "#4f3426",
  },
  // Platão: rosto e roupa iguais aos do selo do canal (ferramentas/logo.mjs).
  platao: {
    pele: "#dba57d",
    cabelo: "#5b4b41",
    estiloCabelo: "franja",
    barba: "longa",
    roupa: "#efe6d2",
    manto: "#b8432f",
  },
  // Século XVII (documentário de Galileu). Retratos de referência: Santi di Tito (c. 1601),
  // Sustermans (1636), retratos de Belarmino e de Urbano VIII (Bernini, Pietro da Cortona).
  galileuJovem: {
    pele: "#e3b38f",
    cabelo: "#9a5a32",
    estiloCabelo: "calvo-lados",
    barba: "curta",
    roupa: "#262321",
    traje: "batina",
    gola: "#f1ece0",
    sandalia: "#1b1716",
  },
  galileu: {
    pele: "#e6b997",
    cabelo: "#ebe7df",
    estiloCabelo: "calvo-lados",
    barba: "longa",
    roupa: "#262321",
    traje: "batina",
    gola: "#f1ece0",
    sandalia: "#1b1716",
  },
  belarmino: {
    pele: "#d9a882",
    cabelo: "#9b9187",
    estiloCabelo: "calvo-lados",
    barba: "curta",
    roupa: "#b3202a",
    traje: "batina",
    capa: "#b3202a",
    chapeu: { tipo: "solideu", cor: "#b3202a" },
    sandalia: "#3a1214",
  },
  barberini: {
    pele: "#e0b08a",
    cabelo: "#4a3528",
    estiloCabelo: "curto",
    barba: "curta",
    roupa: "#b3202a",
    traje: "batina",
    capa: "#b3202a",
    chapeu: { tipo: "barrete", cor: "#b3202a" },
    sandalia: "#3a1214",
  },
  urbano: {
    pele: "#e0b08a",
    cabelo: "#4a3528",
    estiloCabelo: "curto",
    barba: "curta",
    roupa: "#f3efe6",
    traje: "batina",
    capa: "#b3202a",
    chapeu: { tipo: "solideu", cor: "#f7f4ee" },
    sandalia: "#7a1418",
  },
  cardeal: {
    pele: "#d39a72",
    cabelo: "#2f2520",
    estiloCabelo: "calvo-lados",
    barba: "curta",
    roupa: "#b3202a",
    traje: "batina",
    capa: "#b3202a",
    chapeu: { tipo: "barrete", cor: "#b3202a" },
    sandalia: "#3a1214",
  },
  cristina: {
    pele: "#ecc39f",
    cabelo: "#6b4a30",
    estiloCabelo: "longo",
    barba: "nenhuma",
    roupa: "#1d1b22",
    traje: "vestido",
    gola: "#f3efe6",
    sandalia: "#1d1b22",
  },
  castelli: {
    pele: "#dcae88",
    cabelo: "#3a2a20",
    estiloCabelo: "calvo-lados",
    barba: "nenhuma",
    roupa: "#1f1d22",
    traje: "batina",
    sandalia: "#141215",
  },
  dominicano: {
    pele: "#d8a47e",
    cabelo: "#2e231c",
    estiloCabelo: "calvo-lados",
    barba: "nenhuma",
    roupa: "#f1ece0",
    traje: "batina",
    capa: "#1b1a1e",
    sandalia: "#2a2018",
  },
  jesuita: {
    pele: "#d5a47f",
    cabelo: "#3b2c22",
    estiloCabelo: "curto",
    barba: "curta",
    roupa: "#1f1d22",
    traje: "batina",
    gola: "#ece6da",
    sandalia: "#141215",
  },
  mariaCeleste: {
    pele: "#ecc39f",
    cabelo: "#5a4030",
    estiloCabelo: "careca",
    barba: "nenhuma",
    roupa: "#6b4a33",
    traje: "vestido",
    chapeu: { tipo: "veu", cor: "#1b1a1e" },
    sandalia: "#3a2a1e",
  },
  milton: {
    pele: "#efc8a6",
    cabelo: "#6b4a2e",
    estiloCabelo: "longo",
    barba: "nenhuma",
    roupa: "#232126",
    gola: "#f3efe6",
    sandalia: "#141215",
  },
  joaoPaulo: {
    pele: "#e8bf9c",
    cabelo: "#d9d4cc",
    estiloCabelo: "curto",
    barba: "nenhuma",
    roupa: "#f6f3ec",
    traje: "batina",
    capa: "#f6f3ec",
    chapeu: { tipo: "solideu", cor: "#ffffff" },
    sandalia: "#7a1418",
  },
  // Giordano Bruno: frade dominicano (hábito branco, capa preta), barba curta escura, como na
  // estátua do Campo de' Fiori (Ettore Ferrari, 1889).
  bruno: {
    pele: "#d9a47c",
    cabelo: "#2a1e18",
    estiloCabelo: "calvo-lados",
    barba: "curta",
    roupa: "#f1ece0",
    traje: "batina",
    capa: "#1b1a1e",
    sandalia: "#2a2018",
  },
  // Sócrates: calvo, barba cheia grisalha e manto gasto (bustos romanos do tipo B, Museu Nacional de Nápoles).
  socrates: {
    pele: "#d8a27a",
    cabelo: "#d6d0c6",
    estiloCabelo: "calvo-lados",
    barba: "longa",
    roupa: "#cfc3aa",
    manto: "#7c6a50",
  },
  estudante: {
    pele: "#a86f4c",
    cabelo: "#2b1d16",
    estiloCabelo: "cacheado",
    barba: "nenhuma",
    roupa: "#e2733f",
  },
} satisfies Record<string, Visual>;

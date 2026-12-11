// Desenhos (SVG) reaproveitados nas cenas: astros, sistemas do mundo, ícones, balança, pasta, mapas.
// Diagramas astronômicos são esquemáticos (fora de escala), e a cena diz isso na tela.
import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { cores, fontes } from "../../marca/tema";
import { travar, tinta } from "./kit";
import { caminhoEuropa, caminhoItalia, caminhoVizinhos, EUROPA, ITALIA } from "./mapas-dados";

// ---------- astros ----------
export const LuaDesenho: React.FC<{ r: number; cx: number; cy: number; montanhas?: number }> = ({ r, cx, cy, montanhas = 1 }) => (
  <g>
    <circle cx={cx} cy={cy} r={r} fill="#e6e1d3" />
    {/* terminador: metade em sombra, com picos iluminados além da linha (o que Galileu desenhou) */}
    <path d={`M${cx} ${cy - r} A${r} ${r} 0 0 1 ${cx} ${cy + r} A${r * 0.25} ${r} 0 0 0 ${cx} ${cy - r}Z`} fill="#3b3a46" />
    {[0.15, 0.35, 0.55, 0.72].map((k, i) => (
      <circle key={i} cx={cx + r * 0.32} cy={cy - r + k * 2 * r} r={r * 0.035} fill="#e6e1d3" opacity={montanhas} />
    ))}
    {[
      [-0.45, -0.3, 0.12],
      [-0.2, 0.35, 0.16],
      [-0.6, 0.25, 0.08],
      [-0.1, -0.55, 0.1],
    ].map(([dx, dy, rr], i) => (
      <circle key={i} cx={cx + dx * r} cy={cy + dy * r} r={rr * r} fill="#c9c3b2" />
    ))}
  </g>
);

export const Jupiter: React.FC<{ cx: number; cy: number; r: number }> = ({ cx, cy, r }) => (
  <g>
    <circle cx={cx} cy={cy} r={r} fill="#d8b48a" />
    {[-0.5, -0.15, 0.25, 0.55].map((k, i) => (
      <rect key={i} x={cx - r} y={cy + k * r - r * 0.07} width={2 * r} height={r * 0.14} fill={i % 2 ? "#b98a5e" : "#c99d72"} />
    ))}
    <circle cx={cx} cy={cy} r={r} fill="none" stroke="#d8b48a" strokeWidth={2} />
  </g>
);

// Fase de Vênus: fração iluminada f (0 = nova, 1 = cheia), iluminada pela direita.
export const FaseVenus: React.FC<{ cx: number; cy: number; r: number; f: number }> = ({ cx, cy, r, f }) => {
  const k = Math.cos(f * Math.PI); // 1 (nova) → -1 (cheia)
  const rx = Math.abs(k) * r;
  const varre = k > 0 ? 1 : 0;
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill="#2b2a3e" />
      <path d={`M${cx} ${cy - r} A${r} ${r} 0 0 1 ${cx} ${cy + r} A${rx} ${r} 0 0 ${varre} ${cx} ${cy - r}Z`} fill="#f3e2b0" />
    </g>
  );
};

export const Sol: React.FC<{ cx: number; cy: number; r: number }> = ({ cx, cy, r }) => (
  <g>
    {new Array(12).fill(0).map((_, i) => {
      const a = (i * Math.PI) / 6;
      return <line key={i} x1={cx + Math.cos(a) * r * 1.2} y1={cy + Math.sin(a) * r * 1.2} x2={cx + Math.cos(a) * r * 1.55} y2={cy + Math.sin(a) * r * 1.55} stroke={cores.sol} strokeWidth={r * 0.14} strokeLinecap="round" />;
    })}
    <circle cx={cx} cy={cy} r={r} fill={cores.sol} />
  </g>
);

export const Terra: React.FC<{ cx: number; cy: number; r: number }> = ({ cx, cy, r }) => (
  <g>
    <circle cx={cx} cy={cy} r={r} fill={cores.terra} />
    <path d={`M${cx - r * 0.5} ${cy - r * 0.4} q${r * 0.4} -${r * 0.3} ${r * 0.7} 0 q-${r * 0.2} ${r * 0.4} -${r * 0.7} ${r * 0.3}z`} fill="#5fa35a" />
    <path d={`M${cx + r * 0.1} ${cy + r * 0.2} q${r * 0.4} 0 ${r * 0.5} ${r * 0.4} q-${r * 0.3} ${r * 0.2} -${r * 0.5} -${r * 0.4}z`} fill="#5fa35a" />
  </g>
);

// Sistema do mundo num cartão escuro: ptolomeu, copernico ou tycho. ang anima as órbitas.
export const Sistema: React.FC<{ tipo: "ptolomeu" | "copernico" | "tycho"; ang?: number; tamanho?: number }> = ({ tipo, ang = 0, tamanho = 520 }) => {
  const c = tamanho / 2;
  const orb = (r: number) => <circle cx={c} cy={c} r={r} fill="none" stroke="rgba(236,220,180,0.35)" strokeWidth={3} strokeDasharray="6 8" />;
  const pos = (r: number, a: number, ox = c, oy = c) => ({ x: ox + Math.cos(a) * r, y: oy + Math.sin(a) * r });
  if (tipo === "ptolomeu") {
    const sol = pos(c * 0.78, ang * 0.6);
    const ven = pos(c * 0.52, ang * 1.3 + 2);
    return (
      <svg width={tamanho} height={tamanho}>
        {orb(c * 0.52)}
        {orb(c * 0.78)}
        <Terra cx={c} cy={c} r={c * 0.13} />
        <Sol cx={sol.x} cy={sol.y} r={c * 0.08} />
        <circle cx={ven.x} cy={ven.y} r={c * 0.05} fill="#f3e2b0" />
      </svg>
    );
  }
  if (tipo === "copernico") {
    const ter = pos(c * 0.72, ang * 0.7 + 1);
    const ven = pos(c * 0.45, ang * 1.2);
    return (
      <svg width={tamanho} height={tamanho}>
        {orb(c * 0.45)}
        {orb(c * 0.72)}
        <Sol cx={c} cy={c} r={c * 0.12} />
        <circle cx={ven.x} cy={ven.y} r={c * 0.05} fill="#f3e2b0" />
        <Terra cx={ter.x} cy={ter.y} r={c * 0.07} />
      </svg>
    );
  }
  const sol = pos(c * 0.62, ang * 0.7);
  const ven = pos(c * 0.24, ang * 1.6, sol.x, sol.y);
  return (
    <svg width={tamanho} height={tamanho} style={{ overflow: "visible" }}>
      {orb(c * 0.62)}
      <circle cx={sol.x} cy={sol.y} r={c * 0.24} fill="none" stroke="rgba(255,210,63,0.5)" strokeWidth={3} strokeDasharray="6 8" />
      <Terra cx={c} cy={c} r={c * 0.1} />
      <Sol cx={sol.x} cy={sol.y} r={c * 0.08} />
      <circle cx={ven.x} cy={ven.y} r={c * 0.05} fill="#f3e2b0" />
    </svg>
  );
};

// Cartão escuro com rótulo, para diagramas sobre a mesa.
export const Cartao: React.FC<{ largura: number; altura: number; titulo?: string; children: React.ReactNode; cor?: string }> = ({ largura, altura, titulo, children, cor = "#141838" }) => (
  <div
    style={{
      width: largura,
      height: altura,
      background: cor,
      borderRadius: 18,
      border: `4px solid ${cores.ouro}`,
      boxShadow: "10px 14px 0 rgba(0,0,0,0.35)",
      position: "relative",
      overflow: "hidden",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
    }}
  >
    {titulo ? (
      <div style={{ position: "absolute", top: 14, left: 0, right: 0, textAlign: "center", fontFamily: fontes.texto, fontWeight: 700, fontSize: 30, letterSpacing: 3, color: cores.ouro, textTransform: "uppercase" }}>
        {titulo}
      </div>
    ) : null}
    {children}
  </div>
);

// ---------- ícones (para cartões que levam X) ----------
export const IconeFogo: React.FC<{ t: number }> = ({ t }) => (
  <svg width={t} height={t} viewBox="0 0 100 100">
    <path d="M50 8 C60 30 80 38 76 64 C73 84 60 94 50 94 C36 94 22 84 24 64 C26 48 38 44 40 28 C46 38 46 46 50 50 C54 40 52 24 50 8Z" fill="#f08a3c" />
    <path d="M50 46 C56 58 66 64 62 78 C60 88 54 92 50 92 C44 92 36 86 38 76 C40 66 48 62 50 46Z" fill={cores.sol} />
  </svg>
);
export const IconeCorrente: React.FC<{ t: number }> = ({ t }) => (
  <svg width={t} height={t} viewBox="0 0 100 100">
    {[0, 1, 2, 3].map((i) => (
      <rect key={i} x={14 + i * 18} y={i % 2 ? 40 : 34} width={30} height={i % 2 ? 20 : 32} rx={12} fill="none" stroke="#a9a6b8" strokeWidth={8} />
    ))}
  </svg>
);
export const IconeGrade: React.FC<{ t: number }> = ({ t }) => (
  <svg width={t} height={t} viewBox="0 0 100 100">
    <rect x={14} y={10} width={72} height={80} rx={6} fill="#1b1a2e" stroke="#a9a6b8" strokeWidth={6} />
    {[28, 42, 56, 70].map((x) => (
      <rect key={x} x={x - 3} y={10} width={6} height={80} fill="#a9a6b8" />
    ))}
    <rect x={14} y={46} width={72} height={6} fill="#a9a6b8" />
  </svg>
);
export const IconeLuneta: React.FC<{ t: number }> = ({ t }) => (
  <svg width={t} height={t} viewBox="0 0 100 100">
    <g transform="rotate(-30 50 50)">
      <rect x={10} y={42} width={64} height={16} rx={6} fill="#8a5a32" />
      <rect x={70} y={38} width={20} height={24} rx={6} fill="#6d4426" />
      <rect x={4} y={45} width={10} height={10} rx={3} fill="#3a2a20" />
    </g>
    <line x1={50} y1={62} x2={34} y2={96} stroke="#5a4032" strokeWidth={5} />
    <line x1={50} y1={62} x2={66} y2={96} stroke="#5a4032" strokeWidth={5} />
  </svg>
);
export const IconeCompasso: React.FC<{ t: number }> = ({ t }) => (
  <svg width={t} height={t} viewBox="0 0 100 100">
    <circle cx={50} cy={20} r={8} fill={cores.ouro} />
    <path d="M46 24 L24 92 L32 92 L50 32Z" fill="#c9a860" />
    <path d="M54 24 L76 92 L68 92 L50 32Z" fill="#b08f4c" />
    <path d="M30 70 Q50 60 70 70" stroke="#c9a860" strokeWidth={4} fill="none" />
  </svg>
);
export const IconeOculos: React.FC<{ t: number }> = ({ t }) => (
  <svg width={t} height={t * 0.5} viewBox="0 0 100 50">
    <circle cx={28} cy={26} r={18} fill="rgba(200,230,255,0.25)" stroke="#3a2a20" strokeWidth={6} />
    <circle cx={72} cy={26} r={18} fill="rgba(200,230,255,0.25)" stroke="#3a2a20" strokeWidth={6} />
    <path d="M46 24 Q50 18 54 24" stroke="#3a2a20" strokeWidth={6} fill="none" />
  </svg>
);

// Cartão com ícone que pode levar um X vermelho.
export const CartaoIcone: React.FC<{ icone: React.ReactNode; texto: string; x?: number }> = ({ icone, texto, x }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = x === undefined ? 0 : interpolate(frame, [x * fps, (x + 0.25) * fps], [0, 1], travar);
  return (
    <div style={{ position: "relative", width: 300, padding: "20px 10px 18px", background: "rgba(10,8,24,0.85)", border: `4px solid ${cores.ouro}`, borderRadius: 18, textAlign: "center", boxShadow: "8px 10px 0 rgba(0,0,0,0.35)" }}>
      <div style={{ display: "flex", justifyContent: "center" }}>{icone}</div>
      <div style={{ fontFamily: fontes.texto, fontWeight: 700, fontSize: 38, color: cores.pergaminho, marginTop: 8, textTransform: "uppercase" }}>{texto}</div>
      {p > 0 ? (
        <svg style={{ position: "absolute", inset: -20, overflow: "visible" }} width={340} height={300}>
          <line x1={20} y1={20} x2={20 + 300 * Math.min(1, p * 2)} y2={20 + 260 * Math.min(1, p * 2)} stroke={cores.caneta} strokeWidth={16} strokeLinecap="round" />
          {p > 0.5 ? <line x1={320} y1={20} x2={320 - 300 * (p - 0.5) * 2} y2={20 + 260 * (p - 0.5) * 2} stroke={cores.caneta} strokeWidth={16} strokeLinecap="round" /> : null}
        </svg>
      ) : null}
    </div>
  );
};

// ---------- balança ----------
export const Balanca: React.FC<{ inclina: number; esquerda: React.ReactNode; direita: React.ReactNode; rotuloE: string; rotuloD: string }> = ({ inclina, esquerda, direita, rotuloE, rotuloD }) => {
  const a = inclina * 12; // graus
  const dy = Math.sin((a * Math.PI) / 180) * 300;
  return (
    <div style={{ position: "relative", width: 900, height: 620 }}>
      <svg width={900} height={620} style={{ position: "absolute", inset: 0 }}>
        <rect x={440} y={120} width={20} height={440} fill="#8a6a3a" />
        <rect x={340} y={560} width={220} height={30} rx={8} fill="#6d4e2c" />
        <g transform={`rotate(${a} 450 130)`}>
          <rect x={150} y={122} width={600} height={16} rx={8} fill="#b08f4c" />
        </g>
        <circle cx={450} cy={130} r={20} fill={cores.ouro} />
        {[-1, 1].map((s) => {
          const x = 450 + s * 300;
          const y = 130 + s * dy;
          return (
            <g key={s}>
              <line x1={x} y1={y} x2={x - 110} y2={y + 220} stroke="#b08f4c" strokeWidth={4} />
              <line x1={x} y1={y} x2={x + 110} y2={y + 220} stroke="#b08f4c" strokeWidth={4} />
              <path d={`M${x - 140} ${y + 220} Q${x} ${y + 290} ${x + 140} ${y + 220}Z`} fill="#b08f4c" />
            </g>
          );
        })}
      </svg>
      <div style={{ position: "absolute", left: 150 - 140, top: 130 - dy + 60, width: 280, display: "flex", justifyContent: "center", alignItems: "flex-end", height: 160 }}>{esquerda}</div>
      <div style={{ position: "absolute", left: 750 - 140, top: 130 + dy + 60, width: 280, display: "flex", justifyContent: "center", alignItems: "flex-end", height: 160 }}>{direita}</div>
      <div style={{ position: "absolute", left: 10, top: 130 - dy + 300, width: 280, textAlign: "center", fontFamily: fontes.texto, fontWeight: 800, fontSize: 40, color: cores.pergaminho }}>{rotuloE}</div>
      <div style={{ position: "absolute", left: 610, top: 130 + dy + 300, width: 280, textAlign: "center", fontFamily: fontes.texto, fontWeight: 800, fontSize: 40, color: cores.pergaminho }}>{rotuloD}</div>
    </div>
  );
};

// ---------- pasta de processo ----------
export const Pasta: React.FC<{ largura: number; abre: number; etiqueta: string; sub?: string; aba?: string }> = ({ largura, abre, etiqueta, sub, aba = "PROC. GALILEI" }) => {
  const h = largura * 0.72;
  return (
    <div style={{ position: "relative", width: largura, height: h, perspective: 2000 }}>
      {/* fundo da pasta */}
      <div style={{ position: "absolute", inset: 0, background: "#b88a4e", borderRadius: 10, boxShadow: "12px 16px 0 rgba(0,0,0,0.35)" }} />
      <div style={{ position: "absolute", left: 30, top: -46, width: largura * 0.34, height: 60, background: "#b88a4e", borderRadius: "12px 12px 0 0", fontFamily: fontes.texto, fontWeight: 800, fontSize: 26, color: "#4a3018", display: "flex", alignItems: "center", justifyContent: "center", letterSpacing: 2 }}>
        {aba}
      </div>
      {/* capa que abre (gira para a esquerda) */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "#d1a363",
          borderRadius: 10,
          transformOrigin: "0 50%",
          transform: `rotateY(${-abre * 160}deg)`,
          backfaceVisibility: "hidden",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div style={{ border: "4px solid #6d4a22", padding: "20px 40px", background: "#efe2c2", transform: "rotate(-1deg)", textAlign: "center" }}>
          <div style={{ fontFamily: fontes.titulo, fontWeight: 600, fontSize: largura * 0.06, color: "#3a2412", letterSpacing: 2 }}>{etiqueta}</div>
          {sub ? <div style={{ fontFamily: fontes.texto, fontWeight: 600, fontSize: largura * 0.028, color: "#6d4a22", marginTop: 8, letterSpacing: 3 }}>{sub}</div> : null}
        </div>
      </div>
    </div>
  );
};

// ---------- mapas ----------
type Ponto = { lon: number; lat: number };
const projItalia = (p: Ponto) => {
  const [lon0, , , lat1] = ITALIA.caixa;
  return { x: (p.lon - lon0) * ITALIA.k * ITALIA.s, y: (lat1 - p.lat) * ITALIA.s };
};
const projEuropa = (p: Ponto) => {
  const [lon0, , , lat1] = EUROPA.caixa;
  return { x: (p.lon - lon0) * EUROPA.k * EUROPA.s, y: (lat1 - p.lat) * EUROPA.s };
};

export const LUGARES = {
  pisa: { lon: 10.4017, lat: 43.7228 },
  florenca: { lon: 11.2558, lat: 43.7696 },
  padua: { lon: 11.8768, lat: 45.4064 },
  veneza: { lon: 12.3155, lat: 45.4408 },
  roma: { lon: 12.4964, lat: 41.9028 },
  siena: { lon: 11.3308, lat: 43.3188 },
  arcetri: { lon: 11.2486, lat: 43.7509 },
  napoles: { lon: 14.2681, lat: 40.8518 },
  leiden: { lon: 4.4974, lat: 52.1601 },
  londres: { lon: -0.1276, lat: 51.5072 },
  estrasburgo: { lon: 7.7521, lat: 48.5734 },
  haia: { lon: 4.3007, lat: 52.0705 },
  praga: { lon: 14.4378, lat: 50.0755 },
  madri: { lon: -3.7038, lat: 40.4168 },
} satisfies Record<string, Ponto>;

export type Alfinete = { onde: Ponto; nome: string; em: number; lado?: "e" | "d" };
export type Rota = { de: Ponto; para: Ponto; em: number; dur?: number };

const MapaBase: React.FC<{
  largura: number;
  vb: [number, number, number, number];
  terra: string;
  vizinhos?: string;
  proj: (p: Ponto) => { x: number; y: number };
  alfinetes: Alfinete[];
  rotas: Rota[];
  escalaTexto: number;
}> = ({ largura, vb, terra, vizinhos, proj, alfinetes, rotas, escalaTexto }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const altura = (largura * vb[3]) / vb[2];
  return (
    <svg width={largura} height={altura} viewBox={vb.join(" ")} style={{ overflow: "hidden", borderRadius: 12 }}>
      <rect x={vb[0]} y={vb[1]} width={vb[2]} height={vb[3]} fill="#9fb8c4" />
      {vizinhos ? <path d={vizinhos} fill="#d9c9a3" stroke="#b9a77f" strokeWidth={1.5} /> : null}
      <path d={terra} fill={tinta.papel} stroke="#8a7550" strokeWidth={2} />
      {rotas.map((r, i) => {
        const a = proj(r.de);
        const b = proj(r.para);
        const p = interpolate(frame, [r.em * fps, (r.em + (r.dur ?? 1)) * fps], [0, 1], travar);
        const mx = (a.x + b.x) / 2 + (b.y - a.y) * 0.15;
        const my = (a.y + b.y) / 2 - (b.x - a.x) * 0.15;
        const comp = Math.hypot(b.x - a.x, b.y - a.y) * 1.3;
        return (
          <path
            key={i}
            d={`M${a.x} ${a.y} Q${mx} ${my} ${b.x} ${b.y}`}
            fill="none"
            stroke={cores.caneta}
            strokeWidth={5 * escalaTexto}
            strokeDasharray={`${comp * p} ${comp}`}
            strokeLinecap="round"
            opacity={p > 0 ? 1 : 0}
          />
        );
      })}
      {alfinetes.map((a, i) => {
        const q = proj(a.onde);
        const f = frame - a.em * fps;
        if (f < 0) return null;
        const s = Math.min(1, f / 5);
        const esq = a.lado === "e";
        return (
          <g key={i} transform={`translate(${q.x} ${q.y}) scale(${(0.6 + 0.4 * s) * escalaTexto})`}>
            <circle r={9} fill={cores.caneta} stroke="#fff" strokeWidth={3} />
            <text
              x={esq ? -16 : 16}
              y={8}
              textAnchor={esq ? "end" : "start"}
              fontFamily={fontes.texto}
              fontWeight={800}
              fontSize={26}
              fill="#2a1d14"
              stroke={tinta.papel}
              strokeWidth={6}
              paintOrder="stroke"
            >
              {a.nome}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

export const MapaItalia: React.FC<{ largura: number; alfinetes?: Alfinete[]; rotas?: Rota[]; recorte?: [number, number, number, number] }> = ({
  largura,
  alfinetes = [],
  rotas = [],
  recorte = [0, 0, 1000, 1000],
}) => (
  <MapaBase largura={largura} vb={recorte} terra={caminhoItalia} vizinhos={caminhoVizinhos} proj={projItalia} alfinetes={alfinetes} rotas={rotas} escalaTexto={recorte[2] / 700} />
);

export const MapaEuropa: React.FC<{ largura: number; alfinetes?: Alfinete[]; rotas?: Rota[]; recorte?: [number, number, number, number] }> = ({
  largura,
  alfinetes = [],
  rotas = [],
  recorte = [0, 0, 1600, 1000],
}) => <MapaBase largura={largura} vb={recorte} terra={caminhoEuropa} proj={projEuropa} alfinetes={alfinetes} rotas={rotas} escalaTexto={recorte[2] / 1100} />;

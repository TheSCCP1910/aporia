// Peças de colagem usadas a partir do capítulo 2: aparições, balões, envelopes, selos, livros,
// a estátua do Campo de' Fiori, a meridiana, o calendário de 1582 etc.
import React, { useId } from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { cores, fontes } from "../../marca/tema";
import { Item, tinta, travar } from "./kit";

// Personagem (ou qualquer grupo SVG) que surge subindo um pouco e some no fim.
export const Surge: React.FC<{ em: number; ate?: number; children: React.ReactNode }> = ({ em, ate, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = interpolate(frame, [em * fps, (em + 0.3) * fps], [0, 1], travar);
  const s = ate === undefined ? 1 : interpolate(frame, [(ate - 0.25) * fps, ate * fps], [1, 0], travar);
  const o = Math.min(p, s);
  if (o <= 0) return null;
  return (
    <g opacity={o} transform={`translate(0 ${(1 - p) * 40})`}>
      {children}
    </g>
  );
};

// Camada HTML que aparece e some em fade (para trocar de "página" dentro da cena).
export const Camada: React.FC<{ de?: number; ate?: number; children: React.ReactNode }> = ({ de, ate, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = de === undefined ? 1 : interpolate(frame, [(de - 0.05) * fps, (de + 0.25) * fps], [0, 1], travar);
  const b = ate === undefined ? 1 : interpolate(frame, [(ate - 0.3) * fps, ate * fps], [1, 0], travar);
  const o = Math.min(a, b);
  if (o <= 0) return null;
  return <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, opacity: o }}>{children}</div>;
};

// Balão de fala branco com rabicho.
export const Balao: React.FC<{
  x: number;
  y: number;
  em: number;
  ate?: number;
  largura?: number;
  cauda?: "esq" | "dir" | "nenhuma";
  tamanho?: number;
  children: React.ReactNode;
}> = ({ x, y, em, ate, largura = 520, cauda = "esq", tamanho = 52, children }) => (
  <Item x={x} y={y} em={em} ate={ate} som="pop" giro={-2}>
    <div
      style={{
        position: "relative",
        width: largura,
        background: "#fff",
        borderRadius: 40,
        padding: "24px 34px",
        boxShadow: "8px 10px 0 rgba(0,0,0,0.3)",
        fontFamily: fontes.texto,
        fontWeight: 800,
        fontSize: tamanho,
        color: "#1a1424",
        textAlign: "center",
      }}
    >
      {children}
      {cauda === "nenhuma" ? null : (
        <div
          style={{
            position: "absolute",
            bottom: -38,
            left: cauda === "esq" ? 70 : undefined,
            right: cauda === "dir" ? 70 : undefined,
            width: 0,
            height: 0,
            borderLeft: "22px solid transparent",
            borderRight: "22px solid transparent",
            borderTop: "42px solid #fff",
          }}
        />
      )}
    </div>
  </Item>
);

// Selo de cera com texto em volta.
export const SeloCera: React.FC<{ tamanho: number; texto?: string; centro?: string; cor?: string }> = ({ tamanho, texto = "SANCTUM OFFICIUM", centro = "✠", cor = "#9a1c22" }) => {
  const id = `selo-${useId().replace(/:/g, "")}`;
  return (
    <svg width={tamanho} height={tamanho} viewBox="0 0 200 200">
      <path d="M100 8 C130 6 150 22 170 34 C190 52 196 76 192 100 C196 128 184 152 166 170 C146 188 122 196 100 192 C74 196 50 186 32 168 C14 150 4 126 8 100 C6 72 16 48 34 30 C52 14 76 4 100 8Z" fill={cor} />
      <circle cx={100} cy={100} r={70} fill="none" stroke="#c43a3a" strokeWidth={5} />
      <path id={id} d="M100 100 m-56 0 a56 56 0 1 1 112 0 a56 56 0 1 1 -112 0" fill="none" />
      <text fontFamily={fontes.texto} fontWeight={800} fontSize={17} letterSpacing={3} fill="#e8b0a0">
        <textPath href={`#${id}`}>{texto}</textPath>
      </text>
      <text x={100} y={118} textAnchor="middle" fontFamily={fontes.titulo} fontWeight={700} fontSize={50} fill="#e8b0a0">
        {centro}
      </text>
    </svg>
  );
};

// Envelope fechado com endereço e lacre.
export const Envelope: React.FC<{ largura: number; para: string; de?: string }> = ({ largura, para, de }) => {
  const h = largura * 0.62;
  return (
    <div style={{ position: "relative", width: largura, height: h, background: "#e9dcc0", boxShadow: "10px 12px 0 rgba(0,0,0,0.35)" }}>
      <svg width={largura} height={h} style={{ position: "absolute", inset: 0 }}>
        <path d={`M0 0 L${largura / 2} ${h * 0.55} L${largura} 0`} fill="#dccba8" stroke="#b9a57e" strokeWidth={3} />
      </svg>
      <div style={{ position: "absolute", left: 40, right: 40, bottom: 34, fontFamily: fontes.titulo, fontStyle: "italic", fontSize: largura * 0.06, color: tinta.tinta, lineHeight: 1.2 }}>
        {de ? <div style={{ fontSize: largura * 0.04, opacity: 0.7 }}>{de}</div> : null}
        {para}
      </div>
      <div style={{ position: "absolute", left: largura / 2 - largura * 0.1, top: h * 0.42 }}>
        <SeloCera tamanho={largura * 0.2} texto="· · · · · · · ·" centro="" />
      </div>
    </div>
  );
};

// Livro do Índice dos livros proibidos.
export const LivroIndex: React.FC<{ largura: number }> = ({ largura }) => (
  <div
    style={{
      width: largura,
      height: largura * 1.3,
      background: "linear-gradient(90deg, #3e1014 0%, #5e1a20 12%, #6a1e24 100%)",
      border: `6px solid ${cores.ouro}`,
      borderRadius: "6px 14px 14px 6px",
      boxShadow: "12px 14px 0 rgba(0,0,0,0.4)",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      gap: largura * 0.04,
      fontFamily: fontes.titulo,
      color: cores.ouro,
      textAlign: "center",
    }}
  >
    <div style={{ fontSize: largura * 0.15, fontWeight: 700, letterSpacing: 4 }}>INDEX</div>
    <div style={{ width: "60%", height: 3, background: cores.ouro }} />
    <div style={{ fontSize: largura * 0.075, fontWeight: 600, letterSpacing: 2, lineHeight: 1.25 }}>
      LIBRORVM
      <br />
      PROHIBITORVM
    </div>
  </div>
);

// Estátua encapuzada do Campo de' Fiori (Ettore Ferrari, 1889), em silhueta.
export const Estatua: React.FC<{ x: number; y: number; altura: number; cor?: string }> = ({ x, y, altura, cor = "#15111f" }) => {
  const k = altura / 600;
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`} fill={cor}>
      {/* pedestal */}
      <rect x={-110} y={-260} width={220} height={260} />
      <rect x={-130} y={-280} width={260} height={30} />
      <rect x={-130} y={-20} width={260} height={20} />
      {/* figura com capuz e livro */}
      <path d="M-62 -280 L-50 -470 Q-48 -540 0 -560 Q48 -540 50 -470 L62 -280Z" />
      <path d="M-40 -500 Q0 -585 40 -500 Q30 -540 0 -548 Q-30 -540 -40 -500Z" />
      <rect x={-46} y={-420} width={40} height={50} transform="rotate(-12 -26 -395)" />
    </g>
  );
};

// Sol com placa de "PARE" (Josué 10).
export const SolPare: React.FC<{ tamanho: number; giro?: number }> = ({ tamanho, giro = 0 }) => (
  <svg width={tamanho} height={tamanho} viewBox="0 0 200 200">
    <g transform={`rotate(${giro} 100 100)`}>
      {Array.from({ length: 12 }).map((_, i) => {
        const a = (i / 12) * Math.PI * 2;
        return <line key={i} x1={100 + Math.cos(a) * 62} y1={100 + Math.sin(a) * 62} x2={100 + Math.cos(a) * 90} y2={100 + Math.sin(a) * 90} stroke={cores.sol} strokeWidth={10} strokeLinecap="round" />;
      })}
    </g>
    <circle cx={100} cy={100} r={56} fill={cores.sol} />
    <polygon points="75,62 125,62 150,87 150,113 125,138 75,138 50,113 50,87" fill={cores.caneta} stroke="#fff" strokeWidth={5} transform="translate(0 0) scale(0.62) translate(61 61)" />
    <text x={100} y={108} textAnchor="middle" fontFamily={fontes.texto} fontWeight={900} fontSize={19} fill="#fff">
      PARE
    </text>
  </svg>
);

// Escada que sobe até uma nuvem ("como se vai ao céu").
export const Escada: React.FC<{ tamanho: number }> = ({ tamanho }) => (
  <svg width={tamanho} height={tamanho} viewBox="0 0 300 300">
    <path d="M200 60 Q180 30 210 22 Q220 0 250 12 Q280 4 286 30 Q300 50 276 62Z" fill="#f4efe4" />
    <line x1={40} y1={290} x2={210} y2={60} stroke="#c9a860" strokeWidth={10} strokeLinecap="round" />
    <line x1={90} y1={296} x2={256} y2={66} stroke="#c9a860" strokeWidth={10} strokeLinecap="round" />
    {Array.from({ length: 7 }).map((_, i) => {
      const p = (i + 0.6) / 7.5;
      return <line key={i} x1={40 + 170 * p} y1={290 - 230 * p} x2={90 + 166 * p} y2={296 - 230 * p} stroke="#c9a860" strokeWidth={8} strokeLinecap="round" />;
    })}
  </svg>
);

// Mesa de café da manhã de palácio (sem café: só chegou à Itália décadas depois).
export const MesaCafe: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-360} y={0} width={720} height={26} rx={6} fill="#7a4a2e" />
    <path d="M-370 4 L370 4 L380 120 L-380 120Z" fill="#f2ebdc" />
    <path d="M-370 4 L370 4 L374 40 L-374 40Z" fill="#e3d9c3" />
    <rect x={-330} y={120} width={22} height={140} fill="#5a3522" />
    <rect x={308} y={120} width={22} height={140} fill="#5a3522" />
    {/* pão, uvas, jarra, pratos */}
    <ellipse cx={-180} cy={-22} rx={90} ry={34} fill="#c98a45" />
    <path d="M-240 -30 Q-230 -44 -220 -30 M-200 -36 Q-190 -50 -180 -36 M-160 -36 Q-150 -50 -140 -36" stroke="#9a6430" strokeWidth={5} fill="none" />
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <circle key={i} cx={20 + (i % 3) * 20 + (i > 2 ? 10 : 0)} cy={-18 - (i > 2 ? 18 : 0)} r={12} fill="#6b3a7a" />
    ))}
    <path d="M190 -120 Q170 -100 178 -60 L170 0 L250 0 L242 -60 Q250 -100 230 -120Z" fill="#b5824a" />
    <path d="M240 -96 Q280 -80 246 -40" stroke="#b5824a" strokeWidth={10} fill="none" />
    <ellipse cx={-30} cy={-2} rx={70} ry={12} fill="#fff" stroke="#d6cbb2" strokeWidth={3} />
    <ellipse cx={330} cy={-2} rx={40} ry={9} fill="#fff" stroke="#d6cbb2" strokeWidth={3} />
  </g>
);

// Corte de uma catedral com um furo no teto: o raio de sol cai na linha meridiana.
export const Meridiana: React.FC<{ tamanho: number; p?: number }> = ({ tamanho, p = 0.5 }) => {
  const xMancha = 120 + p * 140;
  return (
    <svg width={tamanho} height={tamanho * 0.8} viewBox="0 0 300 240">
      <rect width={300} height={240} fill="#141838" />
      <path d="M20 220 L20 90 L150 20 L280 90 L280 220Z" fill="#3d3156" />
      <path d="M40 220 L40 100 L150 40 L260 100 L260 220Z" fill="#2a2240" />
      <circle cx={96} cy={70} r={6} fill={cores.sol} />
      <polygon points={`93,72 99,72 ${xMancha + 12},216 ${xMancha - 12},216`} fill={cores.sol} opacity={0.35} />
      <rect x={40} y={214} width={220} height={6} fill="#c9a860" />
      <ellipse cx={xMancha} cy={216} rx={16} ry={6} fill={cores.sol} />
    </svg>
  );
};

// Página do calendário de outubro de 1582: de quinta, 4, para sexta, 15.
export const Calendario1582: React.FC<{ largura: number; p: number }> = ({ largura, p }) => (
  <div style={{ width: largura, background: "#f6f1e6", borderRadius: 12, overflow: "hidden", boxShadow: "10px 14px 0 rgba(0,0,0,0.35)", fontFamily: fontes.texto, color: "#1a1424" }}>
    <div style={{ background: cores.caneta, color: "#fff", fontWeight: 800, fontSize: largura * 0.09, textAlign: "center", padding: "10px 0", letterSpacing: 3 }}>OUTUBRO · 1582</div>
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: largura * 0.06, padding: `${largura * 0.06}px 0` }}>
      <div style={{ textAlign: "center" }}>
        <div style={{ fontSize: largura * 0.06, fontWeight: 600, opacity: 0.6 }}>qui</div>
        <div style={{ fontSize: largura * 0.2, fontWeight: 900 }}>4</div>
      </div>
      <div style={{ fontSize: largura * 0.12, fontWeight: 900, color: cores.caneta, opacity: p }}>→</div>
      <div style={{ textAlign: "center", opacity: p, transform: `scale(${0.6 + 0.4 * p})` }}>
        <div style={{ fontSize: largura * 0.06, fontWeight: 600, opacity: 0.6 }}>sex</div>
        <div style={{ fontSize: largura * 0.2, fontWeight: 900 }}>15</div>
      </div>
    </div>
  </div>
);

// Faixa com texto (versículo em latim, letreiro de igreja).
export const Faixa: React.FC<{ largura: number; children: React.ReactNode; sub?: string }> = ({ largura, children, sub }) => (
  <div style={{ width: largura, background: "#efe2c2", padding: "22px 40px", boxShadow: "10px 12px 0 rgba(0,0,0,0.35)", textAlign: "center", borderTop: `8px solid ${cores.caneta}`, borderBottom: `8px solid ${cores.caneta}` }}>
    <div style={{ fontFamily: fontes.titulo, fontWeight: 700, fontSize: 50, letterSpacing: 2, color: tinta.tinta, lineHeight: 1.2 }}>{children}</div>
    {sub ? <div style={{ fontFamily: fontes.texto, fontWeight: 600, fontSize: 28, color: "#6a5a48", marginTop: 10 }}>{sub}</div> : null}
  </div>
);

// Púlpito por cima do pregador (o mesmo desenho do cenário Igreja).
export const Pulpito: React.FC = () => (
  <g>
    <path d="M1180 820 L1210 600 L1460 600 L1490 820Z" fill="#5a4032" />
    <rect x={1190} y={580} width={290} height={30} fill="#6d4e3c" />
    <path d="M1260 640 L1410 640 L1400 780 L1270 780Z" fill="#4a3428" />
  </g>
);

// Ano correndo de um valor a outro (ex.: 1615 → 2018).
export const useAno = (de: number, ate: number, em: number, duracao: number) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return Math.round(interpolate(frame, [em * fps, (em + duracao) * fps], [de, ate], travar));
};

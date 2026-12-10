// Cenários de época (Itália, século XVII) em vetor plano e camadas, no padrão do canal:
// céu em degradê → silhuetas de arquitetura → chão. Desenhados em 1920×1080 (SVG).
// Silhuetas esquemáticas e reconhecíveis (cúpula de Brunelleschi, Torre de Pisa, São Pedro),
// sem pretensão de planta exata.
import React, { useId, useMemo } from "react";
import { random, useCurrentFrame } from "remotion";

type Ceu = "noite" | "crepusculo" | "tarde" | "aurora";
const ceus: Record<Ceu, [string, string, string]> = {
  noite: ["#0b0f2a", "#1d1f4f", "#3b2c63"],
  crepusculo: ["#1e2350", "#7a3f6b", "#f0a35e"],
  tarde: ["#3a6ea5", "#8fb6d6", "#f3d9a4"],
  aurora: ["#2a2f63", "#b76a7a", "#f6c58c"],
};

export const CeuDegrade: React.FC<{ tipo: Ceu; estrelas?: boolean }> = ({ tipo, estrelas = tipo === "noite" }) => {
  const id = `ceu-${useId().replace(/:/g, "")}`;
  const frame = useCurrentFrame();
  const [c1, c2, c3] = ceus[tipo];
  const pontos = useMemo(() => new Array(110).fill(0).map((_, i) => ({ x: random(`ex${i}`) * 1920, y: random(`ey${i}`) * 640, r: 0.8 + random(`er${i}`) * 2.2 })), []);
  return (
    <g>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={c1} />
          <stop offset="62%" stopColor={c2} />
          <stop offset="100%" stopColor={c3} />
        </linearGradient>
      </defs>
      <rect width={1920} height={1080} fill={`url(#${id})`} />
      {estrelas
        ? pontos.map((s, i) => <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#fff" opacity={0.3 + 0.3 * Math.sin(frame / 18 + i)} />)
        : null}
    </g>
  );
};

const Cipreste: React.FC<{ x: number; y: number; h: number; cor: string }> = ({ x, y, h, cor }) => (
  <path d={`M${x} ${y - h} Q${x + h * 0.16} ${y - h * 0.55} ${x + h * 0.09} ${y} L${x - h * 0.09} ${y} Q${x - h * 0.16} ${y - h * 0.55} ${x} ${y - h}Z`} fill={cor} />
);
const Pinheiro: React.FC<{ x: number; y: number; h: number; cor: string }> = ({ x, y, h, cor }) => (
  <g fill={cor}>
    <rect x={x - 6} y={y - h * 0.75} width={12} height={h * 0.75} />
    <ellipse cx={x} cy={y - h * 0.8} rx={h * 0.55} ry={h * 0.2} />
  </g>
);
const Casario: React.FC<{ y: number; cor: string; semente: string; altura?: number }> = ({ y, cor, semente, altura = 120 }) => {
  const casas = useMemo(() => {
    const lista: { x: number; w: number; h: number; telhado: boolean }[] = [];
    let x = -20;
    let i = 0;
    while (x < 1940) {
      const w = 60 + random(`${semente}w${i}`) * 110;
      lista.push({ x, w, h: altura * (0.45 + random(`${semente}h${i}`) * 0.6), telhado: random(`${semente}t${i}`) > 0.4 });
      x += w - 4;
      i++;
    }
    return lista;
  }, [semente, altura]);
  return (
    <g fill={cor}>
      {casas.map((c, i) => (
        <g key={i}>
          <rect x={c.x} y={y - c.h} width={c.w} height={c.h + 400} />
          {c.telhado ? <path d={`M${c.x - 6} ${y - c.h} L${c.x + c.w / 2} ${y - c.h - 24} L${c.x + c.w + 6} ${y - c.h}Z`} /> : null}
        </g>
      ))}
    </g>
  );
};

// Florença: cúpula do Duomo, campanário de Giotto, torre do Palazzo Vecchio, o Arno.
export const Florenca: React.FC<{ ceu?: Ceu; children?: React.ReactNode }> = ({ ceu = "crepusculo", children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
    <CeuDegrade tipo={ceu} />
    <path d="M0 700 Q400 620 800 680 Q1200 740 1920 640 L1920 1080 L0 1080Z" fill="#4a3a66" opacity={0.6} />
    <g fill="#3a2d55">
      {/* Duomo */}
      <rect x={760} y={520} width={420} height={260} />
      <path d="M820 520 Q820 330 970 300 Q1120 330 1120 520Z" />
      <rect x={950} y={250} width={40} height={60} />
      <path d="M940 250 L970 205 L1000 250Z" />
      {/* campanário */}
      <rect x={1230} y={330} width={70} height={450} />
      {/* Palazzo Vecchio */}
      <rect x={480} y={560} width={220} height={220} />
      <rect x={560} y={330} width={50} height={240} />
      <rect x={545} y={310} width={80} height={30} />
    </g>
    <Casario y={790} cor="#2c2346" semente="flo" />
    <rect y={860} width={1920} height={220} fill="#1b2a52" />
    <path d="M0 880 h1920" stroke="#3a5490" strokeWidth={4} opacity={0.5} />
    <rect y={960} width={1920} height={120} fill="#241d3a" />
    {children}
  </svg>
);

// Roma: cúpula de São Pedro, Castel Sant'Angelo, pinheiros-mansos e ciprestes.
export const Roma: React.FC<{ ceu?: Ceu; children?: React.ReactNode }> = ({ ceu = "crepusculo", children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
    <CeuDegrade tipo={ceu} />
    <g fill="#3a2d55">
      {/* São Pedro */}
      <rect x={1080} y={560} width={520} height={240} />
      <rect x={1210} y={470} width={260} height={100} />
      <path d="M1220 470 Q1220 280 1340 250 Q1460 280 1460 470Z" />
      <rect x={1325} y={200} width={30} height={55} />
      <path d="M1318 200 L1340 165 L1362 200Z" />
      {/* Castel Sant'Angelo */}
      <rect x={380} y={600} width={340} height={200} />
      <rect x={470} y={520} width={160} height={90} />
    </g>
    <Pinheiro x={250} y={800} h={260} cor="#2a2142" />
    <Pinheiro x={860} y={800} h={220} cor="#2a2142" />
    <Cipreste x={980} y={800} h={260} cor="#2a2142" />
    <Cipreste x={1720} y={800} h={300} cor="#2a2142" />
    <Casario y={830} cor="#241d3a" semente="rom" altura={90} />
    <rect y={900} width={1920} height={180} fill="#1d1830" />
    {children}
  </svg>
);

// Pisa: a torre inclinada e a catedral.
export const Pisa: React.FC<{ ceu?: Ceu; children?: React.ReactNode; torreX?: number }> = ({ ceu = "tarde", children, torreX = 1380 }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
    <CeuDegrade tipo={ceu} />
    <g fill="#e9dcc4">
      <rect x={300} y={600} width={640} height={240} />
      <path d="M300 600 L620 470 L940 600Z" />
      <path d="M560 470 Q560 400 620 380 Q680 400 680 470Z" />
    </g>
    <g fill="#d1c2a6">
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <rect key={i} x={330 + i * 76} y={640} width={40} height={150} rx={20} />
      ))}
    </g>
    <g transform={`rotate(4 ${torreX} 840)`}>
      <rect x={torreX - 80} y={260} width={160} height={580} rx={14} fill="#efe4cf" />
      <rect x={torreX - 70} y={200} width={140} height={70} rx={10} fill="#e4d6bb" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect key={i} x={torreX - 80} y={300 + i * 92} width={160} height={10} fill="#d1c2a6" />
      ))}
      {[0, 1, 2, 3, 4, 5].map((i) =>
        [0, 1, 2, 3].map((j) => <rect key={`${i}-${j}`} x={torreX - 66 + j * 36} y={320 + i * 92} width={18} height={56} rx={9} fill="#cbb995" />),
      )}
    </g>
    <rect y={840} width={1920} height={240} fill="#7fa36a" />
    <rect y={900} width={1920} height={180} fill="#6c8f59" />
    {children}
  </svg>
);

// Toscana (Arcetri): colinas, ciprestes, a vila e o convento ao lado.
export const Toscana: React.FC<{ ceu?: Ceu; children?: React.ReactNode }> = ({ ceu = "aurora", children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
    <CeuDegrade tipo={ceu} />
    <path d="M0 640 Q300 520 700 600 Q1100 680 1500 560 Q1750 500 1920 560 L1920 1080 L0 1080Z" fill="#6e6a8f" opacity={0.55} />
    <path d="M0 760 Q500 640 900 720 Q1400 820 1920 700 L1920 1080 L0 1080Z" fill="#5d7a5a" />
    {/* vila */}
    <g>
      <rect x={1080} y={560} width={360} height={190} fill="#e8d6b4" />
      <path d="M1060 562 L1260 500 L1460 562Z" fill="#b8603e" />
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={1110 + i * 84} y={600} width={40} height={60} fill="#5a4a3a" />
      ))}
    </g>
    {/* convento com campanário */}
    <g>
      <rect x={520} y={600} width={300} height={160} fill="#ddc9a6" />
      <path d="M505 602 L670 552 L835 602Z" fill="#a9583a" />
      <rect x={790} y={480} width={60} height={160} fill="#ddc9a6" />
      <path d="M786 480 L820 440 L854 480Z" fill="#a9583a" />
    </g>
    {[300, 380, 960, 1010, 1560, 1640, 1700].map((x, i) => (
      <Cipreste key={x} x={x} y={780 + (i % 2) * 10} h={240 + (i % 3) * 40} cor="#2f4a32" />
    ))}
    <path d="M0 880 Q700 820 1920 900 L1920 1080 L0 1080Z" fill="#4c6849" />
    {children}
  </svg>
);

// Interior de palácio renascentista: arcos redondos, piso em xadrez, janela.
export const Palacio: React.FC<{ children?: React.ReactNode; noite?: boolean }> = ({ children, noite = false }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
    <rect width={1920} height={1080} fill={noite ? "#3a2c3a" : "#6a4b3c"} />
    {[120, 620, 1120, 1620].map((x) => (
      <g key={x}>
        <path d={`M${x} 820 L${x} 380 Q${x + 90} 250 ${x + 180} 380 L${x + 180} 820Z`} fill={noite ? "#1c2450" : "#e8c98f"} opacity={noite ? 1 : 0.55} />
        <rect x={x - 30} y={300} width={30} height={520} fill={noite ? "#4a3848" : "#7d5a45"} />
      </g>
    ))}
    <rect y={0} width={1920} height={90} fill={noite ? "#2a2030" : "#563b2f"} />
    {/* piso em xadrez com perspectiva simples */}
    <rect y={820} width={1920} height={260} fill={noite ? "#2a2030" : "#4a3328"} />
    {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) =>
      [0, 1, 2].map((j) =>
        (i + j) % 2 ? <rect key={`${i}-${j}`} x={i * 160} y={820 + j * 87} width={160} height={87} fill={noite ? "#3a2c3a" : "#e2cfae"} opacity={0.5} /> : null,
      ),
    )}
    {children}
  </svg>
);

// Sala do tribunal do Santo Ofício: mesa longa com pano vermelho, crucifixo, janelas altas.
export const Tribunal: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
    <rect width={1920} height={1080} fill="#2a2030" />
    {[260, 1500].map((x) => (
      <g key={x}>
        <path d={`M${x} 700 L${x} 260 Q${x + 80} 160 ${x + 160} 260 L${x + 160} 700Z`} fill="#3f4a7a" />
        <path d={`M${x + 20} 700 L${x + 160} 700 L${x + 460} 1080 L${x - 200} 1080Z`} fill="#ffe2a8" opacity={0.06} />
      </g>
    ))}
    {/* crucifixo */}
    <g fill="#c9a860">
      <rect x={950} y={170} width={20} height={200} />
      <rect x={900} y={220} width={120} height={18} />
    </g>
    <rect y={760} width={1920} height={320} fill="#1d1622" />
    {/* mesa */}
    <rect x={420} y={600} width={1080} height={70} fill="#8a1a22" />
    <rect x={420} y={660} width={1080} height={140} fill="#6d121a" />
    {children}
  </svg>
);

// Igreja gótica: arcos ogivais, rosácea, púlpito.
export const Igreja: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
    <rect width={1920} height={1080} fill="#2e2440" />
    {[160, 560, 1260, 1660].map((x) => (
      <path key={x} d={`M${x} 820 L${x} 380 Q${x} 220 ${x + 110} 150 Q${x + 220} 220 ${x + 220} 380 L${x + 220} 820Z`} fill="#3d3156" />
    ))}
    <circle cx={960} cy={250} r={130} fill="#4a3d6e" />
    {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
      <path key={i} d={`M960 250 L${960 + Math.cos((i * Math.PI) / 4) * 120} ${250 + Math.sin((i * Math.PI) / 4) * 120}`} stroke="#2e2440" strokeWidth={10} />
    ))}
    <circle cx={960} cy={250} r={40} fill="#d9a441" opacity={0.6} />
    <rect y={820} width={1920} height={260} fill="#1f1830" />
    {/* púlpito */}
    <path d="M1180 820 L1210 600 L1460 600 L1490 820Z" fill="#5a4032" />
    <rect x={1190} y={580} width={290} height={30} fill="#6d4e3c" />
    {children}
  </svg>
);

// Gabinete de estudo à noite: janela com céu, estante, luneta e vela.
export const Gabinete: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
    <rect width={1920} height={1080} fill="#3a2a2a" />
    <rect x={1240} y={150} width={480} height={560} rx={20} fill="#151a3f" stroke="#5a4032" strokeWidth={26} />
    {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
      <circle key={i} cx={1290 + random(`gx${i}`) * 380} cy={200 + random(`gy${i}`) * 300} r={2 + random(`gr${i}`) * 2} fill="#fff" opacity={0.8} />
    ))}
    <circle cx={1580} cy={300} r={50} fill="#e8e4d8" />
    {/* estante */}
    <rect x={120} y={140} width={460} height={660} fill="#4a3228" />
    {[0, 1, 2, 3].map((r) => (
      <g key={r}>
        <rect x={120} y={290 + r * 150} width={460} height={14} fill="#5d4032" />
        {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((b) => (
          <rect key={b} x={140 + b * 48} y={190 + r * 150} width={38} height={100} fill={["#7a2e2e", "#2e4a6a", "#6a5a2e", "#3d5a3a"][(b + r) % 4]} />
        ))}
      </g>
    ))}
    {/* luneta no tripé, apontada para a janela */}
    <g>
      <line x1={1100} y1={820} x2={1160} y2={560} stroke="#5a4032" strokeWidth={10} />
      <line x1={1220} y1={820} x2={1160} y2={560} stroke="#5a4032" strokeWidth={10} />
      <rect x={1080} y={500} width={300} height={34} rx={14} fill="#8a5a32" transform="rotate(-28 1160 560)" />
    </g>
    <rect y={820} width={1920} height={260} fill="#2a1e1e" />
    {children}
  </svg>
);

// Céu noturno simples (observação).
export const CeuNoturno: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
    <CeuDegrade tipo="noite" />
    {children}
  </svg>
);

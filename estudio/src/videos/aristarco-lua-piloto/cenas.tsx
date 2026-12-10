// Cenas próprias do piloto "Como um grego mediu a Lua usando só uma sombra".
// Valores: Aristarco, Sobre os tamanhos e distâncias, hipótese 5 e proposição 17
// (Heath 1913, pp. 353 e 409). Valor atual: 12.742 / 3.474,8 ≈ 3,67 (NASA).
import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Fundo, Lua, useEntrada, useSaida } from "../../marca/componentes";
import { cores, fontes, useLayout } from "../../marca/tema";
import type { Cena, PropsCena } from "../../tipos";

// Segundos (relativos à cena) em que a frase i começa a ser narrada.
const inicioFrase = (cena: Cena, i: number) => (cena.frases[i]?.inicio ?? cena.inicio) - cena.inicio;

const useAparece = (segundos: number) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - segundos * fps, fps, config: { damping: 200 } });
};

// Palco que encaixa um desenho de proporção fixa em 16:9 e em 9:16.
// No 9:16 o palco fica entre o rótulo do topo e a legenda; (x0, y0) recortam o desenho.
const Palco: React.FC<{ largura: number; altura: number; x0?: number; y0?: number; children: React.ReactNode }> = ({
  largura,
  altura,
  x0 = 0,
  y0 = 0,
  children,
}) => {
  const { u, width, height, vertical } = useLayout();
  const w = width - (vertical ? 100 : 160) * u;
  const h = vertical ? height - 900 * u : height - 320 * u;
  const escala = Math.min(w / largura, h / altura);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingTop: vertical ? 120 * u : 0, paddingBottom: vertical ? 480 * u : 0 }}>
      <svg width={largura * escala} height={altura * escala} viewBox={`${x0} ${y0} ${largura} ${altura}`} style={{ overflow: "visible" }}>
        {children}
      </svg>
    </AbsoluteFill>
  );
};

const Rotulo: React.FC<{ texto: string; opacidade?: number; topo?: boolean }> = ({ texto, opacidade = 1, topo = true }) => {
  const { u, vertical } = useLayout();
  return (
    <AbsoluteFill
      style={{
        alignItems: "center",
        justifyContent: topo ? "flex-start" : "flex-end",
        paddingTop: (vertical ? 170 : 70) * u,
        paddingBottom: (vertical ? 700 : 200) * u,
      }}
    >
      <div style={{ fontFamily: fontes.titulo, fontSize: 62 * u, color: cores.ouro, opacity: opacidade, textAlign: "center", padding: `0 ${80 * u}px` }}>
        {texto}
      </div>
    </AbsoluteFill>
  );
};

// Eclipse: a Lua entra no cone de sombra da Terra; a sombra mede "duas Luas".
const Eclipse: React.FC<PropsCena> = ({ cena }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const saida = useSaida(cena.duracao);
  const entrada = useEntrada(0);
  const t2 = inicioFrase(cena, 1);

  const cy = 350;
  const terra = { x: 600, r: 95 };
  const luaR = 35;
  const luaX0 = 1680;
  const luaX1 = 1250;
  // Meia-largura do cone de sombra em x. Na posição da Lua vale 2 raios lunares: largura total = duas Luas.
  const meiaLargura = (x: number) => terra.r - ((terra.r - 2 * luaR) * (x - terra.x)) / (luaX1 - terra.x);

  const chegada = spring({ frame, fps, config: { damping: 200 }, durationInFrames: Math.round(Math.max(1, t2 - 0.3) * fps) });
  const luaX = interpolate(chegada, [0, 1], [luaX0, luaX1]);
  const dentro = interpolate(luaX, [luaX1, luaX1 + luaR * 2], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const medida = useAparece(t2 + 1.2);

  const fimCone = 1600;
  const { vertical } = useLayout();
  const k = vertical ? 1.5 : 1; // texto maior no celular
  return (
    <AbsoluteFill style={{ opacity: saida }}>
      <Fundo />
      <Palco largura={vertical ? 1180 : 1600} altura={vertical ? 460 : 700} x0={vertical ? 420 : 0} y0={vertical ? 130 : 0}>
        <g opacity={entrada}>
          {/* raios do Sol tangentes à Terra */}
          <line x1={80} y1={cy - 130} x2={terra.x} y2={cy - terra.r} stroke={cores.sol} strokeOpacity={0.35} strokeWidth={3} />
          <line x1={80} y1={cy + 130} x2={terra.x} y2={cy + terra.r} stroke={cores.sol} strokeOpacity={0.35} strokeWidth={3} />
          {/* cone de sombra */}
          <polygon
            points={`${terra.x},${cy - terra.r} ${fimCone},${cy - meiaLargura(fimCone)} ${fimCone},${cy + meiaLargura(fimCone)} ${terra.x},${cy + terra.r}`}
            fill={cores.sombra}
            opacity={0.85}
          />
          <circle cx={80} cy={cy} r={130} fill={cores.sol} style={{ filter: "drop-shadow(0 0 40px rgba(255,207,90,0.8))" }} />
          <circle cx={terra.x} cy={cy} r={terra.r} fill={cores.terra} />
          <text x={80} y={cy + 190} fill={cores.pergaminho} fontFamily={fontes.texto} fontSize={34 * k} textAnchor="middle">Sol</text>
          <text x={terra.x} y={cy + terra.r + 55} fill={cores.pergaminho} fontFamily={fontes.texto} fontSize={34 * k} textAnchor="middle">Terra</text>
        </g>
        {/* Lua: escurece e avermelha dentro da sombra */}
        <g transform={`translate(${luaX - luaR}, ${cy - luaR})`}>
          <Lua raio={luaR} brilho={1 - dentro} />
          <circle cx={luaR} cy={luaR} r={luaR} fill="#7a2e1c" opacity={0.55 * dentro} />
        </g>
        {/* medida: duas Luas empilhadas cobrem a largura da sombra */}
        <g opacity={medida}>
          {[-1, 1].map((s) => (
            <circle key={s} cx={luaX1} cy={cy + s * luaR} r={luaR} fill="none" stroke={cores.ouro} strokeWidth={3} strokeDasharray="8 6" />
          ))}
          <path
            d={`M ${luaX1 + 70} ${cy - 2 * luaR} h 18 V ${cy + 2 * luaR} h -18`}
            fill="none"
            stroke={cores.ouro}
            strokeWidth={4}
          />
          <text x={luaX1 + 105} y={cy + 14 * k} fill={cores.ouro} fontFamily={fontes.titulo} fontSize={44 * k}>
            ≈ 2 Luas
          </text>
        </g>
      </Palco>
      <Rotulo texto="Eclipse lunar" opacidade={entrada} />
    </AbsoluteFill>
  );
};

// Razão: Terra e Lua lado a lado e os limites da proposição 17.
const Razao: React.FC<PropsCena> = ({ cena }) => {
  const saida = useSaida(cena.duracao);
  const corpos = useEntrada(0);
  const fracoes = useAparece(inicioFrase(cena, 0) + 3.5);
  const resumo = useAparece(inicioFrase(cena, 1));
  const R = 210;
  const { vertical } = useLayout();
  // 16:9: fórmula à direita. 9:16: fórmula embaixo, centralizada.
  const fx = vertical ? 590 : 1020;
  const fy = vertical ? 680 : 230;
  const ancora = vertical ? "middle" : "start";
  const k = vertical ? 1.35 : 1;
  return (
    <AbsoluteFill style={{ opacity: saida }}>
      <Fundo />
      <Palco largura={vertical ? 1180 : 1500} altura={vertical ? 1260 : 760}>
        <g opacity={corpos}>
          <circle cx={vertical ? 330 : 360} cy={300} r={R} fill={cores.terra} />
          <text x={vertical ? 330 : 360} y={300 + R + 60} fill={cores.pergaminho} fontFamily={fontes.texto} fontSize={38} textAnchor="middle">Terra</text>
          {/* Lua no tamanho médio do intervalo de Aristarco (≈ 2,8×) */}
          <circle cx={820} cy={300} r={R / 2.84} fill={cores.lua} />
          <text x={820} y={300 + R + 60} fill={cores.pergaminho} fontFamily={fontes.texto} fontSize={38} textAnchor="middle">Lua</text>
        </g>
        <g opacity={fracoes} fontFamily={fontes.titulo} fill={cores.pergaminho} textAnchor={ancora} fontSize={56 * k}>
          <text x={fx} y={fy}>108/43</text>
          <text x={fx} y={fy + 80 * k}>{"< Terra ÷ Lua <"}</text>
          <text x={fx} y={fy + 160 * k}>60/19</text>
        </g>
        <g opacity={resumo} fontFamily={fontes.texto} fill={cores.ouro} textAnchor={ancora}>
          <text x={fx} y={fy + 265 * k} fontSize={46 * k}>≈ 2,5 × a 3,2 ×</text>
        </g>
      </Palco>
      <Rotulo texto="Diâmetro da Terra ÷ diâmetro da Lua" opacidade={corpos} />
    </AbsoluteFill>
  );
};

// Hoje: intervalo de Aristarco contra o valor moderno numa régua de 1 a 4.
const Hoje: React.FC<PropsCena> = ({ cena }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const saida = useSaida(cena.duracao);
  const regua = useEntrada(0);
  const faixa = spring({ frame: frame - 8, fps, config: { damping: 200 } });
  const atual = useAparece(inicioFrase(cena, 0) + 1.2);
  const x = (v: number) => 100 + ((v - 1) / 3) * 1300; // 1 → 100, 4 → 1400
  const a = 108 / 43;
  const b = 60 / 19;
  const hoje = 12742 / 3474.8;
  const { vertical } = useLayout();
  const k = vertical ? 1.6 : 1;
  return (
    <AbsoluteFill style={{ opacity: saida }}>
      <Fundo />
      <Palco largura={1500} altura={vertical ? 640 : 520} y0={vertical ? 60 : 0}>
        <g opacity={regua}>
          <line x1={x(1)} y1={300} x2={x(4)} y2={300} stroke={cores.pergaminho} strokeWidth={4} />
          {[1, 2, 3, 4].map((v) => (
            <g key={v}>
              <line x1={x(v)} y1={285} x2={x(v)} y2={315} stroke={cores.pergaminho} strokeWidth={4} />
              <text x={x(v)} y={350 + 22 * k} fill={cores.pergaminho} fontFamily={fontes.texto} fontSize={38 * k} textAnchor="middle">{v}×</text>
            </g>
          ))}
        </g>
        <rect x={x(a)} y={250} width={(x(b) - x(a)) * faixa} height={100} fill={cores.ouro} opacity={0.75} rx={10} />
        <text x={(x(a) + x(b)) / 2} y={235 - 25 * k} fill={cores.ouro} fontFamily={fontes.titulo} fontSize={46 * k} textAnchor="middle" opacity={faixa}>
          Aristarco: 2,51 a 3,16
        </text>
        <g opacity={atual} transform={`translate(0, ${(1 - atual) * -40})`}>
          <line x1={x(hoje)} y1={230} x2={x(hoje)} y2={370} stroke={cores.terra} strokeWidth={10} />
          <text x={x(hoje) - (vertical ? 60 : 0)} y={420 + 40 * k} fill={cores.terra} fontFamily={fontes.titulo} fontSize={46 * k} textAnchor="middle" fontWeight={600}>
            Hoje: ≈ 3,67
          </text>
        </g>
      </Palco>
      <Rotulo texto="Diâmetro da Terra, medido em Luas" opacidade={regua} />
    </AbsoluteFill>
  );
};

export const cenas: Record<string, React.FC<PropsCena>> = { Eclipse, Razao, Hoje };

// Cenas próprias do piloto "Como um grego mediu a Lua usando só uma sombra".
// Valores: Aristarco, Sobre os tamanhos e distâncias, hipótese 5 e proposição 17
// (Heath 1913, pp. 353 e 409). Valor atual: 12.742 / 3.474,8 ≈ 3,67 (NASA).
import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Cenario } from "../../marca/Cenario";
import { Fundo, Lua, useEntrada, useSaida } from "../../marca/componentes";
import { PersonagemNoCanto, Palco, Rotulo, useAparece } from "../../marca/palco";
import { elenco, Personagem } from "../../marca/Personagem";
import { cores, fontes, useLayout } from "../../marca/tema";
import { inicioFrase, type PropsCena } from "../../tipos";

// Gancho: noite no Egeu, Lua enorme; Aristarco olha para ela e desconfia.
const Gancho: React.FC<PropsCena> = ({ cena, dados }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { vertical } = useLayout();
  const saida = useSaida(cena.duracao);
  const titulo = useAparece(inicioFrase(cena, 3) - 0.2);
  // câmera: aproxima devagar durante toda a cena
  const zoom = interpolate(frame, [0, cena.duracao * fps], [1, 1.08]);
  return (
    <AbsoluteFill style={{ opacity: saida }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})` }}>
        <Cenario tipo="noite-mar">
          <Personagem
            visual={elenco.aristarco}
            altura={vertical ? 560 : 520}
            x={vertical ? 900 : 760}
            y={1010}
            olhar={1}
            poses={[
              { t: 0, valor: "pensando" },
              { t: inicioFrase(cena, 1), valor: "apontando" },
              { t: inicioFrase(cena, 3), valor: "bracosAbertos" },
            ]}
            expressoes={[
              { t: 0, valor: "cetico" },
              { t: inicioFrase(cena, 3), valor: "feliz" },
            ]}
            semente="gancho"
          />
        </Cenario>
      </AbsoluteFill>
      <TituloSombra texto={dados.titulo} p={titulo} />
    </AbsoluteFill>
  );
};

// Título do vídeo em destaque (entra na palavra "sombra").
const TituloSombra: React.FC<{ texto: string; p: number }> = ({ texto, p }) => {
  const { u, vertical } = useLayout();
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: (vertical ? 260 : 90) * u }}>
      <div
        style={{
          maxWidth: (vertical ? 940 : 1300) * u,
          textAlign: "center",
          fontFamily: fontes.titulo,
          fontWeight: 600,
          fontSize: (vertical ? 96 : 92) * u,
          lineHeight: 1.05,
          color: cores.pergaminho,
          opacity: p,
          transform: `translateY(${(1 - p) * 40 * u}px)`,
          textShadow: `0 ${6 * u}px ${26 * u}px rgba(0,0,0,0.6)`,
        }}
      >
        {texto}
      </div>
    </AbsoluteFill>
  );
};

// Apresentação: Aristarco acena; plaquinha com nome e datas aproximadas.
const Apresentacao: React.FC<PropsCena> = ({ cena }) => {
  const { u, vertical } = useLayout();
  const saida = useSaida(cena.duracao);
  const placa = useAparece(0.4);
  return (
    <AbsoluteFill style={{ opacity: saida }}>
      <Cenario tipo="crepusculo" lua={false}>
        <Personagem
          visual={elenco.aristarco}
          altura={vertical ? 760 : 700}
          x={vertical ? 960 : 640}
          y={1050}
          poses={[
            { t: 0, valor: "acenando" },
            { t: inicioFrase(cena, 1), valor: "explicando" },
            { t: inicioFrase(cena, 1) + 2.6, valor: "pensando" },
          ]}
          expressoes={[
            { t: 0, valor: "feliz" },
            { t: inicioFrase(cena, 1) + 2.6, valor: "convencido" },
          ]}
          semente="apresentacao"
        />
      </Cenario>
      <AbsoluteFill
        style={{
          alignItems: vertical ? "center" : "flex-start",
          justifyContent: vertical ? "flex-start" : "center",
          paddingLeft: vertical ? 0 : 1000 * u,
          paddingTop: vertical ? 250 * u : 0,
          paddingBottom: vertical ? 0 : 160 * u,
        }}
      >
        <div
          style={{
            opacity: placa,
            transform: `translateX(${(1 - placa) * 60 * u}px)`,
            background: "rgba(10, 8, 24, 0.72)",
            borderLeft: `${8 * u}px solid ${cores.ouro}`,
            padding: `${24 * u}px ${36 * u}px`,
            borderRadius: 8 * u,
          }}
        >
          <div style={{ fontFamily: fontes.titulo, fontWeight: 600, fontSize: 84 * u, color: cores.pergaminho, lineHeight: 1 }}>
            Aristarco de Samos
          </div>
          <div style={{ fontFamily: fontes.texto, fontSize: 36 * u, color: cores.ouro, marginTop: 14 * u }}>
            c. 310 – c. 230 a.C. · matemático e astrônomo
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// Eclipse: a Lua entra no cone de sombra da Terra; a sombra mede "duas Luas".
const Eclipse: React.FC<PropsCena> = ({ cena }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const saida = useSaida(cena.duracao);
  const entrada = useEntrada(0);
  const t2 = inicioFrase(cena, 1) + 1.5;
  const tMedida = inicioFrase(cena, 3);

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
  const medida = useAparece(tMedida + 2.2);
  const cone = useAparece(inicioFrase(cena, 2));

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
          <polygon
            points={`${terra.x},${cy - terra.r} ${fimCone},${cy - meiaLargura(fimCone)} ${fimCone},${cy + meiaLargura(fimCone)} ${terra.x},${cy + terra.r}`}
            fill="none"
            stroke={cores.ouro}
            strokeWidth={4}
            strokeDasharray="14 10"
            opacity={cone * (1 - medida)}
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
  const fracoes = useAparece(0.3);
  const resumo = useAparece(inicioFrase(cena, 0) + 1.8);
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
      <Palco largura={vertical ? 1180 : 1500} altura={vertical ? 1260 : 760} comPersonagem={!vertical}>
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
      <PersonagemNoCanto
        soHorizontal
        cena={cena}
        visual={elenco.aristarco}
        poses={[
          { t: 0, valor: "explicando" },
          { t: inicioFrase(cena, 0) + 1.8, valor: "apontando" },
        ]}
        expressoes={[{ t: 0, valor: "feliz" }]}
      />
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
  const atual = useAparece(inicioFrase(cena, 1) + 2.2);
  const x = (v: number) => 100 + ((v - 1) / 3) * 1300; // 1 → 100, 4 → 1400
  const a = 108 / 43;
  const b = 60 / 19;
  const hoje = 12742 / 3474.8;
  const { vertical } = useLayout();
  const k = vertical ? 1.6 : 1;
  return (
    <AbsoluteFill style={{ opacity: saida }}>
      <Fundo />
      <Palco largura={1500} altura={vertical ? 640 : 520} y0={vertical ? 60 : 0} comPersonagem>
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
      <PersonagemNoCanto
        cena={cena}
        visual={elenco.aristarco}
        poses={[
          { t: 0, valor: "pensando" },
          { t: inicioFrase(cena, 1) + 2.2, valor: "surpreso" },
          { t: inicioFrase(cena, 2) + 1.2, valor: "bracosAbertos" },
        ]}
        expressoes={[
          { t: 0, valor: "cetico" },
          { t: inicioFrase(cena, 1) + 2.2, valor: "surpreso" },
          { t: inicioFrase(cena, 2) + 1.2, valor: "convencido" },
        ]}
      />
    </AbsoluteFill>
  );
};

// Geometria: no estúdio, Aristarco pensa diante da lousa com as frações.
const Geometria: React.FC<PropsCena> = ({ cena }) => {
  const { vertical } = useLayout();
  const saida = useSaida(cena.duracao);
  const t1 = inicioFrase(cena, 1);
  const f1 = useAparece(t1 + 5.2);
  const f2 = useAparece(t1 + 7.4);
  const lousaX = vertical ? 700 : 820;
  return (
    <AbsoluteFill style={{ opacity: saida }}>
      <Cenario tipo="interior">
        {/* lousa de cera */}
        <g transform={`translate(${lousaX}, ${vertical ? 80 : 230})`}>
          <rect width={520} height={380} rx={14} fill="#2f3a2e" stroke="#7a5840" strokeWidth={18} />
          <g fontFamily={fontes.titulo} fill="#efe9d8" textAnchor="middle">
            <circle cx={150} cy={120} r={70} fill="none" stroke="#efe9d8" strokeWidth={4} opacity={0.8} />
            <circle cx={320} cy={120} r={26} fill="none" stroke="#efe9d8" strokeWidth={4} opacity={0.8} />
            <line x1={80} y1={120} x2={220} y2={120} stroke="#efe9d8" strokeWidth={3} strokeDasharray="8 6" opacity={0.7} />
            <text x={260} y={262} fontSize={58} opacity={f1}>
              108/43 &lt; <tspan fill="#d9a441">T ÷ L</tspan>
            </text>
            <text x={260} y={334} fontSize={58} opacity={f2}>
              &lt; 60/19
            </text>
          </g>
        </g>
        <Personagem
          visual={elenco.aristarco}
          altura={vertical ? 500 : 640}
          x={vertical ? 820 : 560}
          y={1040}
          olhar={1}
          poses={[
            { t: 0, valor: "surpreso" },
            { t: t1, valor: "pensando" },
            { t: t1 + 5.2, valor: "apontando" },
          ]}
          expressoes={[
            { t: 0, valor: "surpreso" },
            { t: t1, valor: "cetico" },
            { t: t1 + 5.2, valor: "feliz" },
          ]}
          semente="geometria"
        />
      </Cenario>
    </AbsoluteFill>
  );
};

// Final: o Sol no centro e a Terra em órbita. O estudante não acredita.
const Final: React.FC<PropsCena> = ({ cena }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { vertical } = useLayout();
  const saida = useSaida(cena.duracao);
  const t1 = inicioFrase(cena, 1);
  const orbita = useAparece(t1 + 1.5);
  const ang = (frame / fps) * 0.9;
  const cx = vertical ? 960 : 1260;
  const cy = vertical ? 330 : 380;
  return (
    <AbsoluteFill style={{ opacity: saida }}>
      <Cenario tipo="noite-mar" lua={false}>
        <g opacity={orbita}>
          <ellipse cx={cx} cy={cy} rx={vertical ? 270 : 300} ry={vertical ? 110 : 120} fill="none" stroke={cores.pergaminho} strokeWidth={3} strokeDasharray="10 10" opacity={0.6} />
          <circle cx={cx} cy={cy} r={64} fill={cores.sol} style={{ filter: "drop-shadow(0 0 40px rgba(255,207,90,0.9))" }} />
          <circle cx={cx + Math.cos(ang) * (vertical ? 270 : 300)} cy={cy + Math.sin(ang) * (vertical ? 110 : 120)} r={24} fill={cores.terra} />
        </g>
        <Personagem
          visual={elenco.aristarco}
          altura={vertical ? 520 : 600}
          x={vertical ? 820 : 520}
          y={1040}
          olhar={1}
          poses={[
            { t: 0, valor: "neutro" },
            { t: t1, valor: "apontando" },
          ]}
          expressoes={[
            { t: 0, valor: "convencido" },
            { t: t1, valor: "feliz" },
          ]}
          semente="final-a"
        />
        <Personagem
          visual={elenco.estudante}
          altura={vertical ? 460 : 520}
          x={vertical ? 1110 : 860}
          y={1050}
          olhar={-1}
          poses={[
            { t: 0, valor: "neutro" },
            { t: t1 + 1.6, valor: "surpreso" },
          ]}
          expressoes={[
            { t: 0, valor: "cetico" },
            { t: t1 + 1.6, valor: "surpreso" },
          ]}
          semente="final-e"
        />
      </Cenario>
    </AbsoluteFill>
  );
};

export const cenas: Record<string, React.FC<PropsCena>> = { Gancho, Apresentacao, Eclipse, Geometria, Razao, Hoje, Final };

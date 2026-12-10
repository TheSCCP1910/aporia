// Cenas do piloto 2.0 "Como um grego mediu a Lua usando só uma sombra".
// Valores: Aristarco, Sobre os tamanhos e distâncias, hipótese 5 e proposição 17
// (Heath 1913, pp. 353 e 409): Terra ÷ Lua entre 108/43 e 60/19 (≈ 2,5 a 3,2).
// Valor atual: 12.742 / 3.474,8 ≈ 3,67 (NASA). Heliocentrismo: Arquimedes, Contador de Areia, cap. 1.
// Cleantes e a impiedade: Plutarco, De facie 6 (Moralia 923A).
import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Cenario } from "../../marca/Cenario";
import { Fundo, Lua, useEntrada, useSaida } from "../../marca/componentes";
import { Carimbo, CirculoCaneta, Contador, Etiqueta, Som, TextoImpacto, useBatida, useTremor } from "../../marca/efeitos";
import { PersonagemNoCanto, Palco, Rotulo, useAparece } from "../../marca/palco";
import { elenco, Personagem } from "../../marca/Personagem";
import { cores, fontes, useLayout } from "../../marca/tema";
import { inicioFrase, quando, type PropsCena } from "../../tipos";

const travar = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// Item riscado com caneta vermelha ("sem telescópio...").
const Riscado: React.FC<{ texto: string; em: number; giro: number; tamanho: number }> = ({ texto, em, giro, tamanho }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { u } = useLayout();
  const risco = interpolate(frame, [(em + 0.12) * fps, (em + 0.3) * fps], [0, 1], travar);
  return (
    <div style={{ position: "relative" }}>
      <Etiqueta texto={texto} em={em} cor="escuro" tamanho={tamanho} giro={giro} />
      <div
        style={{
          position: "absolute",
          left: "-6%",
          top: "46%",
          height: 10 * u,
          width: `${112 * risco}%`,
          background: cores.caneta,
          borderRadius: 5 * u,
          transform: `rotate(${giro - 5}deg)`,
          transformOrigin: "0 50%",
        }}
      />
    </div>
  );
};

// 1. Gancho: a frase bate na tela palavra por palavra; depois, o que ele NÃO tinha.
const Gancho: React.FC<PropsCena> = ({ cena }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { u, vertical } = useLayout();
  const saida = useSaida(cena.duracao);
  const tSombra = quando(cena, 0, "uma sombra");
  const t1 = inicioFrase(cena, 1);
  const tremor = useTremor(tSombra, 20);
  const zoom = interpolate(frame, [0, cena.duracao * fps], [1.04, 1.16]);
  const recua = spring({ frame: frame - (t1 - 0.15) * fps, fps, config: { damping: 200 }, durationInFrames: 10 });
  const sem = [
    { texto: "telescópio", em: quando(cena, 1, "telescópio") },
    { texto: "calculadora", em: quando(cena, 1, "calculadora") },
    { texto: "Wi-Fi", em: quando(cena, 1, "Wi-Fi") },
  ];
  return (
    <AbsoluteFill style={{ opacity: saida, transform: tremor }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})` }}>
        <Cenario tipo="noite-mar">
          <Personagem
            visual={elenco.aristarco}
            altura={vertical ? 380 : 460}
            x={vertical ? 960 : 260}
            y={1010}
            olhar={1}
            poses={[
              { t: 0, valor: "pensando" },
              { t: tSombra, valor: "apontando" },
              { t: t1, valor: "bracosAbertos" },
            ]}
            expressoes={[
              { t: 0, valor: "cetico" },
              { t: tSombra, valor: "convencido" },
            ]}
            semente="gancho"
          />
        </Cenario>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "rgba(5, 7, 15, 0.38)" }} />
      <AbsoluteFill
        style={{
          transform: `scale(${1 - (vertical ? 0.25 : 0.2) * recua})`,
          transformOrigin: `50% ${(vertical ? 480 : 280) * u}px`,
        }}
      >
        <TextoImpacto
          topo={vertical ? 480 : 280}
          tamanho={vertical ? 118 : 128}
          palavras={[
            { texto: "Um grego", em: quando(cena, 0, "Um grego") },
            { texto: "mediu", em: quando(cena, 0, "mediu") },
            { texto: "a Lua", em: quando(cena, 0, "a Lua"), destaque: true },
            { texto: "usando só", em: quando(cena, 0, "usando") },
            { texto: "uma sombra", em: tSombra, destaque: true },
          ]}
        />
      </AbsoluteFill>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: (vertical ? 930 : 640) * u }}>
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: `${22 * u}px ${34 * u}px`, maxWidth: (vertical ? 1000 : 1500) * u }}>
          {sem.map((s, i) => (
            <Riscado key={s.texto} texto={s.texto} em={s.em} giro={i % 2 ? 3 : -3} tamanho={vertical ? 50 : 64} />
          ))}
        </div>
      </AbsoluteFill>
      <Som nome="impacto" em={tSombra} volume={0.55} />
      {sem.map((s) => (
        <Som key={s.texto} nome="batida" em={s.em} volume={0.32} />
      ))}
    </AbsoluteFill>
  );
};

// 2. Apresentação: placa com o nome, "ASTRÔNOMO" e o carimbo da ironia.
const Apresentacao: React.FC<PropsCena> = ({ cena }) => {
  const { u, vertical } = useLayout();
  const saida = useSaida(cena.duracao);
  const tNome = quando(cena, 0, "esse é");
  const placa = useBatida(tNome);
  const tAstro = inicioFrase(cena, 1);
  const tCima = quando(cena, 2, "olhando para cima");
  const tTrabalho = quando(cena, 2, "trabalho");
  return (
    <AbsoluteFill style={{ opacity: saida }}>
      <Cenario tipo="crepusculo" lua={false}>
        <Personagem
          visual={elenco.aristarco}
          altura={vertical ? 500 : 700}
          x={vertical ? 960 : 600}
          y={1050}
          poses={[
            { t: 0, valor: "acenando" },
            { t: tAstro, valor: "explicando" },
            { t: tCima, valor: "apontando" },
          ]}
          expressoes={[
            { t: 0, valor: "feliz" },
            { t: tAstro, valor: "convencido" },
            { t: tTrabalho, valor: "feliz" },
          ]}
          semente="apresentacao"
        />
      </Cenario>
      <AbsoluteFill
        style={{
          alignItems: vertical ? "center" : "flex-start",
          justifyContent: vertical ? "flex-start" : "flex-end",
          paddingLeft: vertical ? 0 : 1000 * u,
          paddingTop: vertical ? 560 * u : 0,
          paddingBottom: vertical ? 0 : 250 * u,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", alignItems: vertical ? "center" : "flex-start", gap: 30 * u }}>
          <div
            style={{
              transform: `scale(${placa.escala})`,
              opacity: placa.opacidade,
              background: "rgba(10, 8, 24, 0.86)",
              borderLeft: `${10 * u}px solid ${cores.ouro}`,
              padding: `${22 * u}px ${38 * u}px`,
              borderRadius: 10 * u,
              boxShadow: `${8 * u}px ${10 * u}px 0 rgba(0,0,0,0.35)`,
            }}
          >
            <div style={{ fontFamily: fontes.titulo, fontWeight: 600, fontSize: 96 * u, color: cores.pergaminho, lineHeight: 1 }}>Aristarco</div>
            <div style={{ fontFamily: fontes.texto, fontSize: 40 * u, color: cores.ouro, marginTop: 10 * u }}>de Samos</div>
          </div>
          <Etiqueta texto="ASTRÔNOMO" em={tAstro} tamanho={58} giro={-3} />
          <Carimbo texto="Trabalho?" em={tTrabalho} giro={-9} />
        </div>
      </AbsoluteFill>
      <Som nome="batida" em={tNome} volume={0.4} />
      <Som nome="batida" em={tAstro} volume={0.32} />
      <Som nome="carimbo" em={tTrabalho} volume={0.45} />
    </AbsoluteFill>
  );
};

// 3. Eclipse: a Lua entra no cone de sombra; a câmera fecha na Lua e a caneta circula "duas Luas".
const Eclipse: React.FC<PropsCena> = ({ cena }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { vertical } = useLayout();
  const saida = useSaida(cena.duracao);
  const entrada = useEntrada(0);
  const tCone = quando(cena, 1, "a sombra da Terra");
  const tCai = quando(cena, 1, "cai em cima");
  const tFecha = quando(cena, 2, "lá na altura");
  const tDuas = quando(cena, 2, "duas Luas");

  const cy = 350;
  const terra = { x: 600, r: 95 };
  const luaR = 35;
  const luaX0 = 1680;
  const luaX1 = 1250;
  // Meia-largura do cone em x. Na posição da Lua vale 2 raios lunares: largura total = duas Luas.
  const meiaLargura = (x: number) => terra.r - ((terra.r - 2 * luaR) * (x - terra.x)) / (luaX1 - terra.x);

  const chegada = spring({ frame, fps, config: { damping: 200 }, durationInFrames: Math.round(Math.max(1, tCai + 0.4) * fps) });
  const luaX = interpolate(chegada, [0, 1], [luaX0, luaX1]);
  const dentro = interpolate(luaX, [luaX1, luaX1 + luaR * 2], [1, 0], travar);
  const cone = useAparece(tCone - 0.1);
  const medida = useAparece(tDuas - 0.15);
  const rotulo = useBatida(tDuas + 0.25);
  const fimCone = 2100;
  const k = vertical ? 1.5 : 1;
  const poligono = `${terra.x},${cy - terra.r} ${fimCone},${cy - meiaLargura(fimCone)} ${fimCone},${cy + meiaLargura(fimCone)} ${terra.x},${cy + terra.r}`;

  // Câmera: plano geral (Sol, Terra e Lua) e, na suposição, fecha na Lua.
  const fecha = spring({ frame: frame - tFecha * fps, fps, config: { damping: 200 }, durationInFrames: 24 });
  const proporcao = 2.2;
  const larguraGeral = 1780;
  const larguraFechada = vertical ? 700 : 1000;
  const largura = interpolate(fecha, [0, 1], [larguraGeral, larguraFechada]);
  const centroX = interpolate(fecha, [0, 1], [larguraGeral / 2 - 70, luaX1 + (vertical ? 60 : 90)]);
  const altura = largura / proporcao;
  return (
    <AbsoluteFill style={{ opacity: saida }}>
      <Fundo />
      <Palco largura={largura} altura={altura} x0={centroX - largura / 2} y0={cy - altura / 2}>
        <g opacity={entrada}>
          <line x1={80} y1={cy - 130} x2={terra.x} y2={cy - terra.r} stroke={cores.sol} strokeOpacity={0.35} strokeWidth={3} />
          <line x1={80} y1={cy + 130} x2={terra.x} y2={cy + terra.r} stroke={cores.sol} strokeOpacity={0.35} strokeWidth={3} />
          <polygon points={poligono} fill={cores.sombra} opacity={0.85 * cone} />
          <polygon points={poligono} fill="none" stroke={cores.ouro} strokeWidth={4} strokeDasharray="14 10" opacity={cone * (1 - medida)} />
          <circle cx={80} cy={cy} r={130} fill={cores.sol} style={{ filter: "drop-shadow(0 0 40px rgba(255,207,90,0.8))" }} />
          <circle cx={terra.x} cy={cy} r={terra.r} fill={cores.terra} />
          <text x={80} y={cy + 190} fill={cores.pergaminho} fontFamily={fontes.texto} fontSize={34 * k} textAnchor="middle">Sol</text>
          <text x={terra.x} y={cy + terra.r + 55} fill={cores.pergaminho} fontFamily={fontes.texto} fontSize={34 * k} textAnchor="middle">Terra</text>
          <text x={luaX1} y={cy + luaR + 55} fill={cores.pergaminho} fontFamily={fontes.texto} fontSize={34 * k} textAnchor="middle" opacity={chegada * (1 - fecha)}>
            Lua
          </text>
        </g>
        <g transform={`translate(${luaX - luaR}, ${cy - luaR})`}>
          <Lua raio={luaR} brilho={1 - dentro} />
          <circle cx={luaR} cy={luaR} r={luaR} fill="#7a2e1c" opacity={0.55 * dentro} />
        </g>
        <g opacity={medida}>
          {[-1, 1].map((s) => (
            <circle key={s} cx={luaX1} cy={cy + s * luaR} r={luaR} fill="none" stroke={cores.destaque} strokeWidth={3} strokeDasharray="7 5" />
          ))}
        </g>
        <CirculoCaneta cx={luaX1} cy={cy} rx={luaR * 1.8} ry={luaR * 2.6} em={tDuas} espessura={5} />
        <g transform={`translate(${luaX1 + 85}, ${cy + 16}) scale(${rotulo.escala})`} opacity={rotulo.opacidade}>
          <text fill={cores.destaque} fontFamily={fontes.titulo} fontWeight={600} fontSize={vertical ? 64 : 54} stroke={cores.sombra} strokeWidth={5} paintOrder="stroke">
            2 Luas
          </text>
        </g>
      </Palco>
      <Rotulo texto="Eclipse lunar" opacidade={entrada} />
      <Som nome="subida" em={tCone - 0.6} volume={0.3} />
      <Som nome="zoom" em={tFecha} volume={0.3} />
      <Som nome="caneta" em={tDuas} volume={0.45} />
      <Som nome="batida" em={tDuas + 0.25} volume={0.35} />
    </AbsoluteFill>
  );
};

// 4. Conclusão: três Luas caem e atravessam o diâmetro da Terra. "≈ 3×" bate na tela.
const Conclusao: React.FC<PropsCena> = ({ cena }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { vertical } = useLayout();
  const saida = useSaida(cena.duracao);
  const terra = useEntrada(0);
  const tQueda = quando(cena, 0, "conclusão");
  const tTres = quando(cena, 0, "três vezes");
  const tLarga = quando(cena, 0, "mais larga");
  const R = 300;
  const r = R / 3;
  const cx = vertical ? 590 : 380;
  const cy = vertical ? 340 : 380;
  const quedas = [0, 1, 2].map((i) => tQueda + i * 0.32);
  const tres = useBatida(tTres);
  const marca = interpolate(frame, [tLarga * fps, (tLarga + 0.3) * fps], [0, 1], travar);
  const tx = vertical ? 590 : 1120;
  const ty = vertical ? 960 : 430;
  return (
    <AbsoluteFill style={{ opacity: saida }}>
      <Fundo />
      <Palco largura={vertical ? 1180 : 1500} altura={vertical ? 1200 : 760} comPersonagem={!vertical}>
        <g opacity={terra}>
          <circle cx={cx} cy={cy} r={R} fill={cores.terra} />
          <line x1={cx - R} y1={cy} x2={cx + R} y2={cy} stroke={cores.pergaminho} strokeWidth={4} strokeDasharray="12 10" opacity={0.6} />
          <text x={cx} y={cy + R + 60} fill={cores.pergaminho} fontFamily={fontes.texto} fontSize={44} textAnchor="middle">Terra</text>
        </g>
        {quedas.map((t, i) => {
          const s = spring({ frame: frame - t * fps, fps, config: { damping: 11, stiffness: 140 } });
          const y = interpolate(s, [0, 1], [cy - 1100, cy]);
          const x = cx - R + r + i * 2 * r;
          return (
            <g key={i} opacity={frame >= t * fps ? 1 : 0}>
              <g transform={`translate(${x - r}, ${y - r})`}>
                <Lua raio={r} />
              </g>
              <text x={x} y={y + 22} fill="#1a1424" fontFamily={fontes.titulo} fontWeight={600} fontSize={64} textAnchor="middle">
                {i + 1}
              </text>
            </g>
          );
        })}
        <g transform={`translate(${tx}, ${ty}) scale(${tres.escala})`} opacity={tres.opacidade}>
          <text fill={cores.destaque} fontFamily={fontes.titulo} fontWeight={600} fontSize={vertical ? 280 : 260} textAnchor="middle" stroke={cores.sombra} strokeWidth={8} paintOrder="stroke">
            ≈ 3×
          </text>
        </g>
        <g opacity={marca > 0 ? 1 : 0}>
          <rect x={tx - 230} y={ty + (vertical ? 70 : 60)} width={460 * marca} height={92} fill={cores.destaque} opacity={0.9} rx={8} transform={`rotate(-1.5 ${tx} ${ty + 110})`} />
          <text x={tx} y={ty + (vertical ? 140 : 130)} fill="#1a1424" fontFamily={fontes.titulo} fontWeight={600} fontSize={76} textAnchor="middle">
            mais larga
          </text>
        </g>
      </Palco>
      <Rotulo texto="Quantas Luas cabem na Terra?" opacidade={terra} />
      <PersonagemNoCanto
        soHorizontal
        cena={cena}
        visual={elenco.aristarco}
        poses={[
          { t: 0, valor: "pensando" },
          { t: tTres, valor: "bracosAbertos" },
        ]}
        expressoes={[
          { t: 0, valor: "cetico" },
          { t: tTres, valor: "feliz" },
        ]}
      />
      {quedas.map((t, i) => (
        <Som key={i} nome="pop" em={t + 0.18} volume={0.35} />
      ))}
      <Som nome="impacto" em={tTres} volume={0.45} />
      <Som nome="marca-texto" em={tLarga} volume={0.4} />
    </AbsoluteFill>
  );
};

// Ícone de GPS (seta de navegação), desenhado: sem depender de emoji.
const IconeGps: React.FC<{ tamanho: number }> = ({ tamanho }) => (
  <svg width={tamanho} height={tamanho} viewBox="0 0 100 100">
    <circle cx={50} cy={50} r={48} fill="#2f7de1" />
    <path d="M50 18 L74 78 L50 64 L26 78 Z" fill="#fff" />
  </svg>
);

// 5. Hoje: contador sobe até 3,7; a faixa de Aristarco; a piada do GPS.
const Hoje: React.FC<PropsCena> = ({ cena }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { u, vertical } = useLayout();
  const saida = useSaida(cena.duracao);
  const entrada = useEntrada(0);
  const t37 = quando(cena, 1, "3,7");
  const tPouco = quando(cena, 2, "por pouco");
  const tGps = quando(cena, 3, "GPS");
  const gps = useBatida(tGps);
  return (
    <AbsoluteFill style={{ opacity: saida }}>
      <Fundo />
      <Rotulo texto="Diâmetro da Terra ÷ diâmetro da Lua" opacidade={entrada} />
      <AbsoluteFill
        style={{
          alignItems: "center",
          justifyContent: vertical ? "flex-start" : "center",
          paddingTop: vertical ? 400 * u : 0,
          paddingLeft: vertical ? 0 : 340 * u,
          paddingBottom: vertical ? 0 : 120 * u,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18 * u }}>
          <Etiqueta texto="medido com sondas espaciais" em={0.3} cor="escuro" tamanho={40} giro={-1.5} />
          <Contador
            de={0}
            ate={3.7}
            em={t37 - 0.9}
            duracao={0.9}
            casas={1}
            sufixo="×"
            estilo={{
              fontFamily: fontes.titulo,
              fontWeight: 600,
              fontSize: 270 * u,
              lineHeight: 1,
              color: frame >= t37 * fps ? cores.destaque : cores.pergaminho,
              WebkitTextStroke: `${5 * u}px ${cores.sombra}`,
              paintOrder: "stroke fill",
              textShadow: `${8 * u}px ${10 * u}px 0 rgba(0,0,0,0.35)`,
              opacity: frame >= (t37 - 0.9) * fps ? 1 : 0,
            }}
          />
          <Etiqueta texto="Aristarco: entre 2,5 e 3,2" em={tPouco - 0.2} tamanho={46} giro={2} />
        </div>
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          alignItems: vertical ? "center" : "flex-end",
          justifyContent: "flex-start",
          paddingTop: (vertical ? 875 : 790) * u,
          paddingRight: vertical ? 0 : 110 * u,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 20 * u,
            transform: `scale(${gps.escala}) rotate(2deg)`,
            opacity: gps.opacidade,
            background: "#1b1f2a",
            color: "#fff",
            fontFamily: fontes.texto,
            fontWeight: 600,
            fontSize: 42 * u,
            padding: `${16 * u}px ${30 * u}px ${16 * u}px ${18 * u}px`,
            borderRadius: 60 * u,
            boxShadow: `${6 * u}px ${8 * u}px 0 rgba(0,0,0,0.4)`,
          }}
        >
          <IconeGps tamanho={66 * u} />
          Recalculando rota…
        </div>
      </AbsoluteFill>
      <PersonagemNoCanto
        cena={cena}
        visual={elenco.aristarco}
        poses={[
          { t: 0, valor: "pensando" },
          { t: t37, valor: "surpreso" },
          { t: tPouco, valor: "bracosAbertos" },
          { t: tGps, valor: "apontando" },
        ]}
        expressoes={[
          { t: 0, valor: "cetico" },
          { t: t37, valor: "surpreso" },
          { t: tPouco, valor: "convencido" },
          { t: tGps, valor: "feliz" },
        ]}
      />
      <Som nome="contador" em={t37 - 0.9} volume={0.35} />
      <Som nome="numero" em={t37} volume={0.45} />
      <Som nome="batida" em={tPouco - 0.2} volume={0.3} />
      <Som nome="fiasco" em={tGps} volume={0.45} />
    </AbsoluteFill>
  );
};

// 6. Heresia: o Sol no centro; Cleantes entra apontando; carimbo "impiedade?".
const Heresia: React.FC<PropsCena> = ({ cena }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { u, vertical } = useLayout();
  const saida = useSaida(cena.duracao);
  const tArq = quando(cena, 1, "Arquimedes");
  const tSol = quando(cena, 1, "gira em torno");
  const tSec = quando(cena, 1, "dezoito séculos");
  const tCle = quando(cena, 2, "Cleantes");
  const tImp = quando(cena, 2, "impiedade");
  const tOusada = quando(cena, 0, "mais ousada");
  const orbita = useAparece(tSol - 0.2);
  const s = frame / fps;
  const ang = (frame / fps) * 1.2;
  const entra = spring({ frame: frame - (tCle - 0.5) * fps, fps, config: { damping: 14 } });
  const cleX = interpolate(entra, [0, 1], [vertical ? 1500 : 2200, vertical ? 1130 : 1500]);
  const ox = 960;
  const oy = vertical ? 360 : 300;
  const rx = vertical ? 230 : 280;
  const ry = vertical ? 90 : 110;
  return (
    <AbsoluteFill style={{ opacity: saida }}>
      <Cenario tipo="noite-mar" lua={false}>
        <g opacity={orbita}>
          <ellipse cx={ox} cy={oy} rx={rx} ry={ry} fill="none" stroke={cores.pergaminho} strokeWidth={3} strokeDasharray="10 10" opacity={0.7} />
          <circle cx={ox} cy={oy} r={62} fill={cores.sol} style={{ filter: "drop-shadow(0 0 40px rgba(255,207,90,0.9))" }} />
          <circle cx={ox + Math.cos(ang) * rx} cy={oy + Math.sin(ang) * ry} r={24} fill={cores.terra} />
        </g>
        <Personagem
          visual={elenco.aristarco}
          altura={vertical ? 420 : 600}
          x={vertical ? 800 : 420}
          y={1040}
          olhar={1}
          poses={[
            { t: 0, valor: "explicando" },
            { t: tSol, valor: "apontando" },
            { t: tImp, valor: "surpreso" },
          ]}
          expressoes={[
            { t: 0, valor: "convencido" },
            { t: tSol, valor: "feliz" },
            { t: tImp, valor: "surpreso" },
          ]}
          semente="heresia-a"
        />
        <g opacity={frame >= (tCle - 0.5) * fps ? 1 : 0}>
          <Personagem
            visual={elenco.cleantes}
            altura={vertical ? 420 : 590}
            x={cleX}
            y={1045}
            espelhar
            poses={[{ t: 0, valor: "apontando" }]}
            expressoes={[{ t: 0, valor: "cetico" }]}
            semente="heresia-c"
          />
        </g>
      </Cenario>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: (vertical ? 560 : 260) * u, opacity: s < tSol - 0.25 ? 1 : 0 }}>
        <Etiqueta texto="a ideia MAIS ousada" em={tOusada} cor="caneta" tamanho={vertical ? 60 : 64} giro={-3} />
      </AbsoluteFill>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: (vertical ? 860 : 470) * u, opacity: s < tCle - 0.5 ? 1 : 0 }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 22 * u }}>
          <Etiqueta texto="segundo Arquimedes" em={tArq} cor="escuro" tamanho={vertical ? 38 : 36} giro={-2} />
          <Etiqueta texto="≈ 18 séculos antes de Copérnico" em={tSec} tamanho={vertical ? 40 : 46} giro={1.5} />
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: (vertical ? 900 : 520) * u }}>
        <Carimbo texto="Impiedade?" em={tImp} giro={-11} />
      </AbsoluteFill>
      <Som nome="batida" em={tOusada} volume={0.3} />
      <Som nome="brilho" em={tSol - 0.2} volume={0.3} />
      <Som nome="batida" em={tSec} volume={0.3} />
      <Som nome="whoosh" em={tCle - 0.5} volume={0.35} />
      <Som nome="carimbo" em={tImp} volume={0.5} />
    </AbsoluteFill>
  );
};

// Ícone de compartilhar (três nós ligados).
const IconeCompartilhar: React.FC<{ tamanho: number; cor: string }> = ({ tamanho, cor }) => (
  <svg width={tamanho} height={tamanho} viewBox="0 0 100 100">
    <line x1={72} y1={22} x2={28} y2={50} stroke={cor} strokeWidth={9} />
    <line x1={28} y1={50} x2={72} y2={78} stroke={cor} strokeWidth={9} />
    {[
      [72, 22],
      [28, 50],
      [72, 78],
    ].map(([x, y]) => (
      <circle key={`${x}-${y}`} cx={x} cy={y} r={15} fill={cor} />
    ))}
  </svg>
);

// 7. Chamada: "Lua" sendo digitado no comentário; compartilha; Aristarco se despede.
const Chamada: React.FC<PropsCena> = ({ cena }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { u, vertical } = useLayout();
  const saida = useSaida(cena.duracao);
  const tParte = quando(cena, 0, "parte dois");
  const tCaixa = inicioFrase(cena, 1) - 0.1;
  const tLua = quando(cena, 1, "Lua");
  const tComp = quando(cena, 1, "compartilha");
  const tAte = inicioFrase(cena, 2);
  const caixa = useBatida(tCaixa);
  const s = frame / fps;
  const letras = s < tLua ? 0 : Math.min(3, Math.floor((s - tLua) / 0.1) + 1);
  const enviado = s > tLua + 0.65;
  const cursor = Math.floor(frame / 12) % 2 === 0 && !enviado;
  return (
    <AbsoluteFill style={{ opacity: saida }}>
      <Cenario tipo="crepusculo" lua={false}>
        <Personagem
          visual={elenco.aristarco}
          altura={vertical ? 440 : 660}
          x={vertical ? 960 : 470}
          y={1050}
          olhar={1}
          poses={[
            { t: 0, valor: "explicando" },
            { t: tLua, valor: "apontando" },
            { t: tAte, valor: "acenando" },
          ]}
          expressoes={[
            { t: 0, valor: "convencido" },
            { t: tLua, valor: "feliz" },
          ]}
          semente="chamada"
        />
      </Cenario>
      <AbsoluteFill
        style={{
          alignItems: vertical ? "center" : "flex-end",
          justifyContent: "flex-start",
          paddingTop: (vertical ? 260 : 150) * u,
          paddingRight: vertical ? 0 : 140 * u,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", alignItems: vertical ? "center" : "flex-end", gap: 34 * u, width: (vertical ? 900 : 900) * u }}>
          <Etiqueta
            em={tParte}
            cor="escuro"
            tamanho={48}
            giro={-2}
            texto={
              <span style={{ display: "inline-flex", alignItems: "center", gap: 16 * u }}>
                <svg width={52 * u} height={52 * u} viewBox="0 0 100 100">
                  <circle cx={50} cy={50} r={40} fill={cores.sol} />
                </svg>
                Parte 2: a treta do Sol
              </span>
            }
          />
          {/* caixa de comentário */}
          <div
            style={{
              transform: `scale(${caixa.escala})`,
              opacity: caixa.opacidade,
              background: "#fff",
              borderRadius: 22 * u,
              padding: `${26 * u}px ${30 * u}px`,
              width: 820 * u,
              boxShadow: `${10 * u}px ${12 * u}px 0 rgba(0,0,0,0.35)`,
              display: "flex",
              alignItems: "center",
              gap: 24 * u,
            }}
          >
            <div style={{ width: 84 * u, height: 84 * u, borderRadius: "50%", background: cores.ouro, flexShrink: 0 }} />
            <div style={{ flex: 1, fontFamily: fontes.texto, fontSize: 52 * u, color: letras ? "#111" : "#9a9a9a", fontWeight: letras ? 600 : 400 }}>
              {letras ? "Lua".slice(0, letras) : "Adicione um comentário…"}
              {cursor && letras ? <span style={{ color: "#2f7de1" }}>|</span> : null}
            </div>
            <div
              style={{
                fontFamily: fontes.texto,
                fontWeight: 600,
                fontSize: 34 * u,
                color: "#fff",
                background: enviado ? "#2f7de1" : "#c9ccd3",
                borderRadius: 40 * u,
                padding: `${14 * u}px ${24 * u}px`,
                transform: `scale(${enviado ? 1 : 0.96})`,
              }}
            >
              Comentar
            </div>
          </div>
          <Etiqueta
            em={tComp}
            tamanho={54}
            giro={2.5}
            texto={
              <span style={{ display: "inline-flex", alignItems: "center", gap: 16 * u }}>
                <IconeCompartilhar tamanho={56 * u} cor="#1a1424" />
                Compartilha!
              </span>
            }
          />
        </div>
      </AbsoluteFill>
      <Som nome="batida" em={tParte} volume={0.3} />
      <Som nome="pop" em={tCaixa} volume={0.35} />
      <Som nome="digitar" em={tLua} volume={0.45} />
      <Som nome="festa" em={tLua + 0.65} volume={0.4} />
      <Som nome="batida" em={tComp} volume={0.32} />
    </AbsoluteFill>
  );
};

export const cenas: Record<string, React.FC<PropsCena>> = { Gancho, Apresentacao, Eclipse, Conclusao, Hoje, Heresia, Chamada };

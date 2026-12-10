// Short "dopaminérgico" do Aristarco (~1 min, 9:16). Mesmo conteúdo e fontes do piloto 2.0:
// Aristarco, hipótese 5 e prop. 17 (Heath 1913, pp. 353 e 409); NASA (12.742 / 3.474,8 ≈ 3,67);
// Arquimedes, Contador de Areia 1; Plutarco, De facie 6 (923A).
// Regra do short: uma virada visual ou sonora a cada 3-4 s, "soco" de câmera nas palavras de impacto,
// e o fim volta para a noite do gancho, para o vídeo emendar em loop.
import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Cenario } from "../../marca/Cenario";
import { Fundo, Lua, useEntrada, useSaida } from "../../marca/componentes";
import { Carimbo, ContagemRegressiva, Etiqueta, Figurinha, Som, Soco, useBatida } from "../../marca/efeitos";
import { IconeCompartilhar, IconeGps, IconeTrofeu } from "../../marca/icones";
import { PersonagemNoCanto, Palco, Rotulo, useAparece } from "../../marca/palco";
import { elenco, Personagem } from "../../marca/Personagem";
import { cores, fontes, useLayout } from "../../marca/tema";
import { inicioFrase, quando, type PropsCena } from "../../tipos";
import { cenas as piloto } from "../aristarco-lua-piloto/cenas";

const travar = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// Some a partir de um instante (s): para tirar uma etiqueta da frente quando outra coisa entra.
const Ate: React.FC<{ t: number; children: React.ReactNode }> = ({ t, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return <AbsoluteFill style={{ opacity: frame < t * fps ? 1 : 0 }}>{children}</AbsoluteFill>;
};

// 1. Gancho: o do piloto (as duas primeiras frases são idênticas), com socos de câmera
// e a promessa "em um minuto você vai entender como".
const Gancho: React.FC<PropsCena> = (p) => {
  const { u, vertical } = useLayout();
  const tMinuto = quando(p.cena, 2, "um minuto");
  return (
    <Soco tempos={[quando(p.cena, 0, "a Lua"), quando(p.cena, 0, "uma sombra"), quando(p.cena, 1, "Wi-Fi"), tMinuto]}>
      <piloto.Gancho {...p} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: (vertical ? 1030 : 740) * u }}>
        <Etiqueta texto="Em 1 minuto." em={tMinuto} cor="caneta" tamanho={60} giro={-3} />
      </AbsoluteFill>
      <Som nome="relogio" em={tMinuto} volume={0.25} />
    </Soco>
  );
};

// 2. Quem: placa batendo, crachá da "profissão", carimbo e figurinhas.
const Quem: React.FC<PropsCena> = ({ cena }) => {
  const { u, vertical } = useLayout();
  const saida = useSaida(cena.duracao);
  const tNome = quando(cena, 0, "Aristarco");
  const placa = useBatida(tNome);
  const tProf = inicioFrase(cena, 1);
  const tCeu = quando(cena, 1, "olhar pro céu");
  const tTrab = quando(cena, 1, "trabalho");
  return (
    <Soco tempos={[tNome, tTrab]}>
      <AbsoluteFill style={{ opacity: saida }}>
        <Cenario tipo="crepusculo" lua={false}>
          <Personagem
            visual={elenco.aristarco}
            altura={vertical ? 500 : 700}
            x={vertical ? 960 : 600}
            y={1050}
            poses={[
              { t: 0, valor: "acenando" },
              { t: tCeu, valor: "apontando" },
              { t: tTrab, valor: "bracosAbertos" },
            ]}
            expressoes={[
              { t: 0, valor: "feliz" },
              { t: tCeu, valor: "convencido" },
            ]}
            semente="quem"
          />
        </Cenario>
        <AbsoluteFill
          style={{
            alignItems: vertical ? "center" : "flex-start",
            justifyContent: vertical ? "flex-start" : "flex-end",
            paddingLeft: vertical ? 0 : 1000 * u,
            paddingTop: vertical ? 530 * u : 0,
            paddingBottom: vertical ? 0 : 250 * u,
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", alignItems: vertical ? "center" : "flex-start", gap: 26 * u }}>
            <div
              style={{
                transform: `scale(${placa.escala}) rotate(-1.5deg)`,
                opacity: placa.opacidade,
                background: "rgba(10, 8, 24, 0.88)",
                borderLeft: `${10 * u}px solid ${cores.ouro}`,
                padding: `${20 * u}px ${36 * u}px`,
                borderRadius: 10 * u,
                boxShadow: `${8 * u}px ${10 * u}px 0 rgba(0,0,0,0.35)`,
              }}
            >
              <div style={{ fontFamily: fontes.titulo, fontWeight: 600, fontSize: 100 * u, color: cores.pergaminho, lineHeight: 1 }}>Aristarco</div>
              <div style={{ fontFamily: fontes.texto, fontSize: 42 * u, color: cores.ouro, marginTop: 8 * u }}>de Samos</div>
            </div>
            <Etiqueta texto={<>Profissão: olhar pro céu</>} em={tProf} tamanho={48} giro={2} />
            <Carimbo texto="Trabalho?" em={tTrab} giro={-9} />
          </div>
        </AbsoluteFill>
        <Figurinha tipo="estrela" em={tCeu} x={vertical ? 170 : 1500} y={vertical ? 580 : 200} tamanho={110} giro={-12} />
        <Figurinha tipo="lua" em={tCeu + 0.3} x={vertical ? 900 : 1780} y={vertical ? 1000 : 330} tamanho={100} giro={10} />
        <Som nome="batida" em={tNome} volume={0.4} />
        <Som nome="swipe" em={tProf} volume={0.35} />
        <Som nome="faisca" em={tCeu} volume={0.35} />
        <Som nome="carimbo" em={tTrab} volume={0.45} />
      </AbsoluteFill>
    </Soco>
  );
};

// 3. Eclipse: o do piloto (câmera fecha na Lua, caneta, "2 Luas") + "Repara!" e socos.
const Eclipse: React.FC<PropsCena> = (p) => {
  const { cena } = p;
  const { u, vertical } = useLayout();
  const tRepara = quando(cena, 0, "repara");
  const tDuas = quando(cena, 2, "duas Luas");
  return (
    <Soco tempos={[tRepara, tDuas + 0.25]}>
      <piloto.Eclipse {...p} />
      <Ate t={inicioFrase(cena, 1)}>
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: (vertical ? 420 : 160) * u }}>
          <Etiqueta texto="Repara!" em={tRepara} cor="caneta" tamanho={72} giro={-4} />
        </AbsoluteFill>
      </Ate>
      <Ate t={inicioFrase(cena, 2)}>
        <Figurinha tipo="exclamacao" em={quando(cena, 1, "cai em cima")} x={vertical ? 860 : 1600} y={vertical ? 520 : 260} tamanho={100} giro={8} />
      </Ate>
      <Som nome="alerta" em={tRepara} volume={0.35} />
      <Som nome="faisca" em={quando(cena, 1, "cai em cima")} volume={0.3} />
    </Soco>
  );
};

// 4. Conta: o cone afina, a Terra "cresce", três Luas atravessam o diâmetro, "≈ 3×".
const Conta: React.FC<PropsCena> = ({ cena }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { u, vertical } = useLayout();
  const saida = useSaida(cena.duracao);
  const entrada = useEntrada(0);
  const tAfina = quando(cena, 0, "afina");
  const tMaior = quando(cena, 0, "ainda maior");
  const tGeo = quando(cena, 1, "geometria");
  const tTres = quando(cena, 1, "três vezes");
  const tLarga = quando(cena, 1, "mais larga");
  const R = 300;
  const r = R / 3;
  const cx = vertical ? 590 : 380;
  const cy = vertical ? 340 : 380;
  const cresce = spring({ frame: frame - tMaior * fps, fps, config: { damping: 8, stiffness: 180 } });
  const escalaTerra = interpolate(cresce, [0, 1], [0.82, 1]);
  const cone = interpolate(frame, [tAfina * fps, (tAfina + 0.6) * fps], [0, 1], travar);
  const someCone = interpolate(frame, [(tGeo - 0.4) * fps, tGeo * fps], [1, 0], travar);
  const quedas = [0, 1, 2].map((i) => tGeo + 0.2 + i * 0.3);
  const tres = useBatida(tTres);
  const marca = interpolate(frame, [tLarga * fps, (tLarga + 0.3) * fps], [0, 1], travar);
  const tx = vertical ? 590 : 1120;
  const ty = vertical ? 960 : 430;
  // cone de sombra que afina a partir da Terra (desenhado no sentido da leitura)
  const coneX0 = cx + R * 0.82;
  const coneX1 = vertical ? 1150 : 1450;
  return (
    <Soco tempos={[tMaior, tTres]}>
      <AbsoluteFill style={{ opacity: saida }}>
        <Fundo />
        <Palco largura={vertical ? 1180 : 1500} altura={vertical ? 1200 : 760} comPersonagem={!vertical}>
          <g opacity={cone * someCone}>
            <polygon
              points={`${coneX0},${cy - R * 0.8} ${coneX0 + (coneX1 - coneX0) * cone},${cy - R * 0.8 + R * 0.5 * cone} ${coneX0 + (coneX1 - coneX0) * cone},${cy + R * 0.8 - R * 0.5 * cone} ${coneX0},${cy + R * 0.8}`}
              fill={cores.sombra}
              stroke={cores.ouro}
              strokeWidth={4}
              strokeDasharray="12 9"
            />
            <text x={(coneX0 + coneX1) / 2} y={cy + 12} fill={cores.destaque} fontFamily={fontes.titulo} fontWeight={600} fontSize={56} textAnchor="middle">
              afina →
            </text>
          </g>
          <g opacity={entrada} transform={`translate(${cx} ${cy}) scale(${frame >= tMaior * fps ? escalaTerra : 0.82}) translate(${-cx} ${-cy})`}>
            <circle cx={cx} cy={cy} r={R} fill={cores.terra} />
            <line x1={cx - R} y1={cy} x2={cx + R} y2={cy} stroke={cores.pergaminho} strokeWidth={4} strokeDasharray="12 10" opacity={0.6} />
            <text x={cx} y={cy + R + 60} fill={cores.pergaminho} fontFamily={fontes.texto} fontSize={44} textAnchor="middle">
              Terra
            </text>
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
        <Rotulo texto="Quantas Luas cabem na Terra?" opacidade={entrada} />
        <Ate t={tGeo}>
          <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: (vertical ? 880 : 760) * u }}>
            <Etiqueta texto="ainda maior!" em={tMaior} tamanho={56} giro={-3} />
          </AbsoluteFill>
        </Ate>
        <PersonagemNoCanto
          soHorizontal
          cena={cena}
          visual={elenco.aristarco}
          poses={[
            { t: 0, valor: "explicando" },
            { t: tTres, valor: "bracosAbertos" },
          ]}
          expressoes={[
            { t: 0, valor: "convencido" },
            { t: tTres, valor: "feliz" },
          ]}
        />
        <Som nome="swipe" em={tAfina} volume={0.35} />
        <Som nome="batida" em={tMaior} volume={0.4} />
        {quedas.map((t, i) => (
          <Som key={i} nome="pop" em={t + 0.18} volume={0.35} />
        ))}
        <Som nome="impacto" em={tTres} volume={0.45} />
        <Som nome="marca-texto" em={tLarga} volume={0.4} />
      </AbsoluteFill>
    </Soco>
  );
};

// 5. Chute: contagem regressiva, "3,7×" com tambor, faixa de Aristarco, piada do GPS.
const Chute: React.FC<PropsCena> = ({ cena }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { u, vertical } = useLayout();
  const saida = useSaida(cena.duracao);
  const tChuta = quando(cena, 0, "chuta");
  const tConta = quando(cena, 0, "quanto");
  const t37 = inicioFrase(cena, 1);
  const tPouco = inicioFrase(cena, 2);
  const tGps = quando(cena, 3, "GPS");
  const numero = useBatida(t37);
  const gps = useBatida(tGps);
  return (
    <Soco tempos={[tChuta, t37, tGps]} forca={0.07}>
      <AbsoluteFill style={{ opacity: saida }}>
        <Fundo />
        {/* fase 1: chuta aí + contagem */}
        <Ate t={t37}>
          <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: (vertical ? 330 : 150) * u }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 40 * u }}>
              <Etiqueta texto="Chuta aí!" em={tChuta} cor="caneta" tamanho={84} giro={-4} />
              <Etiqueta texto="Terra ÷ Lua, medido com sondas" em={tConta} cor="escuro" tamanho={40} giro={1.5} />
              <ContagemRegressiva de={tConta} ate={t37} tamanho={vertical ? 260 : 220} />
            </div>
          </AbsoluteFill>
          <Figurinha tipo="interrogacao" em={tConta + 0.2} x={vertical ? 180 : 560} y={vertical ? 900 : 640} tamanho={110} giro={-10} />
          <Figurinha tipo="interrogacao" em={tConta + 0.5} x={vertical ? 900 : 1380} y={vertical ? 1000 : 680} tamanho={90} giro={12} />
        </Ate>
        {/* fase 2: a resposta */}
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: (vertical ? 420 : 180) * u, opacity: frame >= t37 * fps ? 1 : 0 }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 24 * u }}>
            <div
              style={{
                transform: `scale(${numero.escala}) rotate(-2deg)`,
                fontFamily: fontes.titulo,
                fontWeight: 600,
                fontSize: 300 * u,
                lineHeight: 1,
                color: cores.destaque,
                WebkitTextStroke: `${6 * u}px ${cores.sombra}`,
                paintOrder: "stroke fill",
                textShadow: `${10 * u}px ${12 * u}px 0 rgba(0,0,0,0.35)`,
              }}
            >
              3,7×
            </div>
            <Etiqueta texto="Aristarco: entre 2,5 e 3,2" em={tPouco} tamanho={46} giro={2} />
          </div>
        </AbsoluteFill>
        <AbsoluteFill style={{ alignItems: vertical ? "center" : "flex-end", justifyContent: "flex-start", paddingTop: (vertical ? 880 : 790) * u, paddingRight: vertical ? 0 : 110 * u }}>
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
        <Som nome="alerta" em={tChuta} volume={0.35} />
        <Som nome="relogio" em={tConta} volume={0.3} />
        <Som nome="tambor" em={t37 - 0.05} volume={0.45} />
        <Som nome="acerto" em={t37 + 0.15} volume={0.35} />
        <Som nome="batida" em={tPouco} volume={0.3} />
        <Som nome="fiasco" em={tGps} volume={0.45} />
      </AbsoluteFill>
    </Soco>
  );
};

// 6. Heresia: órbita, "18 séculos", troféu do "prêmio", Cleantes apontando e o carimbo.
const Heresia: React.FC<PropsCena> = ({ cena }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { u, vertical } = useLayout();
  const saida = useSaida(cena.duracao);
  const tArq = quando(cena, 0, "Arquimedes");
  const tSol = quando(cena, 0, "gira em torno");
  const tSec = quando(cena, 0, "dezoito séculos");
  const tPremio = inicioFrase(cena, 1);
  const tCle = quando(cena, 2, "Cleantes");
  const tImp = quando(cena, 2, "impiedade");
  const tSpoiler = inicioFrase(cena, 3);
  const tIntencao = inicioFrase(cena, 4);
  const orbita = useAparece(tSol - 0.2);
  const trofeu = useBatida(tPremio);
  const ang = (frame / fps) * 1.4;
  const entra = spring({ frame: frame - (tCle - 0.4) * fps, fps, config: { damping: 14 } });
  const cleX = interpolate(entra, [0, 1], [vertical ? 1500 : 2200, vertical ? 1130 : 1500]);
  const s = frame / fps;
  const ox = 960;
  const oy = vertical ? 360 : 300;
  const rx = vertical ? 230 : 280;
  const ry = vertical ? 90 : 110;
  return (
    <Soco tempos={[tSol, tPremio, tImp, tIntencao]}>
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
              { t: tPremio, valor: "bracosAbertos" },
              { t: tImp, valor: "surpreso" },
              { t: tSpoiler, valor: "pensando" },
              { t: tIntencao, valor: "bracosAbertos" },
            ]}
            expressoes={[
              { t: 0, valor: "convencido" },
              { t: tPremio, valor: "feliz" },
              { t: tImp, valor: "surpreso" },
              { t: tSpoiler, valor: "cetico" },
              { t: tIntencao, valor: "convencido" },
            ]}
            semente="heresia-a"
          />
          <g opacity={s >= tCle - 0.4 ? 1 : 0}>
            <Personagem visual={elenco.cleantes} altura={vertical ? 420 : 590} x={cleX} y={1045} espelhar poses={[{ t: 0, valor: "apontando" }]} expressoes={[{ t: 0, valor: "cetico" }]} semente="heresia-c" />
          </g>
        </Cenario>
        <Ate t={tPremio}>
          <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: (vertical ? 860 : 470) * u }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 22 * u }}>
              <Etiqueta texto="segundo Arquimedes" em={tArq} cor="escuro" tamanho={vertical ? 40 : 36} giro={-2} />
              <Etiqueta texto="≈ 18 séculos antes de Copérnico" em={tSec} tamanho={vertical ? 42 : 46} giro={1.5} />
            </div>
          </AbsoluteFill>
        </Ate>
        <Ate t={tCle - 0.3}>
          <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: (vertical ? 780 : 420) * u }}>
            <div style={{ transform: `scale(${trofeu.escala}) rotate(-6deg)`, opacity: trofeu.opacidade, display: "flex", flexDirection: "column", alignItems: "center" }}>
              <IconeTrofeu tamanho={(vertical ? 220 : 180) * u} />
              <Etiqueta texto="O prêmio?" em={tPremio} cor="escuro" tamanho={52} giro={3} />
            </div>
          </AbsoluteFill>
        </Ate>
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: (vertical ? 820 : 440) * u }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 30 * u }}>
            <Carimbo texto="Impiedade?" em={tImp} giro={-11} />
            <Etiqueta texto="Spoiler: nenhum registro de processo" em={tSpoiler} cor="escuro" tamanho={vertical ? 38 : 40} giro={2} />
          </div>
        </AbsoluteFill>
        <Figurinha tipo="exclamacao" em={tIntencao} x={vertical ? 900 : 1700} y={vertical ? 560 : 300} tamanho={100} giro={10} />
        <Som nome="brilho" em={tSol - 0.2} volume={0.3} />
        <Som nome="batida" em={tSec} volume={0.3} />
        <Som nome="ding" em={tPremio} volume={0.4} />
        <Som nome="whoosh" em={tCle - 0.4} volume={0.35} />
        <Som nome="carimbo" em={tImp} volume={0.5} />
        <Som nome="glitch" em={tSpoiler} volume={0.35} />
        <Som nome="faisca" em={tIntencao} volume={0.3} />
      </AbsoluteFill>
    </Soco>
  );
};

// 7. Chamada: comentário "Lua", "manda pra quem duvida" e, no fim, volta para a noite do gancho (loop).
const Chamada: React.FC<PropsCena> = ({ cena }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { u, vertical } = useLayout();
  const tParte = quando(cena, 0, "parte dois");
  const tCaixa = inicioFrase(cena, 1) - 0.1;
  const tLua = quando(cena, 1, "Lua");
  const tManda = quando(cena, 1, "manda");
  const tLoop = inicioFrase(cena, 2);
  const caixa = useBatida(tCaixa);
  const s = frame / fps;
  const letras = s < tLua ? 0 : Math.min(3, Math.floor((s - tLua) / 0.08) + 1);
  const enviado = s > tLua + 0.5;
  const cursor = Math.floor(frame / 12) % 2 === 0 && !enviado;
  // volta para a noite do gancho: o último quadro "emenda" no primeiro
  const volta = interpolate(frame, [(tLoop - 0.1) * fps, (tLoop + 0.35) * fps], [0, 1], travar);
  return (
    <Soco tempos={[tParte, tLua, tManda]}>
      <AbsoluteFill>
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
              { t: tManda, valor: "acenando" },
            ]}
            expressoes={[
              { t: 0, valor: "convencido" },
              { t: tLua, valor: "feliz" },
            ]}
            semente="chamada"
          />
        </Cenario>
        <AbsoluteFill style={{ alignItems: vertical ? "center" : "flex-end", justifyContent: "flex-start", paddingTop: (vertical ? 260 : 150) * u, paddingRight: vertical ? 0 : 140 * u }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: vertical ? "center" : "flex-end", gap: 34 * u, width: 900 * u }}>
            <Etiqueta
              em={tParte}
              cor="escuro"
              tamanho={50}
              giro={-2}
              texto={
                <span style={{ display: "inline-flex", alignItems: "center", gap: 16 * u }}>
                  <svg width={54 * u} height={54 * u} viewBox="0 0 100 100">
                    <circle cx={50} cy={50} r={40} fill={cores.sol} />
                  </svg>
                  Parte 2: a treta do Sol
                </span>
              }
            />
            <div
              style={{
                transform: `scale(${caixa.escala})`,
                opacity: caixa.opacidade,
                background: "#fff",
                borderRadius: 22 * u,
                padding: `${26 * u}px ${30 * u}px`,
                width: 840 * u,
                boxShadow: `${10 * u}px ${12 * u}px 0 rgba(0,0,0,0.35)`,
                display: "flex",
                alignItems: "center",
                gap: 24 * u,
              }}
            >
              <div style={{ width: 84 * u, height: 84 * u, borderRadius: "50%", background: cores.ouro, flexShrink: 0 }} />
              <div style={{ flex: 1, fontFamily: fontes.texto, fontSize: 56 * u, color: letras ? "#111" : "#9a9a9a", fontWeight: letras ? 600 : 400 }}>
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
                }}
              >
                Comentar
              </div>
            </div>
            <Etiqueta
              em={tManda}
              tamanho={52}
              giro={2.5}
              texto={
                <span style={{ display: "inline-flex", alignItems: "center", gap: 16 * u }}>
                  <IconeCompartilhar tamanho={56 * u} cor="#1a1424" />
                  Manda pra quem duvida!
                </span>
              }
            />
          </div>
        </AbsoluteFill>
        <Figurinha tipo="lua" em={tLua + 0.5} x={vertical ? 160 : 900} y={vertical ? 860 : 520} tamanho={110} giro={-12} />
        <Figurinha tipo="estrela" em={tLua + 0.7} x={vertical ? 930 : 1820} y={vertical ? 230 : 120} tamanho={90} giro={14} />
        {/* loop: a noite do gancho, igual ao primeiro quadro do vídeo */}
        <AbsoluteFill style={{ opacity: volta }}>
          <AbsoluteFill style={{ transform: "scale(1.04)" }}>
            <Cenario tipo="noite-mar">
              <Personagem
                visual={elenco.aristarco}
                altura={vertical ? 380 : 460}
                x={vertical ? 960 : 260}
                y={1010}
                olhar={1}
                poses={[{ t: 0, valor: "pensando" }]}
                expressoes={[{ t: 0, valor: "cetico" }]}
                semente="gancho"
              />
            </Cenario>
          </AbsoluteFill>
          <AbsoluteFill style={{ background: "rgba(5, 7, 15, 0.38)" }} />
        </AbsoluteFill>
        <Som nome="batida" em={tParte} volume={0.3} />
        <Som nome="pop" em={tCaixa} volume={0.35} />
        <Som nome="digitar" em={tLua} volume={0.45} />
        <Som nome="festa" em={tLua + 0.5} volume={0.4} />
        <Som nome="swipe" em={tManda} volume={0.35} />
        <Som nome="subida" em={tLoop - 0.3} volume={0.3} />
      </AbsoluteFill>
    </Soco>
  );
};

export const cenas: Record<string, React.FC<PropsCena>> = { Gancho, Quem, Eclipse, Conta, Chute, Heresia, Chamada };

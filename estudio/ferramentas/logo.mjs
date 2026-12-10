// Identidade do canal "Doses de Saber": avatar, banner do YouTube, peças do TikTok e logotipo.
// Gera SVG (texto convertido em curvas, abre em qualquer programa) e PNG (resvg, sem navegador).
//
//   npm run logo                  → marca/*.svg e marca/*.png
//   npm run logo -- --guia        → também a prévia das áreas visíveis do banner
//   npm run logo -- --saida <dir> → copia o resultado para outra pasta
//
// Platão segue o retrato de Silânion (séc. IV a.C., conhecido por cópias romanas, ex. Museus
// Capitolinos MC 1377): rosto largo, cabelo ondulado penteado para a frente, testa franzida,
// barba cheia e ondulada. Roupa: quíton claro e himátio sobre o ombro esquerdo, com barra.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import opentype from "opentype.js";
import { Resvg } from "@resvg/resvg-js";

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const saidaExtra = args.includes("--saida")
  ? args[args.indexOf("--saida") + 1]
  : null;
const comGuia = args.includes("--guia");
const pastaMarca = path.join(raiz, "marca");

// ---------- paleta (tema.ts + cores próprias do Platão) ----------
const cor = {
  noite: "#0e1130",
  noiteClara: "#26224f",
  violeta: "#3b2c63",
  pergaminho: "#ecdcb4",
  ouro: "#d9a441",
  destaque: "#ffd23f",
  caneta: "#e8343a",
  sombra: "#05070f",
  // Platão
  pele: "#dba57d",
  cabelo: "#5b4b41",
  cabeloSombra: "#43362e",
  grisalho: "#a39a91",
  bigode: "#66564a",
  quiton: "#efe6d2",
  himatio: "#b8432f", // vermelho de garança (Rubia tinctorum), corante de lã na Antiguidade (Plínio, HN XIX, 47)
  barra: "#e2b04a",
  boca: "#4a241d",
  labio: "#a5594b",
};

const sombrear = (hex, f) => {
  const n = parseInt(hex.slice(1), 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) =>
    Math.max(0, Math.min(255, Math.round(v * f))),
  );
  return `#${c.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
};

// ---------- fontes: texto vira curva ----------
const carregarFonte = (arquivo) => {
  const b = fs.readFileSync(path.join(raiz, "public/fontes", arquivo));
  return opentype.parse(
    b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength),
  );
};
const fonte = {
  titulo: carregarFonte("eb-garamond-latin-800-normal.woff"),
  rotulo: carregarFonte("inter-latin-800-normal.woff"),
  texto: carregarFonte("inter-latin-700-normal.woff"),
};

// Mede e desenha uma linha de texto. tracking em fração do corpo (0.05 = 5%).
const texto = (
  f,
  str,
  tam,
  { x = 0, y = 0, ancora = "start", tracking = 0 } = {},
) => {
  const glifos = [...str].map((c) => f.charToGlyph(c)); // sem ligaduras: só maiúsculas e rótulos
  const k = tam / f.unitsPerEm;
  const pos = [];
  let w = 0;
  glifos.forEach((g, i) => {
    pos.push(w);
    w += g.advanceWidth * k;
    if (i < glifos.length - 1)
      w += f.getKerningValue(g, glifos[i + 1]) * k + tracking * tam;
  });
  const x0 = ancora === "middle" ? x - w / 2 : ancora === "end" ? x - w : x;
  const d = glifos
    .map((g, i) => g.getPath(x0 + pos[i], y, tam).toPathData(1))
    .join("");
  return { d, largura: w, x0 };
};

// ---------- utilidades de desenho ----------
let semente = 7;
const aleatorio = () => {
  semente = (semente * 16807) % 2147483647;
  return (semente - 1) / 2147483646;
};

// Contorno ondulado: liga os pontos com curvas que estufam para fora (mechas de cabelo/barba).
const ondulado = (pts, amp, fechar = false) => {
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  const n = fechar ? pts.length : pts.length - 1;
  for (let i = 0; i < n; i++) {
    const [ax, ay] = pts[i];
    const [bx, by] = pts[(i + 1) % pts.length];
    const mx = (ax + bx) / 2;
    const my = (ay + by) / 2;
    const len = Math.hypot(bx - ax, by - ay) || 1;
    // normal à esquerda do sentido do percurso
    const nx = (by - ay) / len;
    const ny = -(bx - ax) / len;
    const a = typeof amp === "function" ? amp(i) : amp;
    d += ` Q${(mx + nx * a).toFixed(1)} ${(my + ny * a).toFixed(1)} ${bx} ${by}`;
  }
  return fechar ? d + "Z" : d;
};

// Amostra uma curva cúbica em n pontos.
const cubica = (p0, p1, p2, p3, n) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    const u = 1 - t;
    return [
      +(
        u * u * u * p0[0] +
        3 * u * u * t * p1[0] +
        3 * u * t * t * p2[0] +
        t * t * t * p3[0]
      ).toFixed(1),
      +(
        u * u * u * p0[1] +
        3 * u * u * t * p1[1] +
        3 * u * t * t * p2[1] +
        t * t * t * p3[1]
      ).toFixed(1),
    ];
  });

// ---------- Platão (busto, caixa 1000 × 1000, base cortada em y = 1000) ----------
// expressao: "cetico" (sobrancelha erguida, meio sorriso) ou "serio".
const platao = ({ expressao = "cetico", id = "p" } = {}) => {
  semente = 11;
  const pele = cor.pele;
  const peleSombra = sombrear(pele, 0.84);
  const peleFunda = sombrear(pele, 0.72);
  const cetico = expressao === "cetico";
  const quitonSombra = sombrear(cor.quiton, 0.84);
  const himSombra = sombrear(cor.himatio, 0.78);

  // rosto largo (o nome "Plátōn" viria da largura do corpo ou da testa: Diógenes Laércio 3.4)
  const rosto =
    "M348 392 C346 262 408 216 500 216 C592 216 654 262 652 392 C650 498 604 590 500 596 C396 590 350 498 348 392Z";

  // cabelo: massa de trás só até as orelhas (nada de capuz)
  const cabeloTras =
    "M326 452 C296 322 342 168 500 154 C658 168 704 322 674 452 C664 472 642 472 632 452 L368 452 C358 472 336 472 326 452Z";

  // franja: mechas onduladas penteadas para a frente, mais baixas nas têmporas
  const xs = [630, 592, 552, 510, 468, 428, 388, 370];
  const franjaPts = xs.map((x) => [
    x,
    +(272 + ((x - 500) / 130) ** 2 * 26).toFixed(1),
  ]);
  let franja = "";
  for (let i = 0; i < franjaPts.length - 1; i++) {
    const [ax, ay] = franjaPts[i];
    const [bx, by] = franjaPts[i + 1];
    // cada mecha desce e enrola para a esquerda do espectador
    franja += ` Q${(ax + bx) / 2 - 10} ${Math.max(ay, by) + 26} ${bx} ${by}`;
  }
  const contornoTopo = ondulado(
    [
      [338, 420],
      [318, 360],
      [318, 296],
      [342, 236],
      [384, 192],
      [440, 166],
      [500, 158],
      [560, 166],
      [616, 192],
      [658, 236],
      [682, 296],
      [682, 360],
      [662, 420],
    ],
    -13,
  );
  const cabeloFrente = `${contornoTopo} L644 412 C648 370 646 330 ${franjaPts[0][0]} ${franjaPts[0][1]}${franja} C352 330 352 370 356 412Z`;
  const cabeloFrenteSombra =
    "M560 166 C640 190 690 260 682 360 L662 420 L644 412 C648 370 646 330 630 296 C620 240 600 200 560 166Z";

  // mechas (traço interno) e fios grisalhos
  const mechas = [
    "M364 250 C404 214 450 204 490 210",
    "M514 196 C560 196 602 214 634 250",
    "M340 330 C352 292 374 274 398 266",
    "M660 330 C650 296 632 280 606 272",
    "M416 188 C450 178 486 178 514 184",
  ];
  const grisalhos = [
    "M334 372 C328 336 336 302 354 280",
    "M666 368 C672 334 664 302 646 282",
    "M462 196 C494 188 528 190 556 198",
  ];

  // barba: cheia e arredondada, das costeletas até o peito
  const ladoE = cubica([364, 418], [318, 566], [372, 714], [500, 752], 7);
  const ladoD = cubica([500, 752], [628, 714], [682, 566], [636, 418], 7);
  const externo = ondulado(
    [...ladoE, ...ladoD.slice(1)],
    (i) => -13 - (i % 2) * 6,
  );
  const barba = `${externo} L628 446 C626 504 596 540 556 540 C536 540 518 534 500 534 C482 534 464 540 444 540 C404 540 374 504 372 446Z`;
  const barbaSombra =
    "M500 534 C548 540 604 536 628 446 L636 418 C682 566 628 714 500 752 C568 690 566 600 500 534Z";
  const mechasBarba = [
    "M410 590 C396 630 422 660 410 696",
    "M452 596 C438 646 470 682 456 726",
    "M500 600 C488 650 516 690 502 738",
    "M548 596 C536 646 566 682 552 726",
    "M590 590 C578 630 604 660 592 696",
    "M374 500 C366 540 382 580 376 620",
    "M626 500 C634 540 618 580 624 620",
  ];
  const grisalhosBarba = [
    "M432 612 C422 652 444 682 434 712",
    "M524 610 C514 654 538 690 528 728",
    "M606 548 C612 578 600 608 606 638",
    "M392 540 C386 570 398 600 392 626",
  ];

  // bigode: mais claro que a barba, cai pelos cantos da boca
  const bigode = cetico
    ? "M500 508 C470 498 440 508 426 534 C418 552 410 574 396 592 C412 594 430 586 446 572 C462 560 480 552 500 552 C522 552 544 554 564 562 C580 568 594 568 604 558 C596 548 590 538 582 528 C566 506 532 498 500 508Z"
    : "M500 508 C470 498 440 508 426 534 C418 552 410 574 396 592 C412 594 430 586 446 572 C462 560 480 552 500 552 C520 552 538 560 554 572 C570 586 588 594 604 592 C590 574 582 552 574 534 C560 508 530 498 500 508Z";
  // olhos
  const olhoE = { x: 446, y: 410 };
  const olhoD = { x: 556, y: 406 };
  const olhos = `
    <ellipse cx="${olhoE.x}" cy="${olhoE.y}" rx="25" ry="${cetico ? 13 : 15}" fill="#fff"/>
    <ellipse cx="${olhoD.x}" cy="${olhoD.y}" rx="25" ry="17" fill="#fff"/>
    <circle cx="${olhoE.x + 4}" cy="${olhoE.y + 2}" r="11.5" fill="#3a2418"/>
    <circle cx="${olhoD.x + 4}" cy="${olhoD.y + 2}" r="11.5" fill="#3a2418"/>
    <circle cx="${olhoE.x + 8}" cy="${olhoE.y - 2}" r="3.6" fill="#fff"/>
    <circle cx="${olhoD.x + 8}" cy="${olhoD.y - 2}" r="3.6" fill="#fff"/>
    ${
      cetico
        ? // pálpebra caída do lado da sobrancelha baixa: o olhar de quem já ouviu esse argumento
          `<path d="M418 404 C430 392 462 390 474 404 L476 410 C460 400 432 400 416 412Z" fill="${peleFunda}"/>`
        : ""
    }
    <path d="M${olhoE.x - 27} ${olhoE.y - 2} C${olhoE.x - 14} ${olhoE.y - 18} ${olhoE.x + 14} ${olhoE.y - 18} ${olhoE.x + 27} ${olhoE.y - 2}" stroke="#3a2418" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M${olhoD.x - 27} ${olhoD.y - 3} C${olhoD.x - 14} ${olhoD.y - 21} ${olhoD.x + 14} ${olhoD.y - 21} ${olhoD.x + 27} ${olhoD.y - 3}" stroke="#3a2418" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M404 418 l-12 5 M596 414 l12 5 M404 428 l-10 8 M596 424 l10 8" stroke="${peleFunda}" stroke-width="4" stroke-linecap="round" opacity="0.7"/>`;

  // sobrancelhas grossas (cetico: a esquerda franze, a direita sobe)
  const sobr = cetico
    ? `<path d="M408 378 C428 368 456 370 484 384 L482 394 C456 384 432 382 410 390Z" fill="${cor.cabeloSombra}"/>
       <path d="M520 370 C540 340 574 330 604 346 L600 358 C574 346 546 354 526 380Z" fill="${cor.cabeloSombra}"/>`
    : `<path d="M408 376 C430 362 460 364 484 376 L482 388 C458 378 432 378 410 388Z" fill="${cor.cabeloSombra}"/>
       <path d="M516 376 C540 364 570 362 592 376 L590 388 C568 378 542 378 518 388Z" fill="${cor.cabeloSombra}"/>`;

  // boca: meio sorriso torto que escapa do bigode do lado direito
  const boca = cetico
    ? `<path d="M466 558 C486 568 524 568 556 554 C548 572 526 584 500 584 C484 584 470 574 466 558Z" fill="${cor.labio}"/>
       <path d="M462 557 C490 566 528 563 560 548" stroke="${cor.boca}" stroke-width="7" fill="none" stroke-linecap="round"/>`
    : `<path d="M470 560 C490 568 512 568 532 560 C524 576 512 584 500 584 C488 584 476 576 470 560Z" fill="${cor.labio}"/>
       <path d="M466 559 C490 565 512 565 536 559" stroke="${cor.boca}" stroke-width="7" fill="none" stroke-linecap="round"/>`;

  const himatio =
    "M540 704 C700 700 846 796 890 1000 L236 1000 C350 920 470 830 540 704Z";

  return `
  <g id="${id}">
    <defs>
      <clipPath id="${id}-rosto"><path d="${rosto}"/></clipPath>
      <clipPath id="${id}-barba"><path d="${barba}"/></clipPath>
      <clipPath id="${id}-him"><path d="${himatio}"/></clipPath>
      <clipPath id="${id}-cabelo"><path d="${cabeloFrente}"/></clipPath>
    </defs>
    <path d="${cabeloTras}" fill="${cor.cabeloSombra}"/>
    <!-- pescoço -->
    <path d="M436 560 L564 560 L570 720 L430 720Z" fill="${peleSombra}"/>
    <!-- quíton: ombros largos -->
    <path d="M96 1000 C108 836 232 726 404 702 L596 702 C768 726 892 836 904 1000Z" fill="${cor.quiton}"/>
    <path d="M300 760 C278 840 268 920 266 1000 M376 726 C352 810 344 900 346 1000" stroke="${quitonSombra}" stroke-width="7" fill="none" opacity="0.8"/>
    <path d="M96 1000 C108 836 232 726 404 702 C300 770 226 870 210 1000Z" fill="${quitonSombra}" opacity="0.5"/>
    <!-- himátio: sobre o ombro esquerdo, desce em diagonal pelo peito -->
    <path d="${himatio}" fill="${cor.himatio}"/>
    <g clip-path="url(#${id}-him)">
      <path d="M700 720 C870 790 910 890 910 1000 L748 1000 C768 890 748 790 700 720Z" fill="${himSombra}"/>
      <path d="M612 760 C574 850 500 930 430 1000 M690 790 C670 870 640 940 610 1000 M560 810 C520 880 470 940 420 990" stroke="${himSombra}" stroke-width="9" fill="none" stroke-linecap="round"/>
      <!-- barra tecida na borda do manto -->
      <path d="M548 728 C478 840 382 924 272 1006" stroke="${cor.barra}" stroke-width="22" fill="none"/>
      <path d="M554 760 C486 864 396 936 304 1008" stroke="${himSombra}" stroke-width="5" fill="none" opacity="0.7"/>
    </g>
    <!-- orelhas -->
    <ellipse cx="346" cy="430" rx="24" ry="38" fill="${peleSombra}"/>
    <ellipse cx="654" cy="430" rx="24" ry="38" fill="${peleFunda}"/>
    <path d="M340 414 C350 422 350 440 342 450" stroke="${peleFunda}" stroke-width="5" fill="none" stroke-linecap="round"/>
    <!-- rosto -->
    <path d="${rosto}" fill="${pele}"/>
    <g clip-path="url(#${id}-rosto)">
      <path d="M590 216 C660 250 666 330 656 400 C646 510 604 596 500 600 C606 530 632 420 590 216Z" fill="${peleSombra}" opacity="0.6"/>
    </g>
    <!-- rugas da testa franzida -->
    <path d="M440 316 C470 304 530 304 560 316 M456 338 C480 330 520 330 544 338" stroke="${peleFunda}" stroke-width="5.5" fill="none" stroke-linecap="round" opacity="0.7"/>
    <circle cx="414" cy="472" r="22" fill="#e0806a" opacity="0.2"/>
    <circle cx="586" cy="472" r="22" fill="#e0806a" opacity="0.2"/>
    ${olhos}
    ${sobr}
    <!-- nariz reto e longo: só a sombra lateral e a ponta -->
    <path d="M508 404 C514 440 532 468 536 486 C528 500 510 504 494 500 C516 488 516 446 508 404Z" fill="${peleFunda}" opacity="0.55"/>
    <path d="M472 488 C480 506 520 510 536 490 C532 502 520 508 504 508 C488 508 476 500 472 488Z" fill="${peleFunda}" opacity="0.7"/>
    <!-- barba -->
    <path d="${barba}" fill="${cor.cabelo}"/>
    <g clip-path="url(#${id}-barba)">
      <path d="${barbaSombra}" fill="${cor.cabeloSombra}" opacity="0.75"/>
    </g>
    <g stroke-width="7" fill="none" stroke-linecap="round">
      ${mechasBarba.map((d) => `<path d="${d}" stroke="${cor.cabeloSombra}"/>`).join("")}
      ${grisalhosBarba.map((d) => `<path d="${d}" stroke="${cor.grisalho}" stroke-width="5" opacity="0.9"/>`).join("")}
    </g>
    ${boca}
    <path d="${bigode}" fill="${cor.cabeloSombra}" transform="translate(0 9)"/>
    <path d="${bigode}" fill="${cor.bigode}"/>
    <path d="M470 512 C486 506 514 506 530 512" stroke="${cor.grisalho}" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.7"/>
    <!-- cabelo da frente -->
    <path d="${cabeloFrente}" fill="${cor.cabelo}"/>
    <path d="${cabeloFrenteSombra}" fill="${cor.cabeloSombra}" opacity="0.6" clip-path="url(#${id}-cabelo)"/>
    <g stroke-width="7" fill="none" stroke-linecap="round">
      ${mechas.map((d) => `<path d="${d}" stroke="${cor.cabeloSombra}"/>`).join("")}
      ${grisalhos.map((d) => `<path d="${d}" stroke="${cor.grisalho}" stroke-width="5" opacity="0.9"/>`).join("")}
    </g>
  </g>`;
};

// ---------- peças de fundo ----------
// evitar: retângulos [x, y, w, h] sem estrelas (atrás do texto).
const estrelas = (w, h, n, { yMax = h, seed = 3, evitar = [] } = {}) => {
  semente = seed;
  let s = "";
  for (let i = 0; i < n; i++) {
    const x = aleatorio() * w;
    const y = aleatorio() * yMax;
    const r = 0.8 + aleatorio() * 2.2;
    if (
      evitar.some(
        ([ex, ey, ew, eh]) => x > ex && x < ex + ew && y > ey && y < ey + eh,
      )
    )
      continue;
    s += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${r.toFixed(1)}" fill="#fff" opacity="${(0.25 + aleatorio() * 0.6).toFixed(2)}"/>`;
  }
  return s;
};

// Oliveira em silhueta (o bosque da Academia tinha oliveiras sagradas de Atena).
const oliveira = (x, y, esc, corTronco, corCopa) => {
  semente = Math.round(x * 7 + y);
  let copa = "";
  const blobs = [
    [0, -300, 150],
    [-130, -250, 110],
    [130, -250, 115],
    [-70, -380, 105],
    [90, -370, 100],
    [-200, -180, 80],
    [200, -190, 85],
    [0, -200, 120],
  ];
  for (const [bx, by, r] of blobs)
    copa += `<ellipse cx="${bx}" cy="${by}" rx="${r * 1.25}" ry="${r * 0.85}"/>`;
  return `<g transform="translate(${x} ${y}) scale(${esc})">
    <path d="M-26 0 C-20 -80 -50 -120 -30 -180 C-10 -150 -6 -200 10 -230 C20 -170 40 -120 26 -60 C22 -30 30 -10 34 0Z" fill="${corTronco}"/>
    <g fill="${corCopa}">${copa}</g>
  </g>`;
};

// Acrópole em silhueta: o Pártenon (447–432 a.C.) já estava de pé no tempo de Platão.
const acropole = (x, y, esc, c) => {
  let colunas = "";
  for (let i = 0; i < 8; i++)
    colunas += `<rect x="${-150 + i * 40}" y="-120" width="22" height="110"/>`;
  return `<g transform="translate(${x} ${y}) scale(${esc})" fill="${c}">
    <path d="M-520 120 C-440 40 -360 10 -260 0 L260 0 C360 10 440 40 520 120Z"/>
    <rect x="-180" y="-12" width="360" height="16"/>
    ${colunas}
    <rect x="-170" y="-138" width="340" height="22"/>
    <path d="M-176 -138 L0 -196 L176 -138Z"/>
  </g>`;
};

// ---------- logotipo (texto) ----------
// Duas linhas: "DOSES DE" em pergaminho e "SABER" na tarja amarela (como "A LUA" no piloto).
const logotipo = ({
  x,
  y,
  tam,
  ancora = "start",
  corLinha1 = cor.pergaminho,
  sombra = true,
}) => {
  const l1 = texto(fonte.titulo, "DOSES DE", tam, { tracking: 0.04 });
  const l2 = texto(fonte.titulo, "SABER", tam * 1.32, { tracking: 0.03 });
  const pad = tam * 0.16;
  const larguraTarja = l2.largura + pad * 2;
  const largura = Math.max(l1.largura, larguraTarja);
  const x0 = ancora === "middle" ? x - largura / 2 : x;
  const cx1 = ancora === "middle" ? x - l1.largura / 2 : x0;
  const linha1 = texto(fonte.titulo, "DOSES DE", tam, {
    x: cx1,
    y: y + tam * 0.72,
    tracking: 0.04,
  });
  const yTarja = y + tam * 0.9;
  const altTarja = tam * 1.32 * 0.86;
  const xt = ancora === "middle" ? x - larguraTarja / 2 : x0;
  const linha2 = texto(fonte.titulo, "SABER", tam * 1.32, {
    x: xt + pad,
    y: yTarja + altTarja * 0.84,
    tracking: 0.03,
  });
  const sombraTxt = tam * 0.05;
  const cxR = xt + larguraTarja / 2;
  const cyR = yTarja + altTarja / 2;
  return {
    svg: `<g>
      ${sombra ? `<path d="${linha1.d}" fill="${cor.sombra}" opacity="0.55" transform="translate(${sombraTxt} ${sombraTxt})"/>` : ""}
      <path d="${linha1.d}" fill="${corLinha1}"/>
      <g transform="rotate(-2.5 ${cxR} ${cyR})">
        <rect x="${xt + sombraTxt}" y="${yTarja + sombraTxt}" width="${larguraTarja}" height="${altTarja}" rx="${tam * 0.06}" fill="${cor.sombra}" opacity="0.5"/>
        <rect x="${xt}" y="${yTarja}" width="${larguraTarja}" height="${altTarja}" rx="${tam * 0.06}" fill="${cor.destaque}"/>
        <path d="${linha2.d}" fill="${cor.noite}"/>
      </g>
    </g>`,
    largura,
    altura: yTarja + altTarja - y,
  };
};

// Carimbo de caneta vermelha (bula de remédio, já que é "dose").
const carimbo = ({ cx, cy, tam, linhas, giro = -6 }) => {
  const ts = linhas.map((l) => texto(fonte.rotulo, l, tam, { tracking: 0.06 }));
  const w = Math.max(...ts.map((t) => t.largura)) + tam * 1.2;
  const h = linhas.length * tam * 1.15 + tam * 0.7;
  let corpo = "";
  linhas.forEach((l, i) => {
    const t = texto(fonte.rotulo, l, tam, {
      x: cx,
      y: cy - h / 2 + tam * 0.35 + tam * 0.9 + i * tam * 1.15,
      ancora: "middle",
      tracking: 0.06,
    });
    corpo += `<path d="${t.d}" fill="${cor.caneta}"/>`;
  });
  const sw = tam * 0.14;
  return `<g transform="rotate(${giro} ${cx} ${cy})">
    <rect x="${cx - w / 2}" y="${cy - h / 2}" width="${w}" height="${h}" rx="${tam * 0.18}" fill="none" stroke="${cor.caneta}" stroke-width="${sw}"/>
    <rect x="${cx - w / 2 + sw * 1.8}" y="${cy - h / 2 + sw * 1.8}" width="${w - sw * 3.6}" height="${h - sw * 3.6}" rx="${tam * 0.12}" fill="none" stroke="${cor.caneta}" stroke-width="${sw * 0.4}"/>
    ${corpo}
  </g>`;
};

const rotulo = (
  str,
  tam,
  { x, y, ancora = "start", cor: c = cor.pergaminho, tracking = 0.12 },
) => {
  const t = texto(fonte.texto, str, tam, { x, y, ancora, tracking });
  return { svg: `<path d="${t.d}" fill="${c}"/>`, largura: t.largura };
};

// ---------- peças ----------
const svg = (w, h, corpo) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">\n${corpo}\n</svg>\n`;

const ceu = (id, w, h) => `
  <defs>
    <linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${cor.noite}"/>
      <stop offset="0.6" stop-color="${cor.noiteClara}"/>
      <stop offset="1" stop-color="${cor.violeta}"/>
    </linearGradient>
  </defs>
  <rect width="${w}" height="${h}" fill="url(#${id})"/>`;

const sol = (id, cx, cy, r) => `
  <defs>
    <radialGradient id="${id}-brilho"><stop offset="0.55" stop-color="${cor.destaque}" stop-opacity="0.45"/><stop offset="1" stop-color="${cor.destaque}" stop-opacity="0"/></radialGradient>
    <linearGradient id="${id}-disco" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe27a"/><stop offset="1" stop-color="#f5b52e"/></linearGradient>
  </defs>
  <circle cx="${cx}" cy="${cy}" r="${r * 1.45}" fill="url(#${id}-brilho)"/>
  <circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#${id}-disco)"/>`;

// Avatar: rosto grande, legível a 48 px. Funciona no círculo do YouTube e do TikTok.
// Raios de sol alternados (o Sol da República, 508a–509b: o que torna as coisas visíveis).
const raios = (cx, cy, r, n, c, op) => {
  let d = "";
  for (let i = 0; i < n; i++) {
    const a0 = (i * 2 * Math.PI) / n;
    const a1 = a0 + Math.PI / n;
    d += `M${cx} ${cy} L${(cx + r * Math.cos(a0)).toFixed(1)} ${(cy + r * Math.sin(a0)).toFixed(1)} L${(cx + r * Math.cos(a1)).toFixed(1)} ${(cy + r * Math.sin(a1)).toFixed(1)}Z`;
  }
  return `<path d="${d}" fill="${c}" opacity="${op}"/>`;
};

// Medalhão do canal (caixa 1024 × 1024): sol em raios, Platão e aro índigo.
// É o avatar e também o selo que aparece no banner, no TikTok e no logotipo.
const medalhao = (id, { recortar = true, aro = cor.noite } = {}) => {
  const S = 1024;
  const conteudo = `
    <rect width="${S}" height="${S}" fill="url(#${id}-sol)"/>
    ${raios(512, 420, 900, 24, "#fff4c2", 0.28)}
    <g transform="translate(-98 -76) scale(1.22)">${platao({ id: `${id}-p` })}</g>`;
  return `
    <defs>
      <radialGradient id="${id}-sol" cx="0.5" cy="0.4" r="0.65">
        <stop offset="0" stop-color="#ffe892"/>
        <stop offset="0.6" stop-color="${cor.destaque}"/>
        <stop offset="1" stop-color="#f2a92a"/>
      </radialGradient>
      <clipPath id="${id}-c"><circle cx="512" cy="512" r="511"/></clipPath>
    </defs>
    ${recortar ? `<g clip-path="url(#${id}-c)">${conteudo}</g>` : conteudo}
    <circle cx="512" cy="512" r="498" fill="none" stroke="${aro}" stroke-width="28"/>`;
};

// Coloca o medalhão com centro (cx, cy) e raio r.
const selo = (id, cx, cy, r, opcoes) =>
  `<g transform="translate(${cx - r} ${cy - r}) scale(${r / 512})">${medalhao(id, opcoes)}</g>`;

// Brilho suave atrás do medalhão.
const brilho = (id, cx, cy, r, c = cor.destaque, op = 0.35) => `
  <defs><radialGradient id="${id}"><stop offset="0.5" stop-color="${c}" stop-opacity="${op}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient></defs>
  <circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#${id})"/>`;

// Lua como a do piloto (cor "lua" do tema, crateras suaves).
const lua = (cx, cy, r) => `
  ${brilho(`lua-${cx}`, cx, cy, r * 1.8, "#e8e4da", 0.22)}
  <circle cx="${cx}" cy="${cy}" r="${r}" fill="#d8d6cf"/>
  <circle cx="${cx - r * 0.3}" cy="${cy - r * 0.25}" r="${r * 0.16}" fill="#bdbab1"/>
  <circle cx="${cx + r * 0.25}" cy="${cy + r * 0.2}" r="${r * 0.22}" fill="#bdbab1"/>
  <circle cx="${cx + r * 0.35}" cy="${cy - r * 0.4}" r="${r * 0.09}" fill="#bdbab1"/>`;

// Avatar: quadrado (o YouTube e o TikTok recortam o círculo) e versão já recortada, com fundo transparente.
const avatar = ({ circulo = false } = {}) =>
  svg(1024, 1024, medalhao("av", { recortar: circulo }));

// Banner do YouTube 2560 × 1440. Tudo que importa fica na área segura central 1546 × 423.
const SEGURA = { x: 507, y: 508, w: 1546, h: 423 };
const banner = ({ guia = false } = {}) => {
  const W = 2560;
  const H = 1440;
  const chao = 905;
  const cxSelo = 772;
  const cySelo = 719;
  const rSelo = 190;
  const xTexto = 1020;
  const logo = logotipo({ x: xTexto, y: 560, tam: 112 });
  const yTag = 560 + logo.altura + 70;
  const tag = rotulo("FILOSOFIA · HISTÓRIA · CIÊNCIA", 38, {
    x: xTexto + 6,
    y: yTag,
    cor: cor.pergaminho,
    tracking: 0.16,
  });
  const guiaSvg = guia
    ? `<g fill="none" stroke-width="6" stroke-dasharray="24 14">
        <rect x="3" y="${SEGURA.y}" width="${W - 6}" height="${SEGURA.h}" stroke="#50e3c2"/>
        <rect x="${(W - 1855) / 2}" y="${SEGURA.y}" width="1855" height="${SEGURA.h}" stroke="#4aa3ff"/>
        <rect x="${SEGURA.x}" y="${SEGURA.y}" width="${SEGURA.w}" height="${SEGURA.h}" stroke="#ff4fd8"/>
      </g>
      ${rotulo("COMPUTADOR 2560×423", 34, { x: 30, y: SEGURA.y - 20, cor: "#50e3c2", tracking: 0.05 }).svg}
      ${rotulo("TABLET 1855×423", 34, { x: (W - 1855) / 2 + 20, y: SEGURA.y + SEGURA.h + 50, cor: "#4aa3ff", tracking: 0.05 }).svg}
      ${rotulo("CELULAR = ÁREA SEGURA 1546×423", 34, { x: SEGURA.x + 20, y: SEGURA.y + SEGURA.h + 110, cor: "#ff4fd8", tracking: 0.05 }).svg}
      ${rotulo("TV MOSTRA TUDO (2560×1440)", 34, { x: 30, y: 60, cor: "#ffffff", tracking: 0.05 }).svg}`
    : "";
  return svg(
    W,
    H,
    `${ceu("bn-ceu", W, H)}
    ${estrelas(W, H, 230, { yMax: 840, seed: 9, evitar: [[1000, 540, 1060, 360]] })}
    ${lua(2260, 600, 78)}
    ${acropole(2190, 858, 0.95, "#2b2354")}
    <path d="M0 ${chao - 40} C500 ${chao - 90} 900 ${chao - 30} 1400 ${chao - 60} C1900 ${chao - 90} 2200 ${chao - 30} ${W} ${chao - 70} L${W} ${H} L0 ${H}Z" fill="#231c47"/>
    ${oliveira(230, chao + 20, 1.15, "#18123a", "#201a46")}
    ${oliveira(440, chao + 40, 0.75, "#18123a", "#241d4d")}
    ${oliveira(2520, chao + 40, 0.85, "#18123a", "#201a46")}
    <path d="M0 ${chao} C600 ${chao - 30} 1300 ${chao + 20} 1900 ${chao - 10} C2200 ${chao - 20} 2400 ${chao} ${W} ${chao - 10} L${W} ${H} L0 ${H}Z" fill="#171233"/>
    ${brilho("bn-brilho", cxSelo, cySelo, rSelo * 1.7)}
    ${selo("bn-selo", cxSelo, cySelo, rSelo)}
    ${logo.svg}
    ${tag.svg}
    ${carimbo({ cx: 1835, cy: 712, tam: 27, linhas: ["EFEITO COLATERAL:", "PENSAR DEMAIS"], giro: -8 })}
    ${guiaSvg}`,
  );
};

// TikTok: o perfil usa o avatar. Esta peça vertical 1080 × 1920 serve de capa, abertura ou encerramento.
// O essencial fica no recorte 3:4 central (y 240–1680), que é o que a grade do perfil mostra.
const tiktokVertical = () => {
  const W = 1080;
  const H = 1920;
  const yLogo = 1150;
  const logo = logotipo({ x: W / 2, y: yLogo, tam: 128, ancora: "middle" });
  const yTag = yLogo + logo.altura + 84;
  return svg(
    W,
    H,
    `${ceu("tk-ceu", W, H)}
    ${estrelas(W, H, 130, { yMax: 1500, seed: 21, evitar: [[60, 1130, 960, 420]] })}
    <path d="M0 1610 C300 1580 700 1630 ${W} 1590 L${W} ${H} L0 ${H}Z" fill="#231c47"/>
    ${acropole(760, 1650, 0.6, "#2b2354")}
    ${oliveira(110, 1700, 0.75, "#18123a", "#201a46")}
    ${oliveira(1000, 1720, 0.6, "#18123a", "#201a46")}
    <path d="M0 1690 C400 1660 700 1710 ${W} 1680 L${W} ${H} L0 ${H}Z" fill="#171233"/>
    ${brilho("tk-brilho", W / 2, 690, 600)}
    ${selo("tk-selo", W / 2, 690, 400)}
    ${logo.svg}
    ${rotulo("FILOSOFIA · HISTÓRIA · CIÊNCIA", 38, { x: W / 2, y: yTag, ancora: "middle", tracking: 0.14 }).svg}
    ${carimbo({ cx: W / 2, cy: yTag + 96, tam: 32, linhas: ["EFEITO COLATERAL: PENSAR DEMAIS"], giro: -4 })}`,
  );
};

// Logotipo horizontal com fundo transparente (marca d'água, cartelas, miniaturas).
const logoHorizontal = ({ escuro = false } = {}) => {
  const W = 2000;
  const H = 760;
  const logo = logotipo({
    x: 760,
    y: 200,
    tam: 160,
    corLinha1: escuro ? cor.noite : cor.pergaminho,
    sombra: !escuro,
  });
  return svg(W, H, `${selo("lh-selo", 370, 380, 330)}${logo.svg}`);
};

// ---------- saída ----------
const pecas = [
  { nome: "avatar", svg: avatar(), largura: 1024 },
  { nome: "avatar-circulo", svg: avatar({ circulo: true }), largura: 1024 },
  { nome: "banner-youtube", svg: banner(), largura: 2560 },
  { nome: "tiktok-vertical", svg: tiktokVertical(), largura: 1080 },
  { nome: "logo-horizontal", svg: logoHorizontal(), largura: 2000 },
  {
    nome: "logo-horizontal-fundo-claro",
    svg: logoHorizontal({ escuro: true }),
    largura: 2000,
  },
];
if (comGuia)
  pecas.push({
    nome: "banner-youtube-guia",
    svg: banner({ guia: true }),
    largura: 2560,
    soPng: true,
  });

fs.mkdirSync(pastaMarca, { recursive: true });
for (const p of pecas) {
  if (!p.soPng) fs.writeFileSync(path.join(pastaMarca, `${p.nome}.svg`), p.svg);
  const png = new Resvg(p.svg, {
    fitTo: { mode: "width", value: p.largura },
    font: { loadSystemFonts: false },
  })
    .render()
    .asPng();
  fs.writeFileSync(path.join(pastaMarca, `${p.nome}.png`), png);
  console.log(`marca/${p.nome}.png (${(png.length / 1024).toFixed(0)} KB)`);
}
if (saidaExtra) {
  fs.mkdirSync(saidaExtra, { recursive: true });
  for (const f of fs.readdirSync(pastaMarca))
    fs.copyFileSync(path.join(pastaMarca, f), path.join(saidaExtra, f));
  console.log(`copiado para ${saidaExtra}`);
}

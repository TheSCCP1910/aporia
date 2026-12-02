/* Teoria musical: alturas, nomes, intervalos, tonalidades, modos, durações e afinações.
   Altura = { s: grau diatônico 0..6 (Dó..Si), o: oitava (científica: Dó4 = dó central), a: alteração -2..2 } */
window.PV = window.PV || {};

PV.T = (() => {
  const SOLFEJO = ['Dó', 'Ré', 'Mi', 'Fá', 'Sol', 'Lá', 'Si'];
  const LETRAS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
  const SEMITONS = [0, 2, 4, 5, 7, 9, 11];
  const QUINTAS = [0, 2, 4, -1, 1, 3, 5]; // posição na linha das quintas, Dó = 0
  const SIMB_ALT = { '-2': '𝄫', '-1': '♭', '0': '', '1': '♯', '2': '𝄪' };
  const NOME_ALT = { '-2': 'dobrado bemol', '-1': 'bemol', '0': '', '1': 'sustenido', '2': 'dobrado sustenido' };

  // Cores por nota (esquema de "cores do arco-íris", comum na iniciação musical).
  const CORES = ['#e53935', '#f57c00', '#e0b000', '#43a047', '#00a5b8', '#3f51b5', '#8e24aa'];

  const dia = p => p.o * 7 + p.s;
  const deDia = (d, a = 0) => ({ s: ((d % 7) + 7) % 7, o: Math.floor(d / 7), a });
  const midi = p => 12 * (p.o + 1) + SEMITONS[p.s] + p.a;
  const quintas = p => QUINTAS[p.s] + 7 * p.a;
  const igual = (p, q) => p && q && p.s === q.s && p.o === q.o && p.a === q.a;

  // Escrita padrão de uma nota MIDI (para teclas pretas, conforme a armadura).
  function deMidi(m, preferirBemol = false) {
    const o = Math.floor(m / 12) - 1, pc = ((m % 12) + 12) % 12;
    const brancas = { 0: 0, 2: 1, 4: 2, 5: 3, 7: 4, 9: 5, 11: 6 };
    if (pc in brancas) return { s: brancas[pc], o, a: 0 };
    if (preferirBemol) { const s = brancas[pc + 1]; return { s, o, a: -1 }; }
    return { s: brancas[pc - 1], o, a: 1 };
  }

  function nome(p, sistema = 'solfejo') {
    const base = sistema === 'letras' ? LETRAS[p.s] : SOLFEJO[p.s];
    return base + SIMB_ALT[p.a];
  }
  function nomeComOitava(p, sistema) { return nome(p, sistema) + p.o; }
  function nomeExtenso(p) {
    let n = SOLFEJO[p.s];
    if (p.a) n += ' ' + NOME_ALT[p.a];
    n += ' ' + p.o;
    if (p.s === 0 && p.o === 4 && p.a === 0) n += ' (dó central)';
    if (p.s === 5 && p.o === 4 && p.a === 0) n += ' (lá do diapasão)';
    return n;
  }

  /* ---------- Afinação ----------
     Em todo temperamento regular (gerado por quintas), o desvio de uma nota escrita em relação
     ao temperamento igual é (k − kLá)·(quinta − 700 cents), onde k é a posição da nota na linha
     das quintas. Por isso a grafia (Fá♯ ≠ Sol♭) importa nas afinações históricas. */
  const AFINACOES = {
    igual: { nome: 'Temperamento igual', quinta: 700, desc: 'Doze semitons idênticos (razão 2^(1/12)). É a afinação do piano moderno: todas as tonalidades soam igualmente “um pouco desafinadas”.' },
    pitagorica: { nome: 'Pitagórica (medieval)', quinta: 1200 * Math.log2(3 / 2), desc: 'Quintas puras 3:2, tom 9:8 e semitom diatônico (limma) 256:243. É a afinação descrita pela teoria medieval, de Boécio a Guido d’Arezzo: ideal para o canto gregoriano.' },
    mesotonica: { nome: 'Mesotônica de ¼ de coma', quinta: 1200 * Math.log2(Math.pow(5, 0.25)), desc: 'Quintas estreitadas em ¼ de coma sintônica para obter terças maiores puras (5:4). Própria da Renascença e do início do Barroco.' },
  };
  function frequencia(p, afinacao = 'igual', la = 440) {
    const et = la * Math.pow(2, (midi(p) - 69) / 12);
    const q = (AFINACOES[afinacao] || AFINACOES.igual).quinta;
    return et * Math.pow(2, ((quintas(p) - 3) * (q - 700)) / 1200);
  }

  /* ---------- Intervalos ---------- */
  const NOMES_INT = ['uníssono', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sétima', 'oitava',
    'nona', 'décima', 'décima primeira', 'décima segunda', 'décima terceira', 'décima quarta', 'décima quinta'];
  const BASE_INT = [0, 2, 4, 5, 7, 9, 11]; // semitons do intervalo maior/justo (simples)
  const JUSTOS = new Set([0, 3, 4]); // uníssono, quarta, quinta (índice simples)

  function intervalo(p1, p2) {
    let d = dia(p2) - dia(p1), sem = midi(p2) - midi(p1);
    const dir = d > 0 || (d === 0 && sem > 0) ? 'acima' : (d === 0 && sem === 0 ? '' : 'abaixo');
    d = Math.abs(d); sem = Math.abs(sem);
    const oit = Math.floor(d / 7), simples = d % 7;
    const esperado = BASE_INT[simples] + 12 * oit;
    const delta = sem - esperado;
    let qual;
    if (JUSTOS.has(simples)) qual = { '-2': 'duas vezes diminuta', '-1': 'diminuta', '0': 'justa', '1': 'aumentada', '2': 'duas vezes aumentada' }[delta];
    else qual = { '-3': 'duas vezes diminuta', '-2': 'diminuta', '-1': 'menor', '0': 'maior', '1': 'aumentada', '2': 'duas vezes aumentada' }[delta];
    let nomeInt = NOMES_INT[d] || `${d + 1}ª`;
    if (d === 0) {
      if (delta === 0) return { nome: 'uníssono', dir: '', semitons: 0, numero: 1, consonancia: 'consonância perfeita' };
      qual = delta > 0 ? 'aumentado' : 'diminuto';
    }
    if (d === 7 && delta === 0) qual = 'justa';
    const consonancia = classificar(simples, delta, d);
    return { nome: `${nomeInt} ${qual || ''}`.trim(), dir, semitons: sem, numero: d + 1, consonancia };
  }
  function classificar(simples, delta, d) {
    if ((simples === 0 || simples === 4) && delta === 0) return d === 0 ? 'consonância perfeita' : 'consonância perfeita';
    if ((simples === 2 || simples === 5) && (delta === 0 || delta === -1)) return 'consonância imperfeita';
    if (simples === 3 && delta === 0) return 'consonância perfeita no canto; dissonante sobre o baixo no contraponto';
    if ((simples === 3 && delta === 1) || (simples === 4 && delta === -1)) return 'trítono (“mi contra fa”, evitado no contraponto; a alcunha “diabolus in musica” vem de fontes tardias)';
    return 'dissonância';
  }

  /* ---------- Tonalidades ---------- */
  const ORDEM_SUST = [3, 0, 4, 1, 5, 2, 6]; // Fá Dó Sol Ré Lá Mi Si
  const ORDEM_BEM = [6, 2, 5, 1, 4, 0, 3];  // Si Mi Lá Ré Sol Dó Fá
  function alteracaoArmadura(fifths, s) {
    if (fifths > 0) return ORDEM_SUST.slice(0, fifths).includes(s) ? 1 : 0;
    if (fifths < 0) return ORDEM_BEM.slice(0, -fifths).includes(s) ? -1 : 0;
    return 0;
  }
  function deQuintas(k) { // nota na linha das quintas -> {s, a}
    const ordem = [3, 0, 4, 1, 5, 2, 6]; // Fá=-1, Dó=0, ...
    const i = k + 1;
    return { s: ordem[((i % 7) + 7) % 7], a: Math.floor(i / 7) };
  }
  function tonica(key) {
    const k = key.mode === 'minor' ? key.fifths + 3 : key.fifths;
    return deQuintas(k);
  }
  function nomeTonalidade(key) {
    const t = tonica(key);
    return `${SOLFEJO[t.s]}${t.a ? ' ' + NOME_ALT[t.a] : ''} ${key.mode === 'minor' ? 'menor' : 'maior'}`;
  }
  function descArmadura(f) {
    if (f === 0) return 'sem sustenidos nem bemóis';
    const n = Math.abs(f), ordem = f > 0 ? ORDEM_SUST : ORDEM_BEM;
    const lista = ordem.slice(0, n).map(s => SOLFEJO[s]).join(', ');
    return `${n} ${f > 0 ? (n > 1 ? 'sustenidos' : 'sustenido') : (n > 1 ? 'bemóis' : 'bemol')} (${lista})`;
  }
  // Escala da tonalidade: alturas a partir da tônica numa oitava.
  function escala(key, oitava = 4) {
    const t = tonica(key);
    const res = [];
    for (let i = 0; i < 7; i++) {
      const d = t.s + i;
      const s = d % 7, o = oitava + Math.floor(d / 7);
      res.push({ s, o, a: alteracaoArmadura(key.fifths, s) });
    }
    return res;
  }

  /* ---------- Durações (em semicolcheias: semibreve = 16) ---------- */
  const FIGURAS = [
    { t: 16, nome: 'Semibreve', pausa: 'Pausa de semibreve', cabeca: 'noteheadWhole', resto: 'restWhole', bandeiras: 0, haste: false },
    { t: 8, nome: 'Mínima', pausa: 'Pausa de mínima', cabeca: 'noteheadHalf', resto: 'restHalf', bandeiras: 0, haste: true },
    { t: 4, nome: 'Semínima', pausa: 'Pausa de semínima', cabeca: 'noteheadBlack', resto: 'restQuarter', bandeiras: 0, haste: true },
    { t: 2, nome: 'Colcheia', pausa: 'Pausa de colcheia', cabeca: 'noteheadBlack', resto: 'rest8th', bandeiras: 1, haste: true },
    { t: 1, nome: 'Semicolcheia', pausa: 'Pausa de semicolcheia', cabeca: 'noteheadBlack', resto: 'rest16th', bandeiras: 2, haste: true },
  ];
  const REPRESENTAVEIS = [24, 16, 12, 8, 6, 4, 3, 2, 1];
  function figura(t) { // {fig, ponto}
    for (const f of FIGURAS) {
      if (f.t === t) return { fig: f, ponto: false };
      if (f.t * 1.5 === t) return { fig: f, ponto: true };
    }
    return null;
  }
  function decompor(t) { // soma de figuras representáveis, da maior para a menor
    const res = [];
    while (t > 0) {
      const r = REPRESENTAVEIS.find(x => x <= t);
      res.push(r); t -= r;
    }
    return res;
  }
  function nomeDuracao(t, pausa = false) {
    const f = figura(t);
    if (!f) return `${t}/16`;
    let n = pausa ? f.fig.pausa : f.fig.nome;
    if (f.ponto) n += pausa ? ' pontuada' : ' pontuada';
    return n;
  }
  // Duração em tempos do compasso (no 6/8, o tempo é a semínima pontuada).
  function descTempos(t, time = [4, 4]) {
    const q = t / ticksPulso(time);
    const fr = { 0.25: '¼', 0.5: '½', 0.75: '¾', 1.5: '1½', 2.5: '2½', 3.5: '3½' };
    const terco = Math.round(q * 3);
    let txt = fr[q] || (Number.isInteger(q) ? String(q) : (Math.abs(q * 3 - terco) < 1e-9 ? ({ 1: '⅓', 2: '⅔', 4: '1⅓', 5: '1⅔' }[terco] || q.toFixed(2)) : String(+q.toFixed(3))));
    return `${txt} ${q > 1 ? 'tempos' : 'tempo'}${time ? ` em ${time[0]}/${time[1]}` : ''}`;
  }

  /* ---------- Compassos ---------- */
  function ticksCompasso(time) { return time ? time[0] * 16 / time[1] : 0; }
  function composto(time) { return time && time[1] === 8 && time[0] % 3 === 0 && time[0] > 3; }
  function ticksPulso(time) {
    if (!time) return 4;
    if (composto(time)) return 6;
    return 16 / time[1];
  }
  function grupoBarra(time) { // janela das barras de colcheia
    if (!time) return 4;
    if (time[1] === 8) return time[0] === 3 ? 6 : 6;
    return 4;
  }
  function descCompasso(time) {
    if (!time) return 'ritmo livre (sem compasso)';
    const [n, d] = time;
    const unid = { 2: 'mínima', 4: 'semínima', 8: 'colcheia' }[d];
    if (composto(time)) return `compasso composto: ${n / 3} tempos de semínima pontuada (cada um se divide em 3 colcheias)`;
    const tipo = { 2: 'binário', 3: 'ternário', 4: 'quaternário' }[n] || '';
    return `compasso ${tipo} simples: ${n} tempos de ${unid}`;
  }

  /* ---------- Claves ----------
     topo = número diatônico da linha superior da pauta. Posição 0 = linha de cima; cresce para baixo. */
  const CLAVES = {
    treble: { nome: 'Clave de Sol', glifo: 'gClef', topo: 38, posGlifo: 6, linhas: 5, desc: 'A espiral da clave de Sol envolve a 2ª linha (de baixo para cima): ali fica o Sol4.' },
    treble8vb: { nome: 'Clave de Sol oitavada', glifo: 'gClef8vb', topo: 31, posGlifo: 6, linhas: 5, desc: 'Igual à clave de Sol, mas soa uma oitava abaixo do escrito (o “8” embaixo). Usada para o tenor.' },
    bass: { nome: 'Clave de Fá', glifo: 'fClef', topo: 26, posGlifo: 2, linhas: 5, desc: 'Os dois pontos da clave de Fá cercam a 4ª linha: ali fica o Fá3.' },
    alto: { nome: 'Clave de Dó (3ª linha)', glifo: 'cClef', topo: 32, posGlifo: 4, linhas: 5, desc: 'O centro da clave de Dó marca a linha do Dó central. Na 3ª linha, é a clave da viola.' },
  };
  const DESLOC_ARMADURA = { treble: 0, treble8vb: 0, bass: 2, alto: 1 };
  const POS_SUST = [0, 3, -1, 2, 5, 1, 4]; // Fá Dó Sol Ré Lá Mi Si na clave de Sol
  const POS_BEM = [4, 1, 5, 2, 6, 3, 7];   // Si Mi Lá Ré Sol Dó Fá
  function posicoesArmadura(clave, fifths) {
    const desl = DESLOC_ARMADURA[clave] || 0;
    const lista = fifths > 0 ? POS_SUST.slice(0, fifths) : POS_BEM.slice(0, -fifths);
    return lista.map(p => p + desl);
  }

  /* ---------- Modos eclesiásticos (octoechos) ---------- */
  const MODOS = [
    null,
    { n: 1, nome: 'Modo I', grego: 'Dórico', maneria: 'Protus autêntico', finalis: 1, dominante: 5, faixa: [28, 37], ethos: 'Omnibus est primus — “o primeiro serve a todos”: grave e equilibrado.' },
    { n: 2, nome: 'Modo II', grego: 'Hipodórico', maneria: 'Protus plagal', finalis: 1, dominante: 3, faixa: [26, 34], ethos: 'Sed et alter tristibus aptus — “o segundo convém aos tristes”.' },
    { n: 3, nome: 'Modo III', grego: 'Frígio', maneria: 'Deuterus autêntico', finalis: 2, dominante: 7, faixa: [29, 38], ethos: 'Tertius iratus — “o terceiro, irado”, veemente.' },
    { n: 4, nome: 'Modo IV', grego: 'Hipofrígio', maneria: 'Deuterus plagal', finalis: 2, dominante: 5, faixa: [27, 35], ethos: 'Quartus dicitur fieri blandus — “do quarto se diz que é brando”.' },
    { n: 5, nome: 'Modo V', grego: 'Lídio', maneria: 'Tritus autêntico', finalis: 3, dominante: 7, faixa: [30, 39], ethos: 'Quintus vult laetos — “o quinto quer os alegres”.' },
    { n: 6, nome: 'Modo VI', grego: 'Hipolídio', maneria: 'Tritus plagal', finalis: 3, dominante: 5, faixa: [28, 36], ethos: 'Sextum pietate probatos — “o sexto, os provados na piedade”.' },
    { n: 7, nome: 'Modo VII', grego: 'Mixolídio', maneria: 'Tetrardus autêntico', finalis: 4, dominante: 8, faixa: [31, 40], ethos: 'Septimus est iuvenum — “o sétimo é dos jovens”, exultante.' },
    { n: 8, nome: 'Modo VIII', grego: 'Hipomixolídio', maneria: 'Tetrardus plagal', finalis: 4, dominante: 7, faixa: [28, 37], ethos: 'Postremus est sapientum — “o último é dos sábios”.' },
  ];
  // finalis e dominante como números diatônicos (oitava 4); dominante pode passar de Si (índice 7 = Dó5).
  function modoAlturas(n) {
    const m = MODOS[n];
    return { finalis: 28 + m.finalis, dominante: 28 + m.dominante, faixa: m.faixa };
  }

  /* ---------- Acordes (tríades sobre os graus da escala) ---------- */
  const ROMANOS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
  const FUNCOES_MAIOR = [
    { f: 'T', desc: 'Tônica — repouso, “casa”.' },
    { f: 'S', desc: 'Supertônica — preparação, função de subdominante.' },
    { f: 'T', desc: 'Mediante — cor intermediária, parente da tônica.' },
    { f: 'S', desc: 'Subdominante — afastamento, abre caminho.' },
    { f: 'D', desc: 'Dominante — tensão que pede resolução na tônica.' },
    { f: 'T', desc: 'Superdominante — relativa menor: tônica com sombra.' },
    { f: 'D', desc: 'Sensível — acorde diminuto, tensão de dominante.' },
  ];
  const FUNCOES_MENOR = [
    { f: 'T', desc: 'Tônica menor — repouso grave.' },
    { f: 'S', desc: 'Supertônica (diminuta) — preparação tensa.' },
    { f: 'T', desc: 'Mediante — relativa maior, luminosa.' },
    { f: 'S', desc: 'Subdominante menor — afastamento melancólico.' },
    { f: 'D', desc: 'Dominante (com a sensível elevada, menor harmônica) — tensão forte.' },
    { f: 'S', desc: 'Submediante — cor ampla e sombria.' },
    { f: 'D', desc: 'Subtônica — dominante da relativa maior.' },
  ];
  // Notas de um acorde (grau 0..6) na tonalidade; em menor, o V e o VII usam a sensível (menor harmônica).
  function acorde(key, grau, setima = false) {
    const t = tonica(key);
    const notas = [];
    const n = setima ? 4 : 3;
    for (let i = 0; i < n; i++) {
      const d = t.s + grau + 2 * i;
      const s = ((d % 7) + 7) % 7;
      let a = alteracaoArmadura(key.fifths, s);
      if (key.mode === 'minor' && (grau === 4 || grau === 6) && s === (t.s + 6) % 7) a += 1;
      notas.push({ s, a, dOff: grau + 2 * i });
    }
    return notas;
  }
  function qualidadeAcorde(notas) {
    const pc = notas.map(n => (SEMITONS[n.s] + n.a + 12) % 12);
    const i3 = (pc[1] - pc[0] + 12) % 12, i5 = (pc[2] - pc[0] + 12) % 12;
    if (i3 === 4 && i5 === 7) return 'maior';
    if (i3 === 3 && i5 === 7) return 'menor';
    if (i3 === 3 && i5 === 6) return 'diminuto';
    if (i3 === 4 && i5 === 8) return 'aumentado';
    return '';
  }
  function cifra(key, grau, setima = false) {
    const ns = acorde(key, grau, setima);
    const q = qualidadeAcorde(ns);
    const raiz = LETRAS[ns[0].s] + (ns[0].a > 0 ? '#' : ns[0].a < 0 ? 'b' : '');
    let c = raiz + (q === 'menor' ? 'm' : q === 'diminuto' ? '°' : q === 'aumentado' ? '+' : '');
    if (setima) c += q === 'diminuto' ? '7' : '7';
    let r = ROMANOS[grau];
    if (q === 'menor' || q === 'diminuto') r = r.toLowerCase();
    if (q === 'diminuto') r += '°';
    if (q === 'aumentado') r += '+';
    if (setima) r += '7';
    return { cifra: c, romano: r, qualidade: q, notas: ns };
  }
  function funcao(key, grau) { return (key.mode === 'minor' ? FUNCOES_MENOR : FUNCOES_MAIOR)[grau]; }

  return {
    SOLFEJO, LETRAS, SEMITONS, CORES, SIMB_ALT, NOME_ALT, FIGURAS, AFINACOES, CLAVES, MODOS, ROMANOS,
    dia, deDia, midi, deMidi, quintas, igual, nome, nomeComOitava, nomeExtenso, frequencia,
    intervalo, alteracaoArmadura, tonica, nomeTonalidade, descArmadura, escala, deQuintas,
    figura, decompor, nomeDuracao, descTempos, ticksCompasso, ticksPulso, grupoBarra, composto, descCompasso,
    posicoesArmadura, modoAlturas, acorde, cifra, funcao, qualidadeAcorde,
  };
})();

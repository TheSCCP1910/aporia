/* Modelo da partitura, modelos de peça (estilos) e utilidades de compasso e letra.

   Partitura: { v, titulo, autor, estilo, tempo, time:[n,d]|null, key:{fifths,mode}, modo (gregoriano),
                afinacao, espaco, harmonia:{compasso: {grau, setima}}, grupos:[...], pautas:[...] }
   Pauta:     { id, nome, clave, inst, grupo, letra, eventos:[...] }
   Evento:    { id, p:[alturas] (vazio = pausa), d: duração (semicolcheias; no gregoriano, pulsos),
                m: true se continua a sílaba anterior (melisma), div: tipo de divisio (gregoriano) } */
window.PV = window.PV || {};

PV.M = (() => {
  const T = PV.T;
  let seq = 0;
  const uid = () => 'e' + Date.now().toString(36) + (seq++).toString(36);

  const nota = (p, d) => ({ id: uid(), p: Array.isArray(p) ? p : [p], d });
  const pausa = d => ({ id: uid(), p: [], d });
  const pauta = (nome, clave, inst, extra = {}) => ({ id: uid(), nome, clave, inst, grupo: null, letra: '', eventos: [], ...extra });

  const ESTILOS = {
    melodia: {
      nome: 'Melodia livre', icone: '♪',
      desc: 'Uma pauta, um instrumento. O melhor lugar para começar.',
      criar: () => ({ time: [4, 4], key: { fifths: 0, mode: 'major' }, tempo: 96, espaco: 'sala', afinacao: 'igual',
        pautas: [pauta('Melodia', 'treble', 'piano')] }),
    },
    piano: {
      nome: 'Peça para piano', icone: '🎹',
      desc: 'Pauta dupla (mão direita na clave de Sol, mão esquerda na de Fá), com assistente de harmonia.',
      criar: () => ({ time: [4, 4], key: { fifths: 0, mode: 'major' }, tempo: 100, espaco: 'sala', afinacao: 'igual',
        grupos: [{ id: 'pf', tipo: 'chave', barras: true }],
        pautas: [pauta('Mão direita', 'treble', 'piano', { grupo: 'pf', abrev: 'M.D.' }), pauta('Mão esquerda', 'bass', 'piano', { grupo: 'pf', abrev: 'M.E.' })] }),
    },
    opera: {
      nome: 'Ária de ópera', icone: '🎭',
      desc: 'Uma voz lírica com letra e uma redução orquestral. A orquestra pode ser escrita pelo assistente de harmonia.',
      criar: () => ({ time: [4, 4], key: { fifths: -1, mode: 'major' }, tempo: 69, espaco: 'teatro', afinacao: 'igual',
        grupos: [{ id: 'orq', tipo: 'chave', barras: true }],
        pautas: [pauta('Soprano', 'treble', 'soprano', { letra: '', abrev: 'S.' }),
          pauta('Orquestra', 'treble', 'cordas', { grupo: 'orq', abrev: 'Orq.' }),
          pauta('Orquestra (graves)', 'bass', 'cordas', { grupo: 'orq', abrev: 'Orq.' })] }),
    },
    gregoriano: {
      nome: 'Canto gregoriano', icone: '✠',
      desc: 'Notação quadrada sobre tetragrama, modos eclesiásticos, ritmo livre e texto latino. Monofonia pura.',
      criar: () => ({ time: null, key: { fifths: 0, mode: 'major' }, modo: 1, tempo: 132, espaco: 'abadia', afinacao: 'pitagorica',
        pautas: [pauta('Schola', 'chant', 'schola_m', { letra: '' })] }),
    },
    coral: {
      nome: 'Coral a 4 vozes', icone: '⛪',
      desc: 'Soprano, contralto, tenor e baixo (SATB), como nos corais luteranos e na polifonia sacra.',
      criar: () => ({ time: [4, 4], key: { fifths: 0, mode: 'major' }, tempo: 76, espaco: 'igreja', afinacao: 'igual',
        grupos: [{ id: 'satb', tipo: 'colchete', barras: false }],
        pautas: [pauta('Soprano', 'treble', 'coro_s', { grupo: 'satb', letra: '', abrev: 'S.' }), pauta('Contralto', 'treble', 'coro_a', { grupo: 'satb', abrev: 'C.' }),
          pauta('Tenor', 'treble8vb', 'coro_t', { grupo: 'satb', abrev: 'T.' }), pauta('Baixo', 'bass', 'coro_b', { grupo: 'satb', abrev: 'B.' })] }),
    },
  };

  function criar(estilo = 'melodia', titulo) {
    const base = ESTILOS[estilo].criar();
    return {
      v: 1, titulo: titulo || 'Minha composição', autor: '', estilo,
      tempo: 96, time: [4, 4], key: { fifths: 0, mode: 'major' }, modo: 1, afinacao: 'igual', espaco: 'sala',
      harmonia: {}, grupos: [], ...base,
    };
  }

  const ehCanto = score => score.estilo === 'gregoriano';
  const ehPausa = ev => !ev.div && (!ev.p || ev.p.length === 0);

  /* ---------- Compassos ----------
     Divide os eventos de uma pauta em segmentos que não atravessam a barra de compasso.
     Cada segmento tem uma duração representável (figura simples ou pontuada); os segmentos
     de um mesmo evento ficam ligados (ligadura de prolongamento). */
  function segmentar(pautaObj, time) {
    const MT = T.ticksCompasso(time);
    const segs = [];
    let t = 0;
    pautaObj.eventos.forEach((ev, i) => {
      let resta = ev.d;
      let primeiro = true;
      while (resta > 0) {
        const m = Math.floor(t / MT), dentro = t - m * MT;
        const cabe = Math.min(resta, MT - dentro);
        const partes = dividirNoCompasso(cabe, dentro, time, ehPausa(ev));
        partes.forEach((dur, k) => {
          segs.push({ ev, i, inicio: t, d: dur, m, tick: t - m * MT, primeiro, ultimo: resta - dur === 0 && k === partes.length - 1 });
          t += dur; resta -= dur; primeiro = false;
        });
      }
    });
    for (let k = 0; k < segs.length - 1; k++) {
      if (segs[k].ev === segs[k + 1].ev && !ehPausa(segs[k].ev)) segs[k].liga = true;
    }
    return { segs, total: t, compassos: MT ? Math.ceil(t / MT) : 0, MT };
  }
  // Dentro de um compasso, decompõe uma duração respeitando os tempos quando possível.
  function dividirNoCompasso(dur, inicio, time, pausa) {
    const fig = T.figura(dur);
    const pulso = T.ticksPulso(time);
    if (pausa) {
      // Pausas não escondem os tempos: cada pedaço começa alinhado ao próprio valor
      // (no 4/4, depois de uma semínima vêm pausa de semínima + pausa de mínima).
      if (inicio === 0 && dur === T.ticksCompasso(time)) return [dur];
      const cands = T.composto(time) ? [12, 6, 2, 1] : [16, 8, 4, 2, 1];
      const res = [];
      let pos = inicio, resta = dur;
      while (resta > 0) {
        const c = cands.find(x => x <= resta && pos % x === 0) || 1;
        res.push(c); pos += c; resta -= c;
      }
      return res;
    }
    if (fig) return [dur];
    const res = [];
    let pos = inicio, resta = dur;
    while (resta > 0) {
      // até o próximo tempo, se não estivermos num tempo
      let alvo = resta;
      if (pos % pulso !== 0) alvo = Math.min(resta, pulso - (pos % pulso));
      const partes = T.decompor(alvo);
      const p = partes[0];
      res.push(p); pos += p; resta -= p;
    }
    return res;
  }

  /* ---------- Letra ----------
     A letra é um texto com sílabas separadas por hífen e palavras por espaço:
     "Ky-ri-e e-le-i-son". Cada sílaba vai para a próxima nota que não seja melisma. */
  function silabas(texto) {
    const res = [];
    (texto || '').split(/\s+/).filter(Boolean).forEach(palavra => {
      const partes = palavra.split('-').filter(x => x !== '');
      partes.forEach((s, k) => res.push({ txt: s.replace(/_/g, ' '), hifen: k < partes.length - 1, inicioPalavra: k === 0 }));
    });
    return res;
  }
  // Mapa índice do evento -> { sil, hifen, melismaAte }
  function distribuirLetra(pautaObj) {
    const sil = silabas(pautaObj.letra);
    const mapa = new Map();
    let k = 0, ultimo = null;
    pautaObj.eventos.forEach((ev, i) => {
      if (ev.div || ehPausa(ev)) { ultimo = null; return; }
      if (ev.m && ultimo) { ultimo.melismaAte = i; mapa.set(i, { continua: true, dono: ultimo }); return; }
      if (k < sil.length) {
        ultimo = { ...sil[k], i, melismaAte: i };
        mapa.set(i, ultimo); k++;
      } else ultimo = null;
    });
    return { mapa, sobra: sil.slice(k) };
  }
  // Vogal cantada de uma sílaba (para a síntese vocal).
  function vogal(txt) {
    if (!txt) return 'a';
    const t = txt.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/y/g, 'i');
    if (/ae|oe/.test(t)) return 'e';
    const m = t.match(/[aeiou]/);
    if (!m) return 'a';
    // "qui", "gui": o u não é núcleo
    const sem = t.replace(/^(qu|gu)(?=[aeio])/, 'q');
    return (sem.match(/[aeiou]/) || m)[0];
  }

  /* ---------- Silabação latina automática (regras do latim eclesiástico) ---------- */
  function silabarLatim(texto) {
    return texto.split(/(\s+)/).map(p => /\s/.test(p) || p.includes('-') ? p : silabarPalavra(p)).join('');
  }
  function silabarPalavra(w) {
    const V = 'aeiouyáéíóúǽæœAEIOUYÁÉÍÓÚǼÆŒ';
    const ehV = c => V.includes(c);
    const letras = [...w];
    // núcleos: ditongos ae, oe, au; "qu"/"gu" + vogal tratam u como consoante
    const nucleos = [];
    for (let i = 0; i < letras.length; i++) {
      const c = letras[i];
      if (!ehV(c)) continue;
      const ant = (letras[i - 1] || '').toLowerCase();
      if ((c === 'u' || c === 'U') && (ant === 'q' || (ant === 'g' && ehV(letras[i + 1] || '') && (letras[i - 2] || '').toLowerCase() === 'n'))) continue;
      const prox = (letras[i + 1] || '').toLowerCase();
      if ((c.toLowerCase() === 'a' && (prox === 'e' || prox === 'u')) || (c.toLowerCase() === 'o' && prox === 'e')) {
        nucleos.push([i, i + 1]); i++; continue;
      }
      nucleos.push([i, i]);
    }
    if (nucleos.length < 2) return w;
    const cortes = [];
    for (let n = 0; n < nucleos.length - 1; n++) {
      const a = nucleos[n][1] + 1, b = nucleos[n + 1][0];
      const cons = letras.slice(a, b).join('').toLowerCase();
      let corte;
      if (cons.length === 0) corte = a;
      else if (cons.length === 1) corte = a;
      else {
        const ult2 = cons.slice(-2);
        const inseparavel = /^[bcdgptf][lr]$/.test(ult2) || ['ch', 'ph', 'th', 'gn', 'qu', 'gu'].includes(ult2);
        corte = inseparavel ? b - 2 : b - 1;
        if (cons.length === 2 && inseparavel) corte = a;
      }
      cortes.push(corte);
    }
    let res = '', ant = 0;
    cortes.forEach(c => { res += letras.slice(ant, c).join('') + '-'; ant = c; });
    return res + letras.slice(ant).join('');
  }

  /* ---------- Utilidades ---------- */
  const clonar = o => JSON.parse(JSON.stringify(o));
  function todasAsNotas(score) {
    const res = [];
    score.pautas.forEach((pt, si) => pt.eventos.forEach((ev, i) => { if (!ehPausa(ev) && !ev.div) res.push({ ev, si, i }); }));
    return res;
  }
  function acharEvento(score, id) {
    for (let si = 0; si < score.pautas.length; si++) {
      const i = score.pautas[si].eventos.findIndex(e => e.id === id);
      if (i >= 0) return { si, i, ev: score.pautas[si].eventos[i] };
    }
    return null;
  }
  // Alteração vigente para uma posição diatônica, conforme a armadura.
  function alteracaoPadrao(score, s) {
    return ehCanto(score) ? 0 : T.alteracaoArmadura(score.key.fifths, s);
  }
  function validar(score) {
    if (!score || !Array.isArray(score.pautas) || !score.pautas.length) throw new Error('Arquivo de partitura inválido');
    score.pautas.forEach(pt => {
      pt.id = pt.id || uid();
      pt.eventos = (pt.eventos || []).map(ev => ({ ...ev, id: ev.id || uid(), p: ev.p || [], d: ev.d || 4 }));
    });
    score.harmonia = score.harmonia || {};
    score.grupos = score.grupos || [];
    return score;
  }

  return {
    uid, nota, pausa, pauta, ESTILOS, criar, ehCanto, ehPausa, segmentar, silabas, distribuirLetra, vogal,
    silabarLatim, clonar, todasAsNotas, acharEvento, alteracaoPadrao, validar,
  };
})();

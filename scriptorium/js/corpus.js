/* Acesso ao corpus anotado: capítulos, versículos, tokens, vocabulário, concordância e tabelas de flexão. */
window.SC = window.SC || {};

SC.CORPUS = (() => {
  const LA = SC.LA, GR = SC.GR;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  const caps = l => SC.CURSO[l];
  const cap = (l, id) => SC.CURSO[l].find(c => c.id === id);
  const lex = l => (l === 'la' ? SC.LEX_LA : SC.LEX_GR);

  // Token normalizado
  function token(l, w, ref) {
    if (l === 'la') {
      const [txt, lemaEncl = '', cod = '', macr = ''] = w;
      const [lema, encl] = lemaEncl.split('+');
      return { l, txt, lema, encl, cod, macr, lex: SC.LEX_LA[lema], ref };
    }
    const [txt, lema, pos, cod, att] = w; // att: onde a forma é atestada (só nas narrativas do curso)
    return { l, txt, lema, pos, cod, att, lex: SC.LEX_GR[lema], ref };
  }
  function versos(l, c) {
    if (!c.trecho) return [];
    return SC.TEXTOS[l][c.trecho].map(v => ({ v: v.v, toks: v.w.map((w, i) => token(l, w, { cap: c.id, v: v.v, i })) }));
  }
  const limpo = t => t.txt.replace(/[.,:;·?!()’'⸀⸂⸃]/g, '');

  // Primeira aparição de cada lema e frequência total
  const cache = {};
  function indice(l) {
    if (cache[l]) return cache[l];
    const primeiro = {}, freq = {}, ocorr = {};
    caps(l).forEach((c, k) => versos(l, c).forEach(v => v.toks.forEach(t => {
      if (!(t.lema in primeiro)) primeiro[t.lema] = { cap: c.id, k, v: v.v, i: t.ref.i };
      freq[t.lema] = (freq[t.lema] || 0) + 1;
      (ocorr[t.lema] = ocorr[t.lema] || []).push(t);
    })));
    return (cache[l] = { primeiro, freq, ocorr });
  }
  function lemasDe(l, capIds) {
    const set = new Set();
    caps(l).filter(c => !capIds || capIds.includes(c.id)).forEach(c => versos(l, c).forEach(v => v.toks.forEach(t => set.add(t.lema))));
    return [...set].filter(x => lex(l)[x]);
  }
  function tokensDe(l, capIds) {
    const res = [];
    caps(l).filter(c => !capIds || capIds.includes(c.id)).forEach(c => versos(l, c).forEach(v => v.toks.forEach(t => res.push({ t, verso: v, cap: c }))));
    return res;
  }

  /* ---------- descrições ---------- */
  const CAT_LA = { n: 'substantivo', np: 'nome próprio', a: 'adjetivo', v: 'verbo', pr: 'pronome', num: 'numeral', adv: 'advérbio', praep: 'preposição', conj: 'conjunção', int: 'interjeição' };
  const GEN = { m: 'masculino', f: 'feminino', n: 'neutro', c: 'masculino e feminino' };
  const DECL = { 1: '1ª declinação', 2: '2ª declinação', 3: '3ª declinação', 4: '4ª declinação', 5: '5ª declinação' };
  const CONJ = { 1: '1ª conjugação', 2: '2ª conjugação', 3: '3ª conjugação', '3i': '3ª conjugação (em -iō)', 4: '4ª conjugação', irr: 'irregular' };
  function categoria(t) {
    if (t.l === 'gr') return GR.POS[t.pos] || '';
    const e = t.lex; if (!e) return '';
    const p = [CAT_LA[e.p] || e.p];
    if (e.p === 'n' && e.g) p.push(GEN[e.g]);
    if ((e.p === 'n' || e.p === 'np') && e.d) p.push(DECL[e.d]);
    if (e.p === 'v') { if (e.dep) p.push('depoente'); if (e.c) p.push(CONJ[e.c]); }
    if (e.p === 'np' && !e.d) p.push('indeclinável');
    return p.join(' · ');
  }
  function morf(t) { return LA.descrever(t.cod, t.lex && t.lex.dep); }
  const ABR = { caso: { N: 'nom', G: 'gen', D: 'dat', A: 'acc', B: 'abl', V: 'voc' }, tempo: { P: 'pres', I: 'impf', F: 'fut', A: 'aor', X: 'perf', Y: 'mqp', Z: 'fut.perf' }, modo: { I: 'ind', S: 'subj', D: 'imp', N: 'inf', P: 'part', O: 'opt', G: 'ger', V: 'gerv', U: 'sup' }, voz: { A: 'at', M: 'méd', P: 'pas' } };
  function morfCurta(cod) {
    if (!cod || /^-+$/.test(cod)) return '';
    const [p, t, v, m, c, n, g] = cod.split('');
    if (m !== '-' && m !== 'P' && m !== 'V' && m !== 'G') return [p !== '-' ? p + (n === 'S' ? 'sg' : 'pl') : '', ABR.tempo[t], ABR.modo[m], ABR.voz[v]].filter(Boolean).join('.');
    const nom = [ABR.caso[c], n === 'S' ? 'sg' : n === 'P' ? 'pl' : '', g !== '-' ? g.toLowerCase() : ''].filter(Boolean).join('.');
    return m === 'P' ? 'part.' + ABR.tempo[t] + ' ' + nom : nom;
  }
  const glosaCurta = e => e ? e.pt.split(/[;,(]/)[0].trim() : '';

  /* ---------- tabelas de flexão (latim, geradas) ---------- */
  const NOMECASO = { N: 'nominativo', G: 'genitivo', D: 'dativo', A: 'acusativo', B: 'ablativo', V: 'vocativo' };
  const prim = f => (f ? String(f).split('|')[0] : '—');
  function tabelaDecl(lema, modo) {
    const e = SC.LEX_LA[lema]; if (!e) return '';
    const F = LA.formas(e);
    const cel = k => `<td class="term">${esc(prim(F[k]))}</td>`;
    if (modo === 'ptc') {
      const linhas = 'NGDABV'.split('').map(c => `<tr><th>${NOMECASO[c]}</th>${['M', 'F', 'N'].map(g => cel('-PAP' + c + 'S' + g + '-')).join('')}${['M', 'F', 'N'].map(g => cel('-PAP' + c + 'P' + g + '-')).join('')}</tr>`).join('');
      return `<div class="scroll"><table class="par"><caption>${esc(e.h)} — particípio presente</caption><tr><th></th><th>sg. m.</th><th>sg. f.</th><th>sg. n.</th><th>pl. m.</th><th>pl. f.</th><th>pl. n.</th></tr>${linhas}</table></div>`;
    }
    if (e.p === 'n') {
      const g = e.g === 'c' ? 'M' : e.g.toUpperCase();
      const casos = 'NGDABV'.split('').filter(c => F['----' + c + 'S' + g + '-'] || F['----' + c + 'P' + g + '-']);
      return `<div class="scroll"><table class="par"><caption>${esc(e.h)}</caption><tr><th></th><th>singular</th><th>plural</th></tr>${casos.map(c => `<tr><th>${NOMECASO[c]}</th>${cel('----' + c + 'S' + g + '-')}${cel('----' + c + 'P' + g + '-')}</tr>`).join('')}</table></div>`;
    }
    const temGen = Object.keys(F).some(k => k[6] === 'M');
    if (!temGen) { // ego, tu, sui
      const casos = 'NGDABV'.split('').filter(c => F['----' + c + 'S--'] || F['----' + c + 'P--']);
      return `<div class="scroll"><table class="par"><caption>${esc(e.h)}</caption><tr><th></th><th>singular</th><th>plural</th></tr>${casos.map(c => `<tr><th>${NOMECASO[c]}</th>${cel('----' + c + 'S--')}${cel('----' + c + 'P--')}</tr>`).join('')}</table></div>`;
    }
    const casos = 'NGDABV'.split('').filter(c => ['M', 'F', 'N'].some(g => F['----' + c + 'S' + g + '-'] || F['----' + c + 'P' + g + '-']));
    const t = num => `<table class="par"><caption>${esc(e.h)} — ${num === 'S' ? 'singular' : 'plural'}</caption><tr><th></th><th>masc.</th><th>fem.</th><th>neutro</th></tr>${casos.map(c => `<tr><th>${NOMECASO[c]}</th>${['M', 'F', 'N'].map(g => cel('----' + c + num + g + '-')).join('')}</tr>`).join('')}</table>`;
    return `<div class="tabelas scroll">${t('S')}${t('P')}</div>`;
  }
  const NOMETEMPO = { PAI: 'presente', IAI: 'imperfeito', FAI: 'futuro', XAI: 'perfeito', YAI: 'mais-que-perfeito', ZAI: 'futuro perfeito', PAS: 'subj. presente', IAS: 'subj. imperfeito', PPI: 'presente passivo', IPI: 'imperfeito passivo', FPI: 'futuro passivo', PPS: 'subj. presente passivo' };
  const PESSOA = ['1S', '2S', '3S', '1P', '2P', '3P'];
  const NOMEPESSOA = ['1ª sg.', '2ª sg.', '3ª sg.', '1ª pl.', '2ª pl.', '3ª pl.'];
  function tabelaConj(lema, tempos) {
    const e = SC.LEX_LA[lema]; if (!e) return '';
    const F = LA.formas(e);
    const ts = tempos.filter(t => PESSOA.some(p => F[p[0] + t + '-' + p[1] + '--']));
    if (!ts.length) return '';
    return `<div class="scroll"><table class="par"><caption>${esc(e.h)}</caption><tr><th></th>${ts.map(t => `<th>${NOMETEMPO[t] || t}</th>`).join('')}</tr>${PESSOA.map((p, i) => `<tr><th>${NOMEPESSOA[i]}</th>${ts.map(t => `<td class="term">${esc(prim(F[p[0] + t + '-' + p[1] + '--']))}</td>`).join('')}</tr>`).join('')}</table></div>`;
  }
  function tabelaGr(nome) {
    const t = SC.TAB_GR[nome];
    if (nome === 'alfabeto') return `<div class="alfabeto">${SC.ALFABETO.map(a => `<button data-letra="${esc(a[1].split(' ')[0])}"><div class="lt" lang="grc">${a[0]} ${a[1]}</div><div class="ln"><b>${a[3]}</b> · ${esc(a[4])}<br>erasm.: ${esc(a[5])}<br>mod.: ${esc(a[6])}</div></button>`).join('')}</div>`;
    if (!t) return '';
    return `<div class="scroll"><table class="par" lang="grc"><tr>${t.cab.map(c => `<th>${esc(c)}</th>`).join('')}</tr>${t.lin.map(l => `<tr><th>${esc(l[0])}</th>${l.slice(1).map(x => `<td>${esc(x)}</td>`).join('')}</tr>`).join('')}</table></div>`;
  }
  // Expande {{decl:x}}, {{decl:x:ptc}}, {{conj:x:A,B}}, {{gr:nome}}
  function expandir(html) {
    return html.replace(/\{\{(decl|conj|gr):([^}:]+)(?::([^}]+))?\}\}/g, (m, tipo, a, b) => {
      if (tipo === 'decl') return tabelaDecl(a, b);
      if (tipo === 'conj') return tabelaConj(a, (b || 'PAI').split(','));
      return tabelaGr(a);
    });
  }

  // Formas para exercícios: para latim, do gerador; para grego, as atestadas no NT.
  function formasDe(t) {
    if (t.l === 'la') {
      const F = LA.formas(t.lex);
      return Object.entries(F).map(([cod, f]) => ({ cod, f: prim(f) }));
    }
    const F = (SC.FORMAS_GR || {})[t.lema] || {};
    return Object.entries(F).map(([cod, f]) => ({ cod, f }));
  }
  const PARALELO = {
    la: { gn1a: ['gn1lxxa'], gn1b: ['gn1lxxa', 'gn1lxxb'], gn1c: ['gn1lxxb'], ps22: ['ps22lxx'], mt6: ['mt6'], mt5: ['mt5'], io1: ['jo1a', 'jo1b'], lc2: ['lc2'], lc15: ['lc15'] },
    gr: { gn1lxxa: ['gn1a', 'gn1b'], gn1lxxb: ['gn1b', 'gn1c'], ps22lxx: ['ps22'], mt6: ['mt6'], mt5: ['mt5'], jo1a: ['io1'], jo1b: ['io1'], lc2: ['lc2'], lc15: ['lc15'] },
  };
  function paralelo(l, trecho, v) {
    const outra = l === 'la' ? 'gr' : 'la';
    for (const tr of (PARALELO[l][trecho] || [])) {
      const vs = SC.TEXTOS[outra][tr].find(x => x.v === v);
      if (vs) return { l: outra, texto: vs.w.map(w => w[0]).join(' ') };
    }
    return null;
  }

  return { caps, cap, lex, versos, token, limpo, indice, lemasDe, tokensDe, categoria, morf, morfCurta, glosaCurta, tabelaDecl, tabelaConj, tabelaGr, expandir, formasDe, paralelo, esc, prim };
})();

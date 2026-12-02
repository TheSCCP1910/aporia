/* Morfologia latina: gera as formas (com quantidades vocálicas) a partir da entrada do léxico.
   Serve para: tabelas de declinação e conjugação, jogos de terminações e conferência das anotações.

   Código morfológico de 8 posições (o mesmo esquema do MorphGNT, estendido ao latim):
     pessoa · tempo · voz · modo · caso · número · gênero · grau
     tempo: P presente, I imperfeito, F futuro, X perfeito, Y mais-que-perfeito, Z futuro perfeito (A aoristo, no grego)
     voz: A ativa, P passiva (depoentes: forma passiva), M média (grego)
     modo: I indicativo, S subjuntivo, D imperativo, N infinitivo, P particípio, G gerúndio, V gerundivo, O optativo
     caso: N G D A B(ablativo) V(vocativo) · número: S P · gênero: M F N · grau: C comparativo, S superlativo */
window.SC = window.SC || {};

SC.LA = (() => {
  const CASOS = ['N', 'G', 'D', 'A', 'B', 'V'];
  const tira = s => s.normalize('NFD').replace(/[̄̆]/g, '').normalize('NFC');
  // Normaliza para comparar a grafia da Vulgata Clementina com a clássica.
  const norm = s => tira(String(s).toLowerCase()).replace(/æ/g, 'ae').replace(/œ/g, 'oe').replace(/j/g, 'i').replace(/v/g, 'u')
    .replace(/[āēīōūȳ]/g, c => ({ ā: 'a', ē: 'e', ī: 'i', ō: 'o', ū: 'u', ȳ: 'y' })[c]);
  const curta = s => s.replace(/[āēīōū](?=(nt|nd|m|t|r|ntur)$)/, c => ({ ā: 'a', ē: 'e', ī: 'i', ō: 'o', ū: 'u' })[c]);

  /* ---------------- substantivos ---------------- */
  const D1 = { NS: 'a', GS: 'ae', DS: 'ae', AS: 'am', BS: 'ā', VS: 'a', NP: 'ae', GP: 'ārum', DP: 'īs', AP: 'ās', BP: 'īs', VP: 'ae' };
  const D2M = { NS: 'us', GS: 'ī', DS: 'ō', AS: 'um', BS: 'ō', VS: 'e', NP: 'ī', GP: 'ōrum', DP: 'īs', AP: 'ōs', BP: 'īs', VP: 'ī' };
  const D2N = { NS: 'um', GS: 'ī', DS: 'ō', AS: 'um', BS: 'ō', VS: 'um', NP: 'a', GP: 'ōrum', DP: 'īs', AP: 'a', BP: 'īs', VP: 'a' };
  const D4 = { NS: 'us', GS: 'ūs', DS: 'uī', AS: 'um', BS: 'ū', VS: 'us', NP: 'ūs', GP: 'uum', DP: 'ibus', AP: 'ūs', BP: 'ibus', VP: 'ūs' };
  const D4N = { NS: 'ū', GS: 'ūs', DS: 'ū', AS: 'ū', BS: 'ū', VS: 'ū', NP: 'ua', GP: 'uum', DP: 'ibus', AP: 'ua', BP: 'ibus', VP: 'ua' };

  function declinarNome(e) {
    const [nom, gen] = e.f;
    const g = e.g === 'n' ? 'n' : 'mf';
    const r = {};
    if (e.d === 1) { const st = gen.slice(0, -2); for (const k in D1) r[k] = k === 'NS' || k === 'VS' ? nom : st + D1[k]; }
    else if (e.d === 2) {
      const st = gen.slice(0, -1);
      const T = g === 'n' ? D2N : D2M;
      for (const k in T) r[k] = st + T[k];
      r.NS = nom;
      if (g === 'n') { r.AS = nom; r.VS = nom; } else if (!nom.endsWith('us')) r.VS = nom;
      else if (/ius$/.test(nom)) r.VS = nom.slice(0, -3) + 'ī';
    } else if (e.d === 3) {
      const st = gen.slice(0, -2);
      const pura = e.i === 2;
      Object.assign(r, { NS: nom, GS: gen, DS: st + 'ī', AS: g === 'n' ? nom : st + 'em', BS: st + (pura ? 'ī' : 'e'), VS: nom,
        NP: st + (g === 'n' ? (pura ? 'ia' : 'a') : 'ēs'), GP: st + (e.i ? 'ium' : 'um'), DP: st + 'ibus', BP: st + 'ibus' });
      r.AP = r.NP; r.VP = r.NP;
    } else if (e.d === 4) { const st = gen.slice(0, -2); const T = g === 'n' ? D4N : D4; for (const k in T) r[k] = st + T[k]; r.NS = nom; }
    else if (e.d === 5) {
      const st = nom.slice(0, -2);
      const ei = /[ie]$/.test(st) ? 'ēī' : 'eī';
      Object.assign(r, { NS: nom, GS: st + ei, DS: st + ei, AS: st + 'em', BS: st + 'ē', VS: nom, NP: st + 'ēs', GP: st + 'ērum', DP: st + 'ēbus', AP: st + 'ēs', BP: st + 'ēbus', VP: st + 'ēs' });
    }
    if (e.o) Object.assign(r, e.o);
    const res = {};
    for (const k in r) {
      if (e.pl && k[1] === 'S') continue;
      if (e.sg && k[1] === 'P') continue;
      res['----' + k[0] + k[1] + (e.g === 'c' ? 'M' : e.g.toUpperCase()) + '-'] = r[k];
      if (e.g === 'c') res['----' + k[0] + k[1] + 'F-'] = r[k];
    }
    return res;
  }

  /* ---------------- adjetivos ---------------- */
  function adj12(m, f, n, pron) {
    const sm = m.endsWith('us') ? m.slice(0, -2) : null;
    const stf = f.slice(0, -1);
    const r = {};
    for (const k in D2M) r[k + 'M'] = (sm !== null ? sm : stf) + D2M[k];
    r.NSM = m; r.VSM = m.endsWith('us') ? sm + 'e' : m;
    for (const k in D1) r[k + 'F'] = stf + D1[k];
    r.NSF = f; r.VSF = f;
    for (const k in D2N) r[k + 'N'] = stf + D2N[k];
    r.NSN = n; r.ASN = n; r.VSN = n;
    if (pron) { ['M', 'F', 'N'].forEach(g => { r['GS' + g] = stf + 'īus'; r['DS' + g] = stf + 'ī'; }); }
    return r;
  }
  function adj3(e) {
    const f = e.f;
    let m, fe, n, st;
    if (f.length === 3) { [m, fe, n] = f; st = fe.slice(0, -2); }
    else if (f.length === 2 && f[1].endsWith('e')) { m = fe = f[0]; n = f[1]; st = n.slice(0, -1); }
    else { m = fe = n = f[0]; st = f[1].slice(0, -2); }
    const cons = e.d === '3c'; // comparativos e alguns adjetivos de tema consonântico
    const r = {};
    ['M', 'F', 'N'].forEach(g => {
      const nomS = g === 'M' ? m : g === 'F' ? fe : n;
      Object.assign(r, {
        ['NS' + g]: nomS, ['VS' + g]: nomS, ['GS' + g]: st + 'is', ['DS' + g]: st + 'ī',
        ['AS' + g]: g === 'N' ? nomS : st + 'em', ['BS' + g]: st + (cons ? 'e' : 'ī'),
        ['NP' + g]: st + (g === 'N' ? (cons ? 'a' : 'ia') : 'ēs'), ['GP' + g]: st + (cons ? 'um' : 'ium'),
        ['DP' + g]: st + 'ibus', ['BP' + g]: st + 'ibus',
      });
      r['AP' + g] = r['NP' + g]; r['VP' + g] = r['NP' + g];
    });
    // particípios presentes: ablativo em -e quando usados como particípio
    if (e.ptc) ['M', 'F', 'N'].forEach(g => { r['BS' + g] = st + 'e'; });
    return r;
  }
  function declinarAdj(e, grau = '-') {
    let r;
    if (e.d === '12') r = adj12(e.f[0], e.f[1], e.f[2], e.pron);
    else r = adj3(e);
    if (e.o) Object.assign(r, e.o);
    const res = {};
    for (const k in r) res['----' + k + grau] = r[k];
    return res;
  }
  function radicalAdj(e) {
    if (e.d === '12') return e.f[1].slice(0, -1);
    if (e.f.length === 3) return e.f[1].slice(0, -2);
    if (e.f.length === 2 && e.f[1].endsWith('e')) return e.f[1].slice(0, -1);
    return e.f[1].slice(0, -2);
  }
  function comparativo(cm, cn) {
    const st = cm.replace(/or$/, 'ōr');
    const r = {};
    ['M', 'F', 'N'].forEach(g => {
      const nomS = g === 'N' ? cn : cm;
      Object.assign(r, { ['NS' + g]: nomS, ['VS' + g]: nomS, ['GS' + g]: st + 'is', ['DS' + g]: st + 'ī', ['AS' + g]: g === 'N' ? cn : st + 'em', ['BS' + g]: st + 'e',
        ['NP' + g]: st + (g === 'N' ? 'a' : 'ēs'), ['GP' + g]: st + 'um', ['DP' + g]: st + 'ibus', ['BP' + g]: st + 'ibus' });
      r['AP' + g] = r['NP' + g]; r['VP' + g] = r['NP' + g];
    });
    return r;
  }
  // Positivo, comparativo e superlativo (regulares, ou irregulares dados em e.c / e.s).
  function graus(e) {
    const res = declinarAdj(e);
    const st = radicalAdj(e);
    const [cm, cn] = e.c || [st + 'ior', st + 'ius'];
    const cr = comparativo(cm, cn);
    for (const k in cr) res['----' + k + 'C'] = cr[k];
    const sup = e.s || (e.f[0].endsWith('er') ? e.f[0] + 'rimus' : st + 'issimus');
    const sr = adj12(sup, sup.slice(0, -2) + 'a', sup.slice(0, -2) + 'um');
    for (const k in sr) res['----' + k + 'S'] = sr[k];
    return res;
  }

  /* ---------------- verbos ---------------- */
  const PN = ['1S', '2S', '3S', '1P', '2P', '3P'];
  const putPN = (res, tvm, formas) => formas.forEach((f, i) => { if (f) res[PN[i][0] + tvm + '-' + PN[i][1] + '--'] = f; });
  const ATIV = ['ō', 's', 't', 'mus', 'tis', 'nt'];

  function temas(e) {
    const [p1, inf, pf, sup] = e.pp;
    const c = e.c;
    let pres;
    if (c === 1) pres = inf.slice(0, -3) + 'ā';
    else if (c === 2) pres = inf.slice(0, -3) + 'ē';
    else if (c === 4) pres = inf.slice(0, -3) + 'ī';
    else pres = inf.slice(0, -3); // 3 e 3i: tema consonântico
    if (e.dep) { // depoentes: inf passivo
      if (c === 1) pres = inf.slice(0, -3) + 'ā'; else if (c === 2) pres = inf.slice(0, -3) + 'ē'; else if (c === 4) pres = inf.slice(0, -3) + 'ī';
      else pres = inf.slice(0, -1);
    }
    const perf = !e.dep && pf ? pf.replace(/ī$/, '') : null;
    let supino = null;
    if (e.dep) supino = pf ? pf.replace(/us sum$/, '') : null;
    else if (sup) supino = sup.replace(/um$/, '').replace(/us$/, '');
    return { pres, perf, sup: supino, p1 };
  }

  function conjugar(e) {
    if (e.c === 'irr') return irregular(e);
    const res = {};
    const { pres, perf, sup } = temas(e);
    const c = e.c;
    const raiz = pres.replace(/[āēī]$/, '');
    const A = !e.dep, P = !e.semPassiva || e.dep;
    const ei = c === 1 ? raiz : c === 2 ? raiz + 'e' : c === 4 || c === '3i' ? raiz + 'i' : raiz;
    // presente indicativo
    if (A) {
      if (c === 1) putPN(res, 'PAI', [raiz + 'ō', raiz + 'ās', raiz + 'at', raiz + 'āmus', raiz + 'ātis', raiz + 'ant']);
      if (c === 2) putPN(res, 'PAI', [raiz + 'eō', raiz + 'ēs', raiz + 'et', raiz + 'ēmus', raiz + 'ētis', raiz + 'ent']);
      if (c === 3) putPN(res, 'PAI', [raiz + 'ō', raiz + 'is', raiz + 'it', raiz + 'imus', raiz + 'itis', raiz + 'unt']);
      if (c === '3i') putPN(res, 'PAI', [raiz + 'iō', raiz + 'is', raiz + 'it', raiz + 'imus', raiz + 'itis', raiz + 'iunt']);
      if (c === 4) putPN(res, 'PAI', [raiz + 'iō', raiz + 'īs', raiz + 'it', raiz + 'īmus', raiz + 'ītis', raiz + 'iunt']);
    }
    if (P) {
      if (c === 1) putPN(res, 'PPI', [raiz + 'or', raiz + 'āris', raiz + 'ātur', raiz + 'āmur', raiz + 'āminī', raiz + 'antur']);
      if (c === 2) putPN(res, 'PPI', [raiz + 'eor', raiz + 'ēris', raiz + 'ētur', raiz + 'ēmur', raiz + 'ēminī', raiz + 'entur']);
      if (c === 3) putPN(res, 'PPI', [raiz + 'or', raiz + 'eris', raiz + 'itur', raiz + 'imur', raiz + 'iminī', raiz + 'untur']);
      if (c === '3i') putPN(res, 'PPI', [raiz + 'ior', raiz + 'eris', raiz + 'itur', raiz + 'imur', raiz + 'iminī', raiz + 'iuntur']);
      if (c === 4) putPN(res, 'PPI', [raiz + 'ior', raiz + 'īris', raiz + 'ītur', raiz + 'īmur', raiz + 'īminī', raiz + 'iuntur']);
    }
    // imperfeito
    const ba = c === 1 ? raiz + 'ābā' : c === 2 ? raiz + 'ēbā' : (c === 3 ? raiz + 'ēbā' : raiz + 'iēbā');
    if (A) putPN(res, 'IAI', [ba.slice(0, -1) + 'am', ba + 's', ba.slice(0, -1) + 'at', ba + 'mus', ba + 'tis', ba.slice(0, -1) + 'ant']);
    if (P) putPN(res, 'IPI', [ba.slice(0, -1) + 'ar', ba + 'ris', ba + 'tur', ba + 'mur', ba + 'minī', ba.slice(0, -1) + 'antur']);
    // futuro
    if (c === 1 || c === 2) {
      const b = c === 1 ? raiz + 'āb' : raiz + 'ēb';
      if (A) putPN(res, 'FAI', [b + 'ō', b + 'is', b + 'it', b + 'imus', b + 'itis', b + 'unt']);
      if (P) putPN(res, 'FPI', [b + 'or', b + 'eris', b + 'itur', b + 'imur', b + 'iminī', b + 'untur']);
    } else {
      const s = c === 3 ? raiz : raiz + 'i';
      if (A) putPN(res, 'FAI', [s + 'am', s + 'ēs', s + 'et', s + 'ēmus', s + 'ētis', s + 'ent']);
      if (P) putPN(res, 'FPI', [s + 'ar', s + 'ēris', s + 'ētur', s + 'ēmur', s + 'ēminī', s + 'entur']);
    }
    // subjuntivo presente
    if (c === 1) {
      if (A) putPN(res, 'PAS', [raiz + 'em', raiz + 'ēs', raiz + 'et', raiz + 'ēmus', raiz + 'ētis', raiz + 'ent']);
      if (P) putPN(res, 'PPS', [raiz + 'er', raiz + 'ēris', raiz + 'ētur', raiz + 'ēmur', raiz + 'ēminī', raiz + 'entur']);
    } else {
      const s = c === 3 ? raiz : c === 2 ? raiz + 'e' : raiz + 'i';
      if (A) putPN(res, 'PAS', [s + 'am', s + 'ās', s + 'at', s + 'āmus', s + 'ātis', s + 'ant']);
      if (P) putPN(res, 'PPS', [s + 'ar', s + 'āris', s + 'ātur', s + 'āmur', s + 'āminī', s + 'antur']);
    }
    // infinitivo e subjuntivo imperfeito
    const infA = c === 3 || c === '3i' ? raiz + 'ere' : pres + 're';
    const infP = c === 3 || c === '3i' ? raiz + 'ī' : pres + 'rī';
    if (A) res['-PAN----'] = infA;
    if (P) res['-PPN----'] = infP;
    const ri = infA; // tema do subjuntivo imperfeito
    if (A) putPN(res, 'IAS', [ri + 'm', ri.replace(/e$/, 'ē') + 's', ri + 't', ri.replace(/e$/, 'ē') + 'mus', ri.replace(/e$/, 'ē') + 'tis', ri + 'nt']);
    if (P) putPN(res, 'IPS', [ri + 'r', ri.replace(/e$/, 'ē') + 'ris', ri.replace(/e$/, 'ē') + 'tur', ri.replace(/e$/, 'ē') + 'mur', ri.replace(/e$/, 'ē') + 'minī', ri + 'ntur']);
    // imperativo presente
    if (A) {
      const sg = e.impSg || (c === 3 || c === '3i' ? raiz + 'e' : pres);
      res['2PAD-S--'] = sg;
      res['2PAD-P--'] = c === 3 || c === '3i' ? raiz + 'ite' : pres + 'te';
    }
    if (P) {
      res['2PPD-S--'] = c === 3 || c === '3i' ? raiz + 'ere' : pres + 're';
      res['2PPD-P--'] = res['2PPI-P--'];
    }
    // perfeito
    if (perf) {
      putPN(res, 'XAI', [perf + 'ī', perf + 'istī', perf + 'it', perf + 'imus', perf + 'istis', perf + 'ērunt|' + perf + 'ēre']);
      putPN(res, 'YAI', ['eram', 'erās', 'erat', 'erāmus', 'erātis', 'erant'].map(x => perf + x));
      putPN(res, 'ZAI', ['erō', 'eris', 'erit', 'erimus', 'eritis', 'erint'].map(x => perf + x));
      putPN(res, 'XAS', ['erim', 'erīs', 'erit', 'erīmus', 'erītis', 'erint'].map(x => perf + x));
      putPN(res, 'YAS', ['issem', 'issēs', 'isset', 'issēmus', 'issētis', 'issent'].map(x => perf + x));
      res['-XAN----'] = perf + 'isse';
      if (/[āēī]v$/.test(perf) && !e.semSincope) { // formas sincopadas, como variantes: -āvistī > -āstī, -āvissem > -āssem, -āvisse > -āsse
        const s = perf.slice(0, -1);
        res['2XAI-S--'] += '|' + s + 'stī'; res['2XAI-P--'] += '|' + s + 'stis'; res['3XAI-P--'] += '|' + s + 'runt';
        ['ssem', 'ssēs', 'sset', 'ssēmus', 'ssētis', 'ssent'].forEach((x, i) => { const k = PN[i][0] + 'YAS-' + PN[i][1] + '--'; res[k] += '|' + s + x; });
        res['-XAN----'] += '|' + s + 'sse';
        if (/īv$/.test(perf)) res['3XAI-S--'] += '|' + perf.slice(0, -2) + 'iit';
      }
    }
    // particípios, gerúndio, gerundivo
    const ptcPres = c === 1 ? raiz + 'āns' : c === 2 ? raiz + 'ēns' : c === 3 ? raiz + 'ēns' : raiz + 'iēns';
    const ptcGen = ptcPres.replace(/ns$/, 'ntis').replace(/[āē](?=ntis)/, m => ({ ā: 'a', ē: 'e' })[m]);
    const add = (r, modo) => { for (const k in r) res['-' + modo + k.slice(4)] = r[k]; };
    const ptcP = adj3({ f: [ptcPres, ptcGen], ptc: true });
    for (const k in ptcP) res['-PAP' + k + '-'] = ptcP[k];
    const ger = ptcGen.replace(/ntis$/, 'nd');
    ['G', 'D', 'A', 'B'].forEach((cs, i) => { res['-P-G' + cs + 'SN-'] = ger + ['ī', 'ō', 'um', 'ō'][i]; });
    const gdv = adj12(ger + 'us', ger + 'a', ger + 'um');
    for (const k in gdv) res['-P-V' + k + '-'] = gdv[k];
    if (sup) {
      const pp = adj12(sup + 'us', sup + 'a', sup + 'um');
      for (const k in pp) res[(e.dep ? '-XPP' : '-XPP') + k + '-'] = pp[k];
      const fa = adj12(sup + 'ūrus', sup + 'ūra', sup + 'ūrum');
      for (const k in fa) res['-FAP' + k + '-'] = fa[k];
      res['---U----'] = sup + 'um';
    }
    void add;
    if (e.o) Object.assign(res, e.o);
    return res;
  }

  /* ---------------- verbos irregulares ---------------- */
  function irregular(e) {
    const res = {};
    const pre = e.pre || '';
    const b = e.base;
    // assimilações e vogais de ligação dos compostos
    const P = (f) => {
      if (!pre) return f;
      if (b === 'sum' && pre === 'prō' && /^e/.test(f)) return 'prōd' + f;
      if (b === 'sum' && pre === 'dē') return 'dē' + f;
      return pre + f;
    };
    const put = (tvm, fs) => putPN(res, tvm, fs.map(f => f && P(f)));
    if (b === 'sum' || b === 'possum') {
      const pos = b === 'possum';
      const pf = (s, t) => pos ? (/^s/.test(t) ? 'pos' + t : 'pot' + t) : t;
      put('PAI', ['sum', 'es', 'est', 'sumus', 'estis', 'sunt'].map(x => pf('', x)));
      put('IAI', ['eram', 'erās', 'erat', 'erāmus', 'erātis', 'erant'].map(x => pf('', x)));
      put('FAI', ['erō', 'eris', 'erit', 'erimus', 'eritis', 'erunt'].map(x => pf('', x)));
      put('PAS', ['sim', 'sīs', 'sit', 'sīmus', 'sītis', 'sint'].map(x => pf('', x)));
      put('IAS', pos ? ['possem', 'possēs', 'posset', 'possēmus', 'possētis', 'possent'] : ['essem', 'essēs', 'esset', 'essēmus', 'essētis', 'essent']);
      const perf = pos ? 'potu' : 'fu';
      put('XAI', ['ī', 'istī', 'it', 'imus', 'istis', 'ērunt'].map(x => perf + x));
      put('YAI', ['eram', 'erās', 'erat', 'erāmus', 'erātis', 'erant'].map(x => perf + x));
      put('ZAI', ['erō', 'eris', 'erit', 'erimus', 'eritis', 'erint'].map(x => perf + x));
      put('XAS', ['erim', 'erīs', 'erit', 'erīmus', 'erītis', 'erint'].map(x => perf + x));
      put('YAS', ['issem', 'issēs', 'isset', 'issēmus', 'issētis', 'issent'].map(x => perf + x));
      res['-PAN----'] = P(pos ? 'posse' : 'esse');
      res['-XAN----'] = P(perf + 'isse');
      if (!pos) { res['2PAD-S--'] = P('es'); res['2PAD-P--'] = P('este'); }
      if (!pos) { const fu = adj12('futūrus', 'futūra', 'futūrum'); for (const k in fu) res['-FAP' + k + '-'] = P(fu[k]); }
      if (pre === 'prae') { const pp = adj3({ f: ['praesēns', 'praesentis'], ptc: true }); for (const k in pp) res['-PAP' + k + '-'] = pp[k]; }
      if (pre === 'dē') { // dē + e > deē-: deest, deerit (sinérese na pronúncia)
        for (const k in res) res[k] = res[k].replace(/^dē(?=e)/, 'de');
      }
    } else if (b === 'eo') {
      put('PAI', ['eō', 'īs', 'it', 'īmus', 'ītis', 'eunt']);
      put('IAI', ['ībam', 'ībās', 'ībat', 'ībāmus', 'ībātis', 'ībant']);
      put('FAI', ['ībō', 'ībis', 'ībit', 'ībimus', 'ībitis', 'ībunt']);
      put('PAS', ['eam', 'eās', 'eat', 'eāmus', 'eātis', 'eant']);
      put('IAS', ['īrem', 'īrēs', 'īret', 'īrēmus', 'īrētis', 'īrent']);
      put('XAI', ['iī', 'īstī', 'iit', 'iimus', 'īstis', 'iērunt']);
      put('YAI', ['ieram', 'ierās', 'ierat', 'ierāmus', 'ierātis', 'ierant']);
      put('ZAI', ['ierō', 'ieris', 'ierit', 'ierimus', 'ieritis', 'ierint']);
      put('YAS', ['īssem', 'īssēs', 'īsset', 'īssēmus', 'īssētis', 'īssent']);
      res['-PAN----'] = P('īre'); res['-XAN----'] = P('īsse');
      res['2PAD-S--'] = P('ī'); res['2PAD-P--'] = P('īte');
      const pp = adj3({ f: ['iēns', 'euntis'], ptc: true }); for (const k in pp) res['-PAP' + k + '-'] = P(pp[k]);
      if (pre === 'ab') res['3XAI-S--'] = 'abiit';
      if (pre === 'per') { res['3YAI-S--'] = 'perierat'; }
    } else if (b === 'fero') {
      const t = e.tem || ['fer', 'tul', 'lāt']; // compostos com assimilação: afferō, attulī, allātum
      const [f, tu] = t;
      putPN(res, 'PAI', [f + 'ō', f + 's', f + 't', f + 'imus', f + 'tis', f + 'unt']);
      putPN(res, 'PPI', [f + 'or', f + 'ris', f + 'tur', f + 'imur', f + 'iminī', f + 'untur']);
      putPN(res, 'IAI', ['ēbam', 'ēbās', 'ēbat', 'ēbāmus', 'ēbātis', 'ēbant'].map(x => f + x));
      putPN(res, 'IPI', ['ēbar', 'ēbāris', 'ēbātur', 'ēbāmur', 'ēbāminī', 'ēbantur'].map(x => f + x));
      putPN(res, 'FAI', ['am', 'ēs', 'et', 'ēmus', 'ētis', 'ent'].map(x => f + x));
      putPN(res, 'PAS', ['am', 'ās', 'at', 'āmus', 'ātis', 'ant'].map(x => f + x));
      putPN(res, 'IAS', ['rem', 'rēs', 'ret', 'rēmus', 'rētis', 'rent'].map(x => f + x));
      putPN(res, 'XAI', ['ī', 'istī', 'it', 'imus', 'istis', 'ērunt'].map(x => tu + x));
      putPN(res, 'YAI', ['eram', 'erās', 'erat', 'erāmus', 'erātis', 'erant'].map(x => tu + x));
      res['-PAN----'] = f + 're'; res['-PPN----'] = f + 'rī';
      res['2PAD-S--'] = f; res['2PAD-P--'] = f + 'te';
      const pp = adj3({ f: [f + 'ēns', f + 'entis'], ptc: true }); for (const k in pp) res['-PAP' + k + '-'] = pp[k];
      const pa = adj12(t[2] + 'us', t[2] + 'a', t[2] + 'um'); for (const k in pa) res['-XPP' + k + '-'] = pa[k];
    } else if (b === 'volo' || b === 'nolo') {
      if (b === 'volo') {
        putPN(res, 'PAI', ['volō', 'vīs', 'vult', 'volumus', 'vultis', 'volunt']);
        res['-PAN----'] = 'velle';
      } else {
        putPN(res, 'PAI', ['nōlō', 'nōn vīs', 'nōn vult', 'nōlumus', 'nōn vultis', 'nōlunt']);
        res['-PAN----'] = 'nōlle'; res['2PAD-S--'] = 'nōlī'; res['2PAD-P--'] = 'nōlīte';
      }
    } else if (b === 'fio') {
      putPN(res, 'PAI', ['fīō', 'fīs', 'fit', 'fīmus', 'fītis', 'fīunt']);
      putPN(res, 'IAI', ['fīēbam', 'fīēbās', 'fīēbat', 'fīēbāmus', 'fīēbātis', 'fīēbant']);
      putPN(res, 'FAI', ['fīam', 'fīēs', 'fīet', 'fīēmus', 'fīētis', 'fīent']);
      putPN(res, 'PAS', ['fīam', 'fīās', 'fīat', 'fīāmus', 'fīātis', 'fīant']);
      putPN(res, 'IAS', ['fierem', 'fierēs', 'fieret', 'fierēmus', 'fierētis', 'fierent']);
      res['-PAN----'] = 'fierī';
      const pp = adj12('factus', 'facta', 'factum'); for (const k in pp) res['-XPP' + k + '-'] = pp[k];
    } else if (b === 'do') {
      const p = pre;
      putPN(res, 'PAI', ['dō', 'dās', 'dat', 'damus', 'datis', 'dant'].map(x => p + x));
      putPN(res, 'IAI', ['dabam', 'dabās', 'dabat', 'dabāmus', 'dabātis', 'dabant'].map(x => p + x));
      putPN(res, 'FAI', ['dabō', 'dabis', 'dabit', 'dabimus', 'dabitis', 'dabunt'].map(x => p + x));
      putPN(res, 'PAS', ['dem', 'dēs', 'det', 'dēmus', 'dētis', 'dent'].map(x => p + x));
      putPN(res, 'IAS', ['darem', 'darēs', 'daret', 'darēmus', 'darētis', 'darent'].map(x => p + x));
      putPN(res, 'XAI', ['dedī', 'dedistī', 'dedit', 'dedimus', 'dedistis', 'dedērunt'].map(x => p + x));
      putPN(res, 'YAI', ['eram', 'erās', 'erat', 'erāmus', 'erātis', 'erant'].map(x => p + 'ded' + x));
      putPN(res, 'ZAI', ['erō', 'eris', 'erit', 'erimus', 'eritis', 'erint'].map(x => p + 'ded' + x));
      putPN(res, 'XAS', ['erim', 'erīs', 'erit', 'erīmus', 'erītis', 'erint'].map(x => p + 'ded' + x));
      putPN(res, 'YAS', ['issem', 'issēs', 'isset', 'issēmus', 'issētis', 'issent'].map(x => p + 'ded' + x));
      res['-XAN----'] = p + 'dedisse';
      putPN(res, 'PPI', ['dor', 'daris', 'datur', 'damur', 'daminī', 'dantur'].map(x => p + x));
      res['-PAN----'] = p + 'dare'; res['-PPN----'] = p + 'darī';
      res['2PAD-S--'] = p + 'dā'; res['2PAD-P--'] = p + 'date';
      const pp = adj12('datus', 'data', 'datum'); for (const k in pp) res['-XPP' + k + '-'] = p + pp[k];
    }
    if (e.o) Object.assign(res, e.o);
    return res;
  }

  /* ---------------- pronomes (tabelas) ---------------- */
  const PRON = {
    ego: { NS: 'ego', GS: 'meī', DS: 'mihi', AS: 'mē', BS: 'mē', NP: 'nōs', GP: 'nostrī', DP: 'nōbīs', AP: 'nōs', BP: 'nōbīs' },
    tu: { NS: 'tū', GS: 'tuī', DS: 'tibi', AS: 'tē', BS: 'tē', VS: 'tū', NP: 'vōs', GP: 'vestrī', DP: 'vōbīs', AP: 'vōs', BP: 'vōbīs', VP: 'vōs' },
    sui: { GS: 'suī', DS: 'sibi', AS: 'sē', BS: 'sē', GP: 'suī', DP: 'sibi', AP: 'sē', BP: 'sē' },
  };
  function tabelaGen(t) { // {NSM:..} com gêneros
    const r = {};
    for (const k in t) r['----' + k + '--'] = t[k];
    return r;
  }
  const G3 = (m, f, n) => ({ M: m, F: f, N: n });
  function pron3(linhas) { // linhas: {NS:[m,f,n], ...}
    const r = {};
    for (const k in linhas) ['M', 'F', 'N'].forEach((g, i) => { if (linhas[k][i]) r['----' + k + g + '-'] = linhas[k][i]; });
    return r;
  }
  const PRON3 = {
    is: { NS: ['is', 'ea', 'id'], GS: ['eius', 'eius', 'eius'], DS: ['eī', 'eī', 'eī'], AS: ['eum', 'eam', 'id'], BS: ['eō', 'eā', 'eō'],
      NP: ['eī', 'eae', 'ea'], GP: ['eōrum', 'eārum', 'eōrum'], DP: ['eīs', 'eīs', 'eīs'], AP: ['eōs', 'eās', 'ea'], BP: ['eīs', 'eīs', 'eīs'] },
    hic: { NS: ['hic', 'haec', 'hoc'], GS: ['huius', 'huius', 'huius'], DS: ['huic', 'huic', 'huic'], AS: ['hunc', 'hanc', 'hoc'], BS: ['hōc', 'hāc', 'hōc'],
      NP: ['hī', 'hae', 'haec'], GP: ['hōrum', 'hārum', 'hōrum'], DP: ['hīs', 'hīs', 'hīs'], AP: ['hōs', 'hās', 'haec'], BP: ['hīs', 'hīs', 'hīs'] },
    ille: { NS: ['ille', 'illa', 'illud'], GS: ['illīus', 'illīus', 'illīus'], DS: ['illī', 'illī', 'illī'], AS: ['illum', 'illam', 'illud'], BS: ['illō', 'illā', 'illō'],
      NP: ['illī', 'illae', 'illa'], GP: ['illōrum', 'illārum', 'illōrum'], DP: ['illīs', 'illīs', 'illīs'], AP: ['illōs', 'illās', 'illa'], BP: ['illīs', 'illīs', 'illīs'] },
    ipse: { NS: ['ipse', 'ipsa', 'ipsum'], GS: ['ipsīus', 'ipsīus', 'ipsīus'], DS: ['ipsī', 'ipsī', 'ipsī'], AS: ['ipsum', 'ipsam', 'ipsum'], BS: ['ipsō', 'ipsā', 'ipsō'],
      NP: ['ipsī', 'ipsae', 'ipsa'], GP: ['ipsōrum', 'ipsārum', 'ipsōrum'], DP: ['ipsīs', 'ipsīs', 'ipsīs'], AP: ['ipsōs', 'ipsās', 'ipsa'], BP: ['ipsīs', 'ipsīs', 'ipsīs'] },
    idem: { NS: ['īdem', 'eadem', 'idem'], GS: ['eiusdem', 'eiusdem', 'eiusdem'], DS: ['eīdem', 'eīdem', 'eīdem'], AS: ['eundem', 'eandem', 'idem'], BS: ['eōdem', 'eādem', 'eōdem'],
      NP: ['eīdem', 'eaedem', 'eadem'], GP: ['eōrundem', 'eārundem', 'eōrundem'], DP: ['eīsdem', 'eīsdem', 'eīsdem'], AP: ['eōsdem', 'eāsdem', 'eadem'], BP: ['eīsdem', 'eīsdem', 'eīsdem'] },
    qui: { NS: ['quī', 'quae', 'quod'], GS: ['cuius', 'cuius', 'cuius'], DS: ['cui', 'cui', 'cui'], AS: ['quem', 'quam', 'quod'], BS: ['quō', 'quā', 'quō'],
      NP: ['quī', 'quae', 'quae'], GP: ['quōrum', 'quārum', 'quōrum'], DP: ['quibus', 'quibus', 'quibus'], AP: ['quōs', 'quās', 'quae'], BP: ['quibus', 'quibus', 'quibus'] },
    quidam: { NS: ['quīdam', 'quaedam', 'quoddam'], GS: ['cuiusdam', 'cuiusdam', 'cuiusdam'], DS: ['cuidam', 'cuidam', 'cuidam'], AS: ['quendam', 'quandam', 'quoddam'], BS: ['quōdam', 'quādam', 'quōdam'],
      NP: ['quīdam', 'quaedam', 'quaedam'], GP: ['quōrundam', 'quārundam', 'quōrundam'], DP: ['quibusdam', 'quibusdam', 'quibusdam'], AP: ['quōsdam', 'quāsdam', 'quaedam'], BP: ['quibusdam', 'quibusdam', 'quibusdam'] },
    unusquisque: { NS: ['ūnusquisque', 'ūnaquaeque', 'ūnumquodque'], AS: ['ūnumquemque', 'ūnamquamque', 'ūnumquodque'], GS: ['ūnīuscuiusque', 'ūnīuscuiusque', 'ūnīuscuiusque'], DS: ['ūnīcuique', 'ūnīcuique', 'ūnīcuique'], BS: ['ūnōquōque', 'ūnāquāque', 'ūnōquōque'] },
    duo: { NP: ['duo', 'duae', 'duo'], GP: ['duōrum', 'duārum', 'duōrum'], DP: ['duōbus', 'duābus', 'duōbus'], AP: ['duōs', 'duās', 'duo'], BP: ['duōbus', 'duābus', 'duōbus'] },
    semetipse: { BS: ['sēmetipsō', 'sēmetipsā', 'sēmetipsō'], BP: ['sēmetipsīs', 'sēmetipsīs', 'sēmetipsīs'], AS: ['sēmetipsum', 'sēmetipsam', 'sēmetipsum'] },
    tres: { NP: ['trēs', 'trēs', 'tria'], GP: ['trium', 'trium', 'trium'], DP: ['tribus', 'tribus', 'tribus'], AP: ['trēs', 'trēs', 'tria'], BP: ['tribus', 'tribus', 'tribus'] },
    quis: { NS: ['quis', 'quis', 'quid'], GS: ['cuius', 'cuius', 'cuius'], DS: ['cui', 'cui', 'cui'], AS: ['quem', 'quem', 'quid'], BS: ['quō', 'quō', 'quō'],
      NP: ['quī', 'quae', 'quae'], GP: ['quōrum', 'quārum', 'quōrum'], DP: ['quibus', 'quibus', 'quibus'], AP: ['quōs', 'quās', 'quae'], BP: ['quibus', 'quibus', 'quibus'] },
  };

  function formas(e) {
    if (e._formas) return e._formas;
    let r = {};
    if (e.p === 'n' || e.p === 'np') r = e.d ? declinarNome(e) : {};
    else if (e.p === 'a' || e.p === 'num' && e.d) r = e.graus ? graus(e) : declinarAdj(e);
    else if (e.p === 'v') r = conjugar(e);
    else if (e.p === 'pr') {
      if (PRON[e.t]) r = tabelaGen(PRON[e.t]);
      else if (PRON3[e.t]) r = pron3(PRON3[e.t]);
      else if (e.d) r = declinarAdj(e);
    }
    if (e.x) Object.assign(r, e.x); // formas extras (variantes atestadas)
    if (e.p === 'num' && PRON3[e.t]) r = pron3(PRON3[e.t]);
    if (e.alt) for (const k in r) e.alt.forEach(([de, para]) => { if (r[k].includes(de)) r[k] += '|' + r[k].split('|')[0].replace(de, para); });
    Object.defineProperty(e, '_formas', { value: r, enumerable: false });
    return r;
  }

  /* ---------------- descrição em português ---------------- */
  const NOMES = {
    pessoa: { 1: '1ª pessoa', 2: '2ª pessoa', 3: '3ª pessoa' },
    tempo: { P: 'presente', I: 'imperfeito', F: 'futuro', A: 'aoristo', X: 'perfeito', Y: 'mais-que-perfeito', Z: 'futuro perfeito' },
    voz: { A: 'ativa', M: 'média', P: 'passiva', E: 'média ou passiva', D: 'média depoente', O: 'passiva depoente', N: 'média ou passiva depoente', Q: 'impessoal ativa', X: 'sem voz' },
    modo: { I: 'indicativo', S: 'subjuntivo', D: 'imperativo', N: 'infinitivo', P: 'particípio', O: 'optativo', G: 'gerúndio', V: 'gerundivo', U: 'supino' },
    caso: { N: 'nominativo', G: 'genitivo', D: 'dativo', A: 'acusativo', B: 'ablativo', V: 'vocativo' },
    numero: { S: 'singular', P: 'plural' },
    genero: { M: 'masculino', F: 'feminino', N: 'neutro' },
    grau: { C: 'comparativo', S: 'superlativo' },
  };
  function descrever(cod, dep) {
    if (!cod || /^-+$/.test(cod)) return '';
    const [p, t, v, m, c, n, g, d] = cod.split('');
    const partes = [];
    if (m !== '-' && m !== undefined) {
      if (m === 'P' || m === 'V') {
        partes.push(NOMES.modo[m] + (t !== '-' ? ' ' + NOMES.tempo[t] : '') + (v !== '-' && m === 'P' ? ' ' + (dep && v === 'P' ? 'depoente' : NOMES.voz[v]) : ''));
        partes.push([NOMES.caso[c], NOMES.numero[n], NOMES.genero[g]].filter(Boolean).join(' '));
      } else if (m === 'G') partes.push('gerúndio, ' + NOMES.caso[c]);
      else if (m === 'U') partes.push('supino');
      else {
        if (p !== '-') partes.push(NOMES.pessoa[p] + ' do ' + NOMES.numero[n]);
        partes.push([t !== '-' ? NOMES.tempo[t] : '', NOMES.modo[m]].filter(Boolean).join(' do ').replace(/^(.*) do (.*)$/, '$1 do $2'));
        if (v !== '-') partes.push(dep && v === 'P' ? 'voz passiva na forma, ativa no sentido (depoente)' : 'voz ' + NOMES.voz[v]);
      }
    } else {
      partes.push([NOMES.caso[c], NOMES.numero[n], NOMES.genero[g]].filter(Boolean).join(' '));
    }
    if (d && d !== '-') partes.push(NOMES.grau[d]);
    return partes.filter(Boolean).join(' · ');
  }

  // Abreviação legível -> código de 8 posições. Ex.: "3s.pf.ind.act", "acc.s.f", "ptc.pr.act.nom.p.m", "ger.abl"
  const AB = {
    tempo: { pr: 'P', impf: 'I', fut: 'F', pf: 'X', plpf: 'Y', fpf: 'Z', aor: 'A' },
    modo: { ind: 'I', subj: 'S', imp: 'D', inf: 'N', ptc: 'P', ger: 'G', gdv: 'V', sup: 'U', opt: 'O' },
    voz: { act: 'A', pass: 'P', mid: 'M', mp: 'E' },
    caso: { nom: 'N', gen: 'G', dat: 'D', acc: 'A', abl: 'B', voc: 'V' },
  };
  function codigo(ab, entrada) {
    if (!ab) return '--------';
    const c = ['-', '-', '-', '-', '-', '-', '-', '-'];
    ab.split('.').forEach(x => {
      let m;
      if ((m = /^([123])([sp])$/.exec(x))) { c[0] = m[1]; c[5] = m[2].toUpperCase(); }
      else if (AB.tempo[x]) c[1] = AB.tempo[x];
      else if (AB.voz[x]) c[2] = AB.voz[x];
      else if (AB.modo[x]) c[3] = AB.modo[x];
      else if (AB.caso[x]) c[4] = AB.caso[x];
      else if (x === 's' || x === 'p') c[5] = x.toUpperCase();
      else if (x === 'm' || x === 'f' || x === 'n') c[6] = x.toUpperCase();
      else if (x === 'comp') c[7] = 'C';
      else if (x === 'superl') c[7] = 'S';
      else throw new Error('abreviação desconhecida: ' + x + ' em ' + ab);
    });
    if (c[3] === 'G') { c[5] = 'S'; c[6] = 'N'; if (c[1] === '-') c[1] = 'P'; }
    if (c[3] === 'V' && c[1] === '-') c[1] = 'P';
    if (entrada && (entrada.p === 'n' || entrada.p === 'np') && c[6] === '-' && c[4] !== '-') c[6] = entrada.g === 'c' ? 'M' : (entrada.g || 'm').toUpperCase();
    if (entrada && entrada.p === 'v' && c[3] === 'D' && c[0] === '-') c[0] = '2';
    return c.join('');
  }

  // Todas as variantes de uma forma (separadas por |)
  const variantes = f => String(f).split('|');
  // Confere se o token corresponde à análise; gênero '-' = vale qualquer gênero.
  function confere(e, cod, token) {
    const F = formas(e);
    const cods = cod[6] === '-' && cod[4] !== '-' ? ['M', 'F', 'N', '-'].map(g => cod.slice(0, 6) + g + cod[7]) : [cod];
    const alvo = norm(token);
    let existe = false;
    for (const c of cods) {
      if (!F[c]) continue;
      existe = true;
      const v = variantes(F[c]).find(x => norm(x) === alvo);
      if (v) return v;
    }
    return existe ? false : null;
  }
  return { formas, descrever, codigo, norm, tira, NOMES, CASOS, curta, variantes, confere };
})();
if (typeof module !== 'undefined') module.exports = SC.LA;

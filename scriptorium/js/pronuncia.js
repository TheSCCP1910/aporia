/* Pronúncia: divisão silábica, acento e transcrição fonética (AFI).
   Latim: a partir da forma com quantidades (creāvit); duas pronúncias — clássica restaurada
   (W. S. Allen, Vox Latina, 2ª ed., 1978) e eclesiástica (uso romano, como no Liber Usualis).
   Grego: a partir da grafia politônica; três pronúncias — erasmiana escolar, coiné do séc. I
   (reconstrução de R. Buth) e moderna. Também prepara o texto para a voz sintética. */
window.SC = window.SC || {};

SC.PRON = (() => {
  /* ======================= LATIM ======================= */
  const LONGA = { ā: 'a', ē: 'e', ī: 'i', ō: 'o', ū: 'u', ȳ: 'y' };
  const VOG = 'aeiouyāēīōūȳ';
  const ehVog = ch => !!ch && VOG.includes(ch);
  const MUTA = 'pbtdcgf', LIQ = 'lr';

  // Divide uma palavra latina (minúscula, com mácrons) em unidades: vogais/ditongos e consoantes.
  function unidadesLa(w) {
    const u = [];
    let i = 0;
    while (i < w.length) {
      const c = w[i], c2 = w[i + 1], ant = u[u.length - 1];
      if ((c === 'q' && c2 === 'u') || (c === 'g' && c2 === 'u' && w[i - 1] === 'n' && ehVog(w[i + 2]))) { u.push({ c: c + 'u' }); i += 2; continue; }
      if ('cptr'.includes(c) && c2 === 'h') { u.push({ c: c + 'h' }); i += 2; continue; }
      if ((c === 'i' || c === 'j') && ehVog(c2) && (i === 0 || (ant && ant.v && c === 'i')) && !(i === 0 && w[1] === 'ē' && false)) { u.push({ c: 'j', dupla: i > 0 }); i++; continue; }
      if (c === 'j') { u.push({ c: 'j' }); i++; continue; }
      if (c === 'v') { u.push({ c: 'v' }); i++; continue; }
      if (ehVog(c)) {
        const par = c + (c2 || '');
        const dit = ['ae', 'oe', 'au'].includes(par) || (par === 'eu' && (i === 0 || /^(s|n|c|h)eu$/.test(w))) || (par === 'ei' && /^(dein|hei$)/.test(w)) || (par === 'ui' && /^(c|h)uic?$/.test(w));
        if (dit && w[i + 2] !== '̈') { u.push({ v: par, longa: true, dit: true }); i += 2; continue; }
        u.push({ v: c, longa: !!LONGA[c] }); i++; continue;
      }
      if (/[a-z]/.test(c)) { u.push({ c, dupla: c === 'x' || c === 'z' }); i++; continue; }
      i++; // sinais que não são letras
    }
    return u;
  }

  function silabasLa(palavra) {
    const w = palavra.toLowerCase().normalize('NFC').replace(/[^a-zāēīōūȳë]/g, '').replace(/ë/g, 'e');
    const u = unidadesLa(w);
    const nucleos = u.map((x, k) => x.v ? k : -1).filter(k => k >= 0);
    if (!nucleos.length) return { sil: [w], pesada: [true], tonica: 0, unidades: u };
    const cortes = []; // índice da unidade onde começa cada sílaba
    cortes.push(0);
    for (let n = 1; n < nucleos.length; n++) {
      const a = nucleos[n - 1], b = nucleos[n];
      const cons = u.slice(a + 1, b).filter(x => x.c !== 'h'); // h não conta como consoante
      let vaiProx; // quantas consoantes vão para a sílaba seguinte
      if (cons.length <= 1) vaiProx = cons.length;
      else {
        const pen = cons[cons.length - 2].c, ult = cons[cons.length - 1].c;
        vaiProx = (MUTA.includes(pen[0]) && LIQ.includes(ult)) ? 2 : 1; // muta cum liquida: pa·tris
      }
      let k = b - 1, cont = 0;
      while (k > a) {
        if (u[k].c === 'h') { k--; continue; } // o h vai sempre com a vogal seguinte (mi·hi)
        if (cont < vaiProx) { cont++; k--; } else break;
      }
      cortes.push(k + 1);
    }
    const sil = [], uni = [];
    for (let k = 0; k < cortes.length; k++) {
      const fatia = u.slice(cortes[k], cortes[k + 1] ?? u.length);
      uni.push(fatia);
      sil.push(fatia.map(x => x.v || x.c).join('').replace(/j/g, w.includes('j') ? 'j' : 'i'));
    }
    const pesada = uni.map((f, k) => {
      const nuc = f.find(x => x.v);
      if (nuc && nuc.longa) return true;
      const ultimo = f[f.length - 1];
      if (ultimo && ultimo.c && ultimo.c !== 'h') return true;     // sílaba fechada
      const prox = uni[k + 1] && uni[k + 1][0];
      if (prox && prox.dupla) return true;                         // x, z, i consonântico intervocálico
      if (ultimo && ultimo.c === 'x') return true;
      return false;
    });
    // acento: 1 sílaba → ela; 2 → penúltima; 3+ → penúltima se pesada, senão antepenúltima
    const n = sil.length;
    const tonica = n === 1 ? 0 : n === 2 ? 0 : (pesada[n - 2] ? n - 2 : n - 3);
    return { sil, pesada, tonica, unidades: uni };
  }

  // Acento com enclítico (-que, -ne, -ve): recai na sílaba que precede o enclítico.
  function analisarLa(forma, encl) {
    const limpa = forma.replace(/[.,:;?!()«»“”]/g, '').replace(/æ/g, 'ae').replace(/œ/g, 'oe').replace(/Æ/g, 'Ae').replace(/Œ/g, 'Oe');
    if (encl && limpa.toLowerCase().endsWith(encl)) {
      const base = silabasLa(limpa.slice(0, limpa.length - encl.length));
      const en = silabasLa(encl);
      const sil = base.sil.concat(en.sil), unidades = base.unidades.concat(en.unidades);
      // a última sílaba da base fica tônica (e pesada, se fechada pelo enclítico, não muda o acento)
      return { sil, pesada: base.pesada.concat(en.pesada), tonica: base.sil.length - 1, unidades, regra: 'enclítico' };
    }
    const r = silabasLa(limpa);
    if (/^[A-ZĀĒĪŌŪ]/.test(limpa)) r.sil[0] = r.sil[0][0].toUpperCase() + r.sil[0].slice(1);
    const n = r.sil.length;
    r.regra = n === 1 ? 'mono' : n === 2 ? 'dissilabo' : r.pesada[n - 2] ? 'penult-pesada' : 'penult-leve';
    return r;
  }

  const AFI_CL_V = { a: 'a', e: 'ɛ', i: 'ɪ', o: 'ɔ', u: 'ʊ', y: 'ʏ', ā: 'aː', ē: 'eː', ī: 'iː', ō: 'oː', ū: 'uː', ȳ: 'yː', ae: 'ae̯', oe: 'oe̯', au: 'au̯', eu: 'eu̯', ei: 'ei̯', ui: 'ʊi̯' };
  const AFI_EC_V = { a: 'a', e: 'ɛ', i: 'i', o: 'ɔ', u: 'u', y: 'i', ā: 'a', ē: 'e', ī: 'i', ō: 'o', ū: 'u', ȳ: 'i', ae: 'ɛ', oe: 'ɛ', au: 'au̯', eu: 'eu̯', ei: 'ei̯', ui: 'ui̯' };
  const frontal = x => !!x && x.v && /^(e|i|y|ē|ī|ȳ|ae|oe)$/.test(x.v);

  function afiLa(r, sistema, palavra = '') {
    const plano = r.unidades.flat();
    const ecl = sistema === 'ecl';
    const out = [];
    let pos = 0;
    r.unidades.forEach((f, s) => {
      let t = '';
      f.forEach((x, k) => {
        const i = pos + k, ant = plano[i - 1], prox = plano[i + 1], prox2 = plano[i + 2];
        if (x.v) {
          let v = (ecl ? AFI_EC_V : AFI_CL_V)[x.v] || x.v;
          // clássico: -m final nasaliza e alonga a vogal (terram → [tɛrrãː])
          if (!ecl && prox && prox.c === 'm' && i + 1 === plano.length - 1) v = v.replace(/[ɐaɛeɪiɔoʊuʏy]ː?/, m => ({ a: 'ãː', ɛ: 'ẽː', e: 'ẽː', ɪ: 'ĩː', i: 'ĩː', ɔ: 'õː', o: 'õː', ʊ: 'ũː', u: 'ũː' })[m[0]] || m);
          t += v; return;
        }
        const c = x.c;
        if (!ecl && c === 'm' && i === plano.length - 1 && ant && ant.v) return;
        if (ecl) {
          if (c === 'c') { t += frontal(prox) ? (ant && ant.c === 'c' ? 't' : (ant && (ant.c === 's' || ant.c === 'x') ? '' : 'tʃ')) : (ant && ant.c === 'c' && frontal(prox) ? '' : 'k'); return; }
          if (c === 's' && prox && prox.c === 'c' && frontal(prox2)) { t += 'ʃ'; return; }
          if (c === 'x' && prox && prox.c === 'c' && frontal(prox2)) { t += 'kʃ'; return; }
          if (c === 'g') { t += prox && prox.c === 'n' ? 'ɲ' : frontal(prox) ? 'dʒ' : 'g'; return; }
          if (c === 'n' && ant && ant.c === 'g') { t += ant && plano[i - 2] && plano[i - 2].v ? 'ɲ' : ''; return; }
          if (c === 'h') { t += /^(mihi|nihil)/.test(palavra) ? 'k' : ''; return; }
          if (c === 't' && prox && prox.v === 'i' && prox2 && prox2.v && !(ant && /^[stx]$/.test(ant.c))) { t += 'ts'; return; }
          t += ({ ch: 'k', ph: 'f', th: 't', rh: 'r', qu: 'kw', gu: 'gw', j: 'j', v: 'v', x: 'ks', z: 'dz', y: 'i' })[c] || c;
          return;
        }
        if (c === 'n' && prox && /^(c|g|qu|ch|x)$/.test(prox.c)) { t += 'ŋ'; return; }
        if (c === 'g' && prox && prox.c === 'n') { t += i === 0 ? 'g' : 'ŋ'; return; }
        if (c === 'j') { t += x.dupla ? 'jj' : 'j'; return; }
        t += ({ c: 'k', ch: 'kʰ', ph: 'pʰ', th: 'tʰ', rh: 'r', qu: 'kʷ', gu: 'gʷ', v: 'w', x: 'ks', z: 'dz' })[c] || c;
      });
      pos += f.length;
      out.push((s === r.tonica && r.sil.length > 1 ? 'ˈ' : '') + t);
    });
    // i consonântico intervocálico: a primeira metade fecha a sílaba anterior (eius → [ˈɛj.jʊs])
    return '[' + out.join('.').replace(/\.jj/g, 'j.j') + ']';
  }

  // Texto para a voz italiana do aparelho. Eclesiástico: quase a própria grafia.
  // Clássico (aproximação): c/g sempre duros, v = u, ae = ai, gn = ngn.
  const GRAVE = { a: 'à', e: 'è', i: 'ì', o: 'ò', u: 'ù', y: 'ì' };
  function paraVozLa(forma, sistema = 'ecl', marcarAcento = true, encl) {
    const pont = forma.match(/[.,:;?!]+$/);
    const r = analisarLa(forma, encl);
    const plano = r.unidades.flat();
    let pos = 0;
    const partes = r.unidades.map((f, s) => {
      let t = '';
      f.forEach((x, k) => {
        const i = pos + k, prox = plano[i + 1], ant = plano[i - 1];
        if (x.v) {
          let v = x.v.replace(/[āēīōūȳ]/g, m => LONGA[m]);
          if (sistema === 'ecl') v = v.replace(/^(ae|oe)$/, 'e').replace('y', 'i');
          else v = v.replace(/^ae$/, 'ai').replace(/^oe$/, 'oi').replace('y', 'i');
          // marca o acento quando a voz italiana tenderia a errar (proparoxítonas e oxítonas)
          if (marcarAcento && s === r.tonica && r.sil.length > 2 && s !== r.sil.length - 2 && GRAVE[v[0]]) v = GRAVE[v[0]] + v.slice(1);
          t += v; return;
        }
        const c = x.c;
        if (sistema === 'ecl') {
          if (c === 'h') { t += /^(mihi|nihil)/.test(forma.toLowerCase()) ? 'ch' : ''; return; }
          if (c === 'ch') { t += prox && frontal(prox) ? 'ch' : 'c'; return; }
          if (c === 't' && prox && prox.v === 'i' && plano[i + 2] && plano[i + 2].v && !(ant && /^[stx]$/.test(ant.c))) { t += 'z'; return; }
          t += ({ ph: 'f', th: 't', rh: 'r', j: 'i', x: 'x', y: 'i', k: 'c' })[c] || c;
          return;
        }
        if (c === 'c' || c === 'ch') { t += prox && (frontal(prox) || (prox.v && prox.v[0] === 'e')) ? 'ch' : 'c'; return; }
        if (c === 'g') { t += prox && frontal(prox) ? 'gh' : prox && prox.c === 'n' && i > 0 ? 'ng' : 'g'; return; }
        if (c === 's' && prox && prox.c === 'c' && frontal(plano[i + 2])) { t += 's'; return; }
        if (c === 'v') { t += 'u'; return; }
        if (c === 'h') return;
        t += ({ ph: 'p', th: 't', rh: 'r', j: 'i', x: 'cs', qu: 'qu', gu: 'gu' })[c] || c;
      });
      pos += f.length;
      return t;
    });
    return partes.join('') + (pont ? pont[0] : '');
  }

  /* ======================= GREGO ======================= */
  const AGUDO = '́', GRAVE_G = '̀', CIRC = '͂', ASP = '̔', LENE = '̓', SUBSCR = 'ͅ', DIER = '̈';
  const VOG_G = 'αεηιουω';
  const DIT_G = ['αι', 'ει', 'οι', 'υι', 'αυ', 'ευ', 'ηυ', 'ου', 'ωυ'];
  const INICIAIS = new Set(['βλ', 'βρ', 'γλ', 'γν', 'γρ', 'δρ', 'θλ', 'θν', 'θρ', 'κλ', 'κμ', 'κν', 'κρ', 'κτ', 'μν', 'πλ', 'πν', 'πρ', 'πτ', 'σβ', 'σθ', 'σκ', 'σμ', 'σπ', 'στ', 'σφ', 'σχ', 'τμ', 'τρ', 'φθ', 'φλ', 'φρ', 'χθ', 'χλ', 'χρ', 'σκλ', 'σκρ', 'σπλ', 'στρ', 'σφρ', 'χρ', 'βδ', 'γδ', 'δμ', 'θμ']);

  // Letras com os diacríticos separados.
  function letrasGr(palavra) {
    const d = palavra.normalize('NFD').toLowerCase().replace(/ς/g, 'σ');
    const L = [];
    for (const ch of d) {
      if (/[̀-ͯ͂̓ͅ]/.test(ch)) { if (L.length) L[L.length - 1].m += ch; continue; }
      if (/[α-ω]/.test(ch)) L.push({ b: ch, m: '' });
    }
    return L;
  }

  function unidadesGr(palavra) {
    const L = letrasGr(palavra);
    const u = [];
    for (let i = 0; i < L.length; i++) {
      const a = L[i], b = L[i + 1];
      if (VOG_G.includes(a.b)) {
        if (b && DIT_G.includes(a.b + b.b) && !b.m.includes(DIER) && !a.m.includes(SUBSCR)) {
          u.push({ v: a.b + b.b, m: a.m + b.m, dit: true }); i++; continue;
        }
        u.push({ v: a.b, m: a.m, sub: a.m.includes(SUBSCR) }); continue;
      }
      u.push({ c: a.b, m: a.m });
    }
    return u;
  }

  function silabasGr(palavra) {
    const u = unidadesGr(palavra);
    const nuc = u.map((x, k) => x.v ? k : -1).filter(k => k >= 0);
    if (!nuc.length) return { sil: [palavra], tonica: 0, unidades: [u], acentos: [] };
    const cortes = [0];
    for (let n = 1; n < nuc.length; n++) {
      const a = nuc[n - 1], b = nuc[n];
      const cons = u.slice(a + 1, b).map(x => x.c).join('');
      let vai = 0;
      if (cons.length === 1) vai = 1;
      else if (cons.length > 1) {
        vai = 1;
        for (let k = 0; k < cons.length; k++) if (INICIAIS.has(cons.slice(k))) { vai = cons.length - k; break; }
        if (cons.length >= 2 && cons[0] === cons[1]) vai = cons.length - 1; // dobradas se separam
      }
      cortes.push(b - vai);
    }
    const uni = cortes.map((c, k) => u.slice(c, cortes[k + 1] ?? u.length));
    const NFC = s => s.normalize('NFC');
    // sílabas na grafia original (com diacríticos)
    const sil = uni.map(f => NFC(f.map(x => (x.v || x.c) .split('').map((l, k, arr) => l + (k === arr.length - 1 ? x.m : '')).join('')).join('')));
    // acento: sílaba com agudo, grave ou circunflexo (a primeira, se houver dois)
    const acentos = uni.map(f => { const nucl = f.find(x => x.v); return nucl ? (nucl.m.includes(CIRC) ? 'circ' : nucl.m.includes(AGUDO) ? 'agudo' : nucl.m.includes(GRAVE_G) ? 'grave' : '') : ''; });
    const tonica = acentos.findIndex(a => a);
    sil[sil.length - 1] = sil[sil.length - 1].replace(/σ$/, 'ς');
    if (palavra[0] && palavra[0] !== palavra[0].toLowerCase()) sil[0] = sil[0][0].toUpperCase() + sil[0].slice(1);
    return { sil, tonica, unidades: uni, acentos };
  }

  function tipoAcento(r) {
    const n = r.sil.length, k = r.tonica;
    if (k < 0) return { nome: 'átona (proclítica ou enclítica)', cod: 'atona' };
    const pos = n - 1 - k; // 0 = última, 1 = penúltima, 2 = antepenúltima
    const a = r.acentos[k];
    if (a === 'circ') return pos === 0 ? { nome: 'perispômena (circunflexo na última)', cod: 'perisp' } : { nome: 'properispômena (circunflexo na penúltima)', cod: 'properisp' };
    if (a === 'grave') return { nome: 'oxítona com grave (agudo da última, mudado em grave antes de outra palavra)', cod: 'oxi' };
    return pos === 0 ? { nome: 'oxítona (agudo na última)', cod: 'oxi' } : pos === 1 ? { nome: 'paroxítona (agudo na penúltima)', cod: 'paroxi' } : { nome: 'proparoxítona (agudo na antepenúltima)', cod: 'proparoxi' };
  }

  const FRONT_MOD = new Set(['ε', 'η', 'ι', 'υ', 'αι', 'ει', 'οι', 'υι']);
  const SONORAS = new Set(['β', 'γ', 'δ', 'ζ', 'λ', 'μ', 'ν', 'ρ']);
  function afiGr(r, sistema) {
    const plano = r.unidades.flat();
    let pos = 0;
    const out = r.unidades.map((f, s) => {
      let t = '';
      f.forEach((x, k) => {
        const i = pos + k, ant = plano[i - 1], prox = plano[i + 1];
        const inicial = i === 0;
        if (x.v) {
          const asp = x.m.includes(ASP) && inicial;
          if (asp && sistema === 'eras') t += 'h';
          const v = x.v;
          if (sistema === 'eras') t += ({ α: 'a', ε: 'e', η: 'ɛː', ι: 'i', ο: 'o', υ: 'y', ω: 'ɔː', αι: 'ai̯', ει: 'ei̯', οι: 'oi̯', υι: 'yi̯', αυ: 'au̯', ευ: 'eu̯', ηυ: 'ɛːu̯', ου: 'uː', ωυ: 'ɔːu̯' })[v];
          else {
            const vozSeg = !prox || prox.v || SONORAS.has(prox.c);
            if (/^[αεη]υ$/.test(v)) { t += (sistema === 'mod' ? { α: 'a', ε: 'e', η: 'i' } : { α: 'a', ε: 'ɛ', η: 'e' })[v[0]] + (vozSeg ? 'v' : 'f'); }
            else if (sistema === 'koine') t += ({ α: 'a', ε: 'ɛ', η: 'e', ι: 'i', ο: 'o', υ: 'y', ω: 'o', αι: 'ɛ', ει: 'i', οι: 'y', υι: 'y', ου: 'u', ωυ: 'ou̯' })[v];
            else t += ({ α: 'a', ε: 'e', η: 'i', ι: 'i', ο: 'o', υ: 'i', ω: 'o', αι: 'e', ει: 'i', οι: 'i', υι: 'i', ου: 'u', ωυ: 'ou̯' })[v];
          }
          return;
        }
        const c = x.c;
        if (c === 'ρ' && x.m.includes(ASP) && sistema === 'eras') { t += 'r̥'; return; }
        if (c === 'γ' && prox && 'γκξχ'.includes(prox.c)) { t += 'ŋ'; return; }
        if (sistema === 'eras') { t += ({ β: 'b', γ: 'g', δ: 'd', ζ: 'zd', θ: 'tʰ', κ: 'k', λ: 'l', μ: 'm', ν: 'n', ξ: 'ks', π: 'p', ρ: 'r', σ: 's', τ: 't', φ: 'pʰ', χ: 'kʰ', ψ: 'ps' })[c] || c; return; }
        if (sistema === 'koine') { t += ({ β: 'v', γ: 'ɣ', δ: 'ð', ζ: 'z', θ: 'tʰ', κ: 'k', λ: 'l', μ: 'm', ν: 'n', ξ: 'ks', π: 'p', ρ: 'r', σ: SONORAS.has(prox && prox.c) ? 'z' : 's', τ: 't', φ: 'pʰ', χ: 'kʰ', ψ: 'ps' })[c] || c; return; }
        // moderna
        const fr = prox && prox.v && FRONT_MOD.has(prox.v);
        if (c === 'γ') { t += ant && ant.c === 'γ' ? (fr ? 'ɟ' : 'g') : fr ? 'ʝ' : 'ɣ'; return; }
        if (c === 'κ') { t += ant && ant.c === 'γ' ? (fr ? 'ɟ' : 'g') : fr ? 'c' : 'k'; return; }
        if (c === 'μ' && prox && prox.c === 'π') { t += inicial ? '' : 'm'; return; }
        if (c === 'π' && ant && ant.c === 'μ') { t += 'b'; return; }
        if (c === 'ν' && prox && prox.c === 'τ') { t += i === 0 ? '' : 'n'; return; }
        if (c === 'τ' && ant && ant.c === 'ν') { t += 'd'; return; }
        if (c === 'τ' && prox && prox.c === 'ζ') { t += 'd'; return; }
        if (c === 'χ') { t += fr ? 'ç' : 'x'; return; }
        if (c === 'σ') { t += prox && SONORAS.has(prox.c) ? 'z' : 's'; return; }
        if (prox && prox.c === c && 'λμνπτκρσ'.includes(c)) return; // dobradas: um só som
        t += ({ β: 'v', δ: 'ð', ζ: 'z', θ: 'θ', λ: 'l', μ: 'm', ν: 'n', ξ: 'ks', π: 'p', ρ: 'r', τ: 't', φ: 'f', ψ: 'ps' })[c] || c;
      });
      pos += f.length;
      return (s === r.tonica && r.sil.length > 1 ? 'ˈ' : '') + t;
    });
    return '[' + out.join('.') + ']';
  }

  /* ======================= interface comum ======================= */
  function analisar(forma, lingua, opc = {}) {
    if (lingua === 'la') {
      const r = analisarLa(forma, opc.encl);
      return { ...r, afi: { cl: afiLa(r, 'cl', forma.toLowerCase()), ecl: afiLa(r, 'ecl', forma.toLowerCase()) } };
    }
    const r = silabasGr(forma.replace(/[.,;·:!?“”’()]/g, ''));
    return { ...r, tipo: tipoAcento(r), afi: { eras: afiGr(r, 'eras'), koine: afiGr(r, 'koine'), mod: afiGr(r, 'mod') } };
  }
  // Sílabas com a tônica em negrito (HTML; as sílabas já vêm escapadas por quem chama, se preciso)
  const silabasHtml = (r, esc = x => x) => r.sil.map((s, k) => k === r.tonica ? `<b>${esc(s)}</b>` : esc(s)).join('<span class="hif">·</span>');

  const REGRA = {
    mono: 'monossílabo',
    dissilabo: 'dissílabo: acento na penúltima',
    'penult-pesada': 'penúltima pesada (vogal longa, ditongo ou sílaba fechada): o acento fica nela',
    'penult-leve': 'penúltima leve (vogal breve em sílaba aberta): o acento recua para a antepenúltima',
    'enclítico': 'com enclítico (-que, -ne, -ve), o acento passa para a sílaba anterior a ele',
  };
  const SISTEMAS = {
    la: { ecl: 'eclesiástica', cl: 'clássica restaurada' },
    gr: { eras: 'erasmiana', koine: 'coiné (séc. I)', mod: 'moderna' },
  };
  return { analisar, silabasHtml, paraVozLa, REGRA, SISTEMAS, tipoAcento };
})();

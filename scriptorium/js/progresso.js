/* Progresso do estudante, guardado só neste navegador: pontos, dias de estudo, capítulos lidos
   e um baralho de repetição espaçada (sistema de Leitner) por língua. */
window.SC = window.SC || {};

SC.PROG = (() => {
  const CHAVE = 'sc-progresso-v1';
  const vazio = () => ({ xp: 0, dias: [], lidos: {}, quaest: {}, pensum: {}, srs: { la: {}, gr: {} }, prefs: {}, stats: {} });
  let d;
  try { d = Object.assign(vazio(), JSON.parse(localStorage.getItem(CHAVE) || 'null') || {}); } catch (e) { d = vazio(); }
  const salvar = () => { try { localStorage.setItem(CHAVE, JSON.stringify(d)); } catch (e) { /* armazenamento indisponível: segue só na memória */ } };
  const hoje = () => new Date().toISOString().slice(0, 10);
  const ouvintes = [];
  const avisar = () => ouvintes.forEach(f => f());

  function ganhar(n) {
    d.xp += n;
    if (!d.dias.includes(hoje())) d.dias.push(hoje());
    salvar(); avisar();
  }
  function sequencia() {
    const dias = new Set(d.dias);
    let n = 0;
    const dt = new Date();
    if (!dias.has(hoje())) dt.setDate(dt.getDate() - 1);
    while (dias.has(dt.toISOString().slice(0, 10))) { n++; dt.setDate(dt.getDate() - 1); }
    return n;
  }
  function marcar(tipo, id, valor = true) { d[tipo][id] = valor; salvar(); avisar(); }

  /* Leitner: caixas 0–5; intervalos em dias. */
  const INTERVALO = [0, 1, 2, 4, 8, 16];
  function cartao(lingua, lema) { return d.srs[lingua][lema]; }
  function responder(lingua, lema, sabia) {
    const c = d.srs[lingua][lema] || { b: 0 };
    c.b = sabia === 2 ? Math.min(5, c.b + 1) : sabia === 1 ? c.b : 0;
    const p = new Date(); p.setDate(p.getDate() + INTERVALO[c.b]);
    c.p = p.toISOString().slice(0, 10);
    d.srs[lingua][lema] = c;
    salvar(); avisar();
  }
  function adicionar(lingua, lema) { if (!d.srs[lingua][lema]) { d.srs[lingua][lema] = { b: 0, p: hoje() }; salvar(); avisar(); return true; } return false; }
  function devidos(lingua) { return Object.entries(d.srs[lingua]).filter(([, c]) => c.p <= hoje()).map(([l]) => l); }
  function conhecidas(lingua) { return Object.entries(d.srs[lingua]).filter(([, c]) => c.b >= 3).map(([l]) => l); }
  // acertos por categoria (ex.: casus-la → { N: { a, t } }), para as barras de domínio
  function registrar(tipo, chave, certo) {
    const s = d.stats[tipo] || (d.stats[tipo] = {});
    const x = s[chave] || (s[chave] = { a: 0, t: 0 });
    x.t++; if (certo) x.a++;
    salvar();
  }
  const pref = (k, v) => { if (v === undefined) return d.prefs[k]; d.prefs[k] = v; salvar(); };

  return { get dados() { return d; }, registrar, ganhar, sequencia, marcar, responder, adicionar, devidos, conhecidas, cartao, pref, ouvir: f => ouvintes.push(f) };
})();

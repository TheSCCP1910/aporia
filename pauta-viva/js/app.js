/* Pauta Viva — controlador da interface. */
(() => {
  const T = PV.T, M = PV.M, R = PV.R, A = PV.A, P = PV.P, H = PV.H, L = PV.L, IO = PV.IO, K = PV.K, X = PV.X;
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const svg = $('#partitura');
  const esc = R.esc;

  /* ================= estado ================= */
  const E = {
    score: null, sel: null, si: 0, cursor: null, ultimo: null,
    fig: 4, ponto: false, pausa: false, acorde: false, mora: false, neuma: false,
    nomes: true, cores: true, sistema: 'solfejo', zoom: 1, metronomo: false, tecladoEscreve: true,
    desfazer: [], refazer: [], render: null, arrasto: null, aula: null, aulaOk: false, aba: 'nota',
  };
  try { Object.assign(E, JSON.parse(localStorage.getItem('pv-prefs') || '{}')); } catch (e) { /* sem preferências */ }
  const salvarPrefs = () => { try { localStorage.setItem('pv-prefs', JSON.stringify({ nomes: E.nomes, cores: E.cores, sistema: E.sistema, zoom: E.zoom, metronomo: E.metronomo, tecladoEscreve: E.tecladoEscreve })); } catch (e) { /* ok */ } };
  const canto = () => M.ehCanto(E.score);
  const pautaAtiva = () => E.score.pautas[Math.min(E.si, E.score.pautas.length - 1)];

  /* ================= alterações com desfazer ================= */
  let timerAuto = null;
  function alterar(fn, { semDesfazer = false } = {}) {
    if (!semDesfazer) {
      E.desfazer.push(JSON.stringify(E.score));
      if (E.desfazer.length > 300) E.desfazer.shift();
      E.refazer = [];
    }
    fn();
    clearTimeout(timerAuto);
    timerAuto = setTimeout(() => IO.autoSalvar(E.score), 400);
    desenhar();
    verificarAula();
  }
  function desfazer() {
    if (!E.desfazer.length) return aviso('Nada para desfazer');
    E.refazer.push(JSON.stringify(E.score));
    E.score = JSON.parse(E.desfazer.pop());
    E.sel = null; desenhar(); atualizarTudo();
  }
  function refazer() {
    if (!E.refazer.length) return;
    E.desfazer.push(JSON.stringify(E.score));
    E.score = JSON.parse(E.refazer.pop());
    E.sel = null; desenhar(); atualizarTudo();
  }

  /* ================= desenho ================= */
  function sp() { const w = $('#area').clientWidth; return (w < 640 ? 8.2 : 10.5) * E.zoom; }
  function desenhar() {
    const folha = $('#folha');
    const cs = getComputedStyle(folha);
    const largura = Math.max(300, folha.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight));
    const s = E.score;
    const opt = {
      sp: sp(), largura, edicao: true, densidade: 1, nomes: E.nomes, cores: E.cores, sistemaNomes: E.sistema,
      selecao: new Set(E.sel ? [E.sel] : []), ultimo: E.ultimo,
      harmoniaVisivel: ['piano', 'opera', 'coral'].includes(s.estilo) || Object.keys(s.harmonia || {}).length > 0,
    };
    let r;
    try { r = canto() ? PV.C.desenhar(s, opt) : R.desenhar(s, opt); } catch (err) { console.error(err); aviso('Erro ao desenhar: ' + err.message); return; }
    svg.setAttribute('width', r.largura);
    svg.setAttribute('height', Math.ceil(r.altura));
    svg.innerHTML = r.svg + '<g id="camadaCursor"></g><g id="camadaFantasma" class="fantasma"></g>';
    E.render = r;
    $('#tituloFolha').textContent = s.titulo || '';
    $('#autorFolha').textContent = s.autor || '';
    desenharCursor();
    atualizarEstado();
    atualizarPainel();
  }

  function lacunaDoCursor() {
    if (!E.render) return null;
    const c = E.cursor || { si: E.si, i: pautaAtiva().eventos.length };
    const regs = E.render.regioes.filter(r => r.si === c.si);
    let melhor = null;
    regs.forEach(r => r.lacunas.forEach(l => {
      if (l.indice !== c.i) return;
      if (l.compasso !== undefined && melhor) return;
      if (canto() && l.melisma && !(melhor && melhor.l.melisma)) { if (!melhor) melhor = { r, l }; return; }
      if (!melhor || (melhor.l.compasso !== undefined && l.compasso === undefined) || (melhor.l.melisma && !l.melisma)) melhor = { r, l };
    }));
    return melhor;
  }
  function desenharCursor() {
    const g = $('#camadaCursor'); if (!g) return;
    g.innerHTML = '';
    if (E.sel || P.tocando()) return;
    const lc = lacunaDoCursor(); if (!lc) return;
    const { r, l } = lc;
    const s = sp();
    const alt = r.canto ? 3 : 4;
    g.innerHTML = `<line class="cursor" x1="${l.x - 0.6 * s}" x2="${l.x - 0.6 * s}" y1="${r.yTop - 1.5 * s}" y2="${r.yTop + (alt + 1.5) * s}"/>`;
  }

  /* ================= alvo do mouse ================= */
  function pontoSvg(ev) { const b = svg.getBoundingClientRect(); return { x: ev.clientX - b.left, y: ev.clientY - b.top }; }
  function alvoEm(x, y) {
    if (!E.render) return null;
    const s = sp();
    let reg = null, melhorD = Infinity;
    E.render.regioes.forEach(r => {
      if (x < r.x0 - 2 * s || x > r.x1 + s) return;
      const dentro = y >= r.bandaA && y <= r.bandaB;
      const meio = r.yTop + (r.canto ? 3 : 4) * s / 2;
      const d = dentro ? Math.abs(y - meio) * 0.01 : Math.min(Math.abs(y - r.bandaA), Math.abs(y - r.bandaB)) + 1000;
      if (d < melhorD) { melhorD = d; reg = r; }
    });
    if (!reg || melhorD > 1000 + 3 * s) return null;
    const lim = reg.canto ? [-5, 11] : [-9, 17];
    const pos = Math.max(lim[0], Math.min(lim[1], Math.round((y - reg.yTop) / reg.meio)));
    const d = reg.topo - pos;
    const base = T.deDia(d);
    const altura = { ...base, a: M.alteracaoPadrao(E.score, base.s) };
    if (x < reg.fimCab - 0.2 * s) return { tipo: 'fora', reg };
    let cab = null, dc = Infinity;
    reg.cabecas.forEach(c => {
      const cx = c.x + c.w / 2, dd = Math.abs(x - cx);
      if (dd <= c.w / 2 + 0.35 * s && dd < dc) { dc = dd; cab = c; }
    });
    if (cab) return { tipo: 'nota', reg, cab, pos, altura };
    let lac = null, dl = Infinity;
    reg.lacunas.forEach(l => { const dd = Math.abs(x - l.x); if (dd < dl) { dl = dd; lac = l; } });
    if (!lac) return { tipo: 'fora', reg };
    return { tipo: 'lacuna', reg, lac, pos, altura };
  }

  /* ================= fantasma ================= */
  function desenharFantasma(alvo, shift) {
    const g = $('#camadaFantasma'); if (!g) return;
    if (!alvo || alvo.tipo === 'fora' || E.arrasto || P.tocando()) { g.innerHTML = ''; K.definirFoco([]); return; }
    const s = sp();
    const { reg, pos, altura } = alvo;
    const ehAcorde = alvo.tipo === 'nota' && (E.acorde || shift) && !reg.canto;
    if (alvo.tipo === 'nota' && !ehAcorde) { g.innerHTML = ''; mostrarFocoTeclado(altura, true); return; }
    const x = alvo.tipo === 'nota' ? alvo.cab.x : alvo.lac.x;
    const y = reg.yTop + pos * reg.meio;
    const melisma = reg.canto && (alvo.lac && alvo.lac.melisma || E.neuma);
    g.setAttribute('class', 'fantasma' + (melisma ? ' melisma' : ''));
    let h = `<rect class="faixa" x="${x - 1.2 * s}" y="${y - 0.5 * s}" width="${3.5 * s}" height="${s}"/>`;
    if (reg.canto) {
      for (let l = -2; l >= pos; l -= 2) h += R.linha(x - 0.4 * s, reg.yTop + l * reg.meio, x + 1.3 * s, reg.yTop + l * reg.meio, 0.15 * s);
      for (let l = 8; l <= pos; l += 2) h += R.linha(x - 0.4 * s, reg.yTop + l * reg.meio, x + 1.3 * s, reg.yTop + l * reg.meio, 0.15 * s);
      h += R.glifo('chantPunctum', x, y, s * 1.5);
    } else if (E.pausa && !ehAcorde) {
      const f = T.figura(E.fig);
      h += R.glifo(f.fig.resto, x, reg.yTop + (f.fig.resto === 'restWhole' ? 1 : 2) * s, s);
    } else {
      const f = T.figura(E.fig);
      const cab = f.fig.cabeca, w = PV.GLYPHS[cab].w * s;
      for (let l = -2; l >= pos; l -= 2) h += R.linha(x - 0.4 * s, reg.yTop + l * reg.meio, x + w + 0.4 * s, reg.yTop + l * reg.meio, 0.16 * s);
      for (let l = 10; l <= pos; l += 2) h += R.linha(x - 0.4 * s, reg.yTop + l * reg.meio, x + w + 0.4 * s, reg.yTop + l * reg.meio, 0.16 * s);
      h += R.glifo(cab, x, y, s);
      if (f.fig.haste) h += R.linha(pos > 4 ? x + w - 0.06 * s : x + 0.06 * s, y, pos > 4 ? x + w - 0.06 * s : x + 0.06 * s, y + (pos > 4 ? -3.3 : 3.3) * s, 0.12 * s);
      if (E.ponto) h += R.glifo('augmentationDot', x + w + 0.3 * s, pos % 2 === 0 ? y - s / 2 : y, s);
    }
    if (!(E.pausa && !reg.canto && !ehAcorde)) {
      const nome = T.nome(altura, E.sistema) + (ehAcorde ? ' +' : '');
      const rot = melisma ? `${nome} · mesma sílaba` : (reg.canto && alvo.lac ? `${nome} · nova sílaba` : nome);
      const wr = R.larguraTexto(rot, `700 ${s * 1.15}px system-ui`) + 0.9 * s;
      const yr = pos <= 4 ? y - 2.3 * s : y + 1.2 * s;
      h += `<rect class="caixa-rot" x="${x - wr / 2 + 0.6 * s}" y="${yr}" width="${wr}" height="${1.6 * s}" rx="${0.5 * s}"/>`;
      h += `<text x="${x + 0.6 * s}" y="${yr + 1.15 * s}" text-anchor="middle" font-size="${s * 1.15}">${esc(rot)}</text>`;
    }
    g.innerHTML = h;
    mostrarFocoTeclado(altura);
  }
  function mostrarFocoTeclado(altura, limpar) {
    if (limpar) { K.definirFoco([]); return; }
    const inst = A.INSTRUMENTOS[pautaAtiva().inst] || {};
    K.definirFoco([T.midi(altura)]);
    void inst;
  }

  /* ================= som de prévia ================= */
  function soarEvento(ev, si) {
    if (!ev || !ev.p || !ev.p.length) return;
    const pt = E.score.pautas[si];
    const inst = A.INSTRUMENTOS[pt.inst] || {};
    const letra = pt.letra ? M.distribuirLetra(pt) : null;
    const idx = pt.eventos.indexOf(ev);
    let vogal = 'a';
    if (letra) { const inf = letra.mapa.get(idx); if (inf) vogal = M.vogal(inf.continua ? inf.dono.txt : inf.txt); }
    ev.p.forEach(p => {
      const q = inst.oitava ? { ...p, o: p.o + inst.oitava } : p;
      A.previa(pt.inst, T.frequencia(q, E.score.afinacao), vogal);
    });
    K.acender(ev.p.map(p => T.midi(p)), 'acesa', 350);
  }

  /* ================= inserir e editar ================= */
  function novoEvento(altura, lac) {
    if (canto()) {
      const e = M.nota({ ...altura, a: 0 }, E.mora ? 2 : 1);
      if ((lac && lac.melisma) || E.neuma) e.m = true;
      return e;
    }
    const d = E.ponto ? E.fig * 1.5 : E.fig;
    return E.pausa ? M.pausa(d) : M.nota(altura, d);
  }
  function preencherAte(pt, compasso) {
    const MT = T.ticksCompasso(E.score.time);
    let t = pt.eventos.reduce((a, e) => a + e.d, 0);
    const alvo = compasso * MT;
    while (t < alvo) {
      const dentro = t % MT;
      const pedaco = Math.min(MT - dentro, alvo - t);
      const parte = T.decompor(pedaco)[0];
      pt.eventos.push(M.pausa(parte));
      t += parte;
    }
  }
  function inserir(si, indice, ev, compasso) {
    const pt = E.score.pautas[si];
    const antes = { notas: M.todasAsNotas(E.score).length };
    alterar(() => {
      let i = indice;
      if (compasso !== undefined && !canto()) { preencherAte(pt, compasso); i = pt.eventos.length; }
      pt.eventos.splice(i, 0, ev);
      E.si = si; E.cursor = { si, i: i + 1 }; E.ultimo = ev.id; E.sel = null;
    });
    soarEvento(ev, si);
    dicasDepoisDeInserir(ev, si, antes);
  }
  function inserirNoCursor(altura) {
    const c = E.cursor && E.cursor.si === E.si ? E.cursor : { si: E.si, i: pautaAtiva().eventos.length };
    const pt = E.score.pautas[c.si];
    let alt = altura;
    if (!alt) return;
    const ev = novoEvento(alt, null);
    inserir(c.si, Math.min(c.i, pt.eventos.length), ev);
  }
  function acharSel() { return E.sel ? M.acharEvento(E.score, E.sel) : null; }
  function selecionar(id, tocar = true) {
    E.sel = id;
    const f = id ? M.acharEvento(E.score, id) : null;
    if (f) { E.si = f.si; E.cursor = { si: f.si, i: f.i + 1 }; if (tocar) soarEvento(f.ev, f.si); }
    desenhar();
    if (f && !L.jaVista('selecao')) dica('selecao');
    if (id && !$('.principal').classList.contains('painel-recolhido')) mostrarAba('nota');
  }
  function moverSel(passos, cromatico = false) {
    const f = acharSel(); if (!f || !f.ev.p.length) return;
    alterar(() => {
      f.ev.p = f.ev.p.map(p => {
        if (cromatico) {
          const m = T.midi(p) + passos;
          const q = T.deMidi(m, passos < 0);
          return q;
        }
        const d = T.dia(p) + passos;
        const q = T.deDia(d);
        q.a = M.alteracaoPadrao(E.score, q.s);
        if (canto() && p.a === -1 && q.s === 6) q.a = -1;
        return q;
      });
    });
    soarEvento(f.ev, f.si);
  }
  function apagarSel() {
    const f = acharSel();
    if (f) {
      alterar(() => { E.score.pautas[f.si].eventos.splice(f.i, 1); E.sel = null; E.cursor = { si: f.si, i: f.i }; });
      return;
    }
    const c = E.cursor || { si: E.si, i: pautaAtiva().eventos.length };
    if (c.i > 0) alterar(() => { E.score.pautas[c.si].eventos.splice(c.i - 1, 1); E.cursor = { si: c.si, i: c.i - 1 }; });
  }
  function definirFigura(t) {
    const f = acharSel();
    if (f && !canto() && !f.ev.div) {
      const d = E.ponto ? t * 1.5 : t;
      alterar(() => { f.ev.d = d; });
    }
    E.fig = t;
    atualizarFerramentas();
    atualizarEstado();
  }
  function alternarPonto() {
    E.ponto = !E.ponto;
    const f = acharSel();
    if (f && !canto() && !f.ev.div) {
      const fig = T.figura(f.ev.d);
      if (fig) alterar(() => { f.ev.d = E.ponto ? fig.fig.t * 1.5 : fig.fig.t; });
    }
    atualizarFerramentas(); atualizarEstado();
  }
  function aplicarAlteracao(a) {
    const id = E.sel || E.ultimo;
    const f = id ? M.acharEvento(E.score, id) : null;
    if (!f || !f.ev.p.length) return aviso('Selecione uma nota (clique nela) e depois escolha ♯, ♭ ou ♮.');
    if (canto()) {
      if (a === 0 || f.ev.p[0].s === 6) alterar(() => { f.ev.p[0].a = a === -1 && f.ev.p[0].s === 6 ? -1 : 0; });
      else return aviso('No canto gregoriano só existe o Si bemol (o “b mole”); as demais notas são naturais.');
    } else alterar(() => { f.ev.p.forEach(p => { p.a = a; }); });
    soarEvento(f.ev, f.si);
    if (!L.jaVista('acidente')) dica('acidente');
  }
  function inserirDivisio(tipo) {
    const c = E.cursor || { si: 0, i: pautaAtiva().eventos.length };
    alterar(() => {
      E.score.pautas[0].eventos.splice(c.i, 0, { id: M.uid(), p: [], d: 0, div: tipo });
      E.cursor = { si: 0, i: c.i + 1 }; E.sel = null;
    });
  }
  function adicionarAoAcorde(cab, altura) {
    const f = M.acharEvento(E.score, cab.id); if (!f || f.ev.div) return;
    if (f.ev.p.some(p => T.dia(p) === T.dia(altura))) { selecionar(cab.id); return; }
    alterar(() => { f.ev.p.push(altura); f.ev.p.sort((a, b) => T.dia(a) - T.dia(b)); E.ultimo = f.ev.id; });
    soarEvento(f.ev, f.si);
    if (!L.jaVista('acorde')) dica('acorde');
  }
  // Nota pelo nome (tecla do computador ou teclado da tela): oitava mais próxima da anterior.
  function alturaPorLetra(s) {
    const pt = pautaAtiva();
    const c = E.cursor && E.cursor.si === E.si ? E.cursor.i : pt.eventos.length;
    let ref = null;
    for (let i = Math.min(c, pt.eventos.length) - 1; i >= 0; i--) if (pt.eventos[i].p.length) { ref = pt.eventos[i].p[0]; break; }
    const casa = { treble: 4, treble8vb: 3, bass: 3, alto: 4 }[pt.clave] || 4; // oitava “central” de cada clave
    const refD = ref ? T.dia(ref) : (canto() ? T.modoAlturas(E.score.modo).dominante : casa * 7 + 3);
    let melhor = null;
    for (let o = 1; o <= 7; o++) { const d = o * 7 + s; if (!melhor || Math.abs(d - refD) < Math.abs(melhor - refD)) melhor = d; }
    const q = T.deDia(melhor); q.a = M.alteracaoPadrao(E.score, s);
    return q;
  }

  /* ================= eventos do mouse ================= */
  svg.addEventListener('pointermove', ev => {
    const { x, y } = pontoSvg(ev);
    if (E.arrasto) { arrastar(ev, y); return; }
    const alvo = alvoEm(x, y);
    E.hover = alvo;
    desenharFantasma(alvo, ev.shiftKey);
    svg.style.cursor = alvo && alvo.tipo === 'lacuna' ? 'crosshair' : '';
  });
  svg.addEventListener('pointerleave', () => { if (!E.arrasto) desenharFantasma(null); });
  svg.addEventListener('pointerdown', ev => {
    A.iniciar();
    const harm = ev.target.closest && ev.target.closest('[data-harm]');
    if (harm) { mostrarAba('harmonia'); const sel = $(`#harm-${harm.dataset.harm}`); if (sel) sel.focus(); return; }
    if (ev.target.classList && ev.target.classList.contains('letra')) { mostrarAba('letra'); return; }
    if (P.tocando()) pararReproducao();
    const { x, y } = pontoSvg(ev);
    const alvo = alvoEm(x, y);
    if (!alvo || alvo.tipo === 'fora') { if (E.sel) { E.sel = null; desenhar(); } return; }
    if (alvo.tipo === 'nota') {
      if ((E.acorde || ev.shiftKey) && !alvo.reg.canto) { adicionarAoAcorde(alvo.cab, alvo.altura); return; }
      selecionar(alvo.cab.id);
      if (ev.pointerType !== 'touch') {
        const f = M.acharEvento(E.score, alvo.cab.id);
        if (f && f.ev.p.length) {
          E.arrasto = { id: alvo.cab.id, pos: alvo.pos, reg: alvo.reg, foto: JSON.stringify(E.score), moveu: false };
          svg.setPointerCapture(ev.pointerId);
          svg.style.cursor = 'grabbing';
        }
      }
      return;
    }
    if (alvo.tipo === 'lacuna') {
      const e = novoEvento(alvo.altura, alvo.lac);
      inserir(alvo.reg.si, alvo.lac.indice, e, alvo.lac.compasso);
    }
  });
  function arrastar(ev, y) {
    const a = E.arrasto;
    const pos = Math.round((y - a.reg.yTop) / a.reg.meio);
    if (pos === a.pos) return;
    const f = M.acharEvento(E.score, a.id); if (!f) return;
    const delta = a.pos - pos; // subir na pauta = número diatônico maior
    if (!a.moveu) { E.desfazer.push(a.foto); E.refazer = []; a.moveu = true; }
    a.pos = pos;
    f.ev.p = f.ev.p.map(p => { const q = T.deDia(T.dia(p) + delta); q.a = M.alteracaoPadrao(E.score, q.s); return q; });
    desenhar();
    soarEvento(f.ev, f.si);
  }
  svg.addEventListener('pointerup', ev => {
    if (E.arrasto) {
      const moveu = E.arrasto.moveu;
      E.arrasto = null;
      try { svg.releasePointerCapture(ev.pointerId); } catch (e) { /* já solto */ }
      svg.style.cursor = '';
      if (moveu) { IO.autoSalvar(E.score); verificarAula(); }
    }
  });

  /* ================= teclado do computador ================= */
  document.addEventListener('keydown', ev => {
    const tag = (ev.target.tagName || '').toLowerCase();
    if (['input', 'textarea', 'select'].includes(tag) || ev.target.isContentEditable) {
      if (ev.key === 'Escape') ev.target.blur();
      return;
    }
    if (!$('#confirma').hidden) { if (ev.key === 'Escape') $('#confirma .nao').click(); return; }
    if (!$('#modal').hidden) { if (ev.key === 'Escape') fecharModal(); return; }
    const ctrl = ev.ctrlKey || ev.metaKey;
    const k = ev.key;
    if (ctrl && k.toLowerCase() === 'z') { ev.preventDefault(); ev.shiftKey ? refazer() : desfazer(); return; }
    if (ctrl && k.toLowerCase() === 'y') { ev.preventDefault(); refazer(); return; }
    if (ctrl && k.toLowerCase() === 's') { ev.preventDefault(); salvar(); return; }
    if (ctrl) return;
    if (k === ' ') { ev.preventDefault(); alternarReproducao(); return; }
    if (k === 'Escape') { E.sel = null; desenhar(); return; }
    if (k === 'Delete' || k === 'Backspace') { ev.preventDefault(); apagarSel(); return; }
    if (k === 'ArrowUp' || k === 'ArrowDown') {
      ev.preventDefault();
      const sinal = k === 'ArrowUp' ? 1 : -1;
      if (ev.shiftKey && !canto()) moverSel(sinal, true); else moverSel(sinal * (ev.altKey ? 7 : 1));
      return;
    }
    if (k === 'ArrowLeft' || k === 'ArrowRight') {
      ev.preventDefault();
      const pt = pautaAtiva();
      const f = acharSel();
      let i = f ? f.i + (k === 'ArrowRight' ? 1 : -1) : (k === 'ArrowLeft' ? pt.eventos.length - 1 : 0);
      if (i >= 0 && i < pt.eventos.length) selecionar(pt.eventos[i].id);
      return;
    }
    if (!canto() && '23456'.includes(k)) { definirFigura({ 2: 1, 3: 2, 4: 4, 5: 8, 6: 16 }[k]); return; }
    if (!canto() && k === '.') { alternarPonto(); return; }
    if (!canto() && (k === '0' || k.toLowerCase() === 'r')) {
      const d = E.ponto ? E.fig * 1.5 : E.fig;
      const c = E.cursor && E.cursor.si === E.si ? E.cursor : { si: E.si, i: pautaAtiva().eventos.length };
      inserir(c.si, c.i, M.pausa(d));
      return;
    }
    const letra = 'cdefgab'.indexOf(k.toLowerCase());
    if (letra >= 0 && k.length === 1) { E.sel = null; inserirNoCursor(alturaPorLetra(letra)); return; }
    if (k === '#' || k === '+') aplicarAlteracao(1);
    if (k === '-') aplicarAlteracao(-1);
    if (k === '=') aplicarAlteracao(0);
  });

  /* ================= reprodução ================= */
  function alternarReproducao() { P.tocando() ? pararReproducao() : tocar(); }
  let acesas = [];
  function tocar(aPartirDe) {
    A.iniciar();
    const lt = P.linhaDoTempo(E.score);
    if (!lt.notas.length) return aviso('Ainda não há notas para tocar. Clique na pauta para escrever!');
    $('#camadaCursor') && ($('#camadaCursor').innerHTML = '');
    const btn = $('#btTocar'); btn.classList.add('tocando'); btn.querySelector('.ico').textContent = '■'; btn.querySelector('.rot').textContent = 'Parar';
    let ultimoScroll = 0;
    P.tocar(E.score, {
      aPartirDe: aPartirDe || null, metronomo: E.metronomo && !canto(),
      aoNota: soando => {
        acesas.forEach(el => el.classList.remove('tocando'));
        acesas = [];
        const midis = [];
        soando.forEach(n => {
          svg.querySelectorAll(`[data-ev="${n.id}"]`).forEach(el => { el.classList.add('tocando'); acesas.push(el); });
          n.alturas.forEach(p => midis.push(T.midi(p)));
        });
        K.definirAcesas(midis);
        const primeira = [...soando][0];
        if (primeira && E.render && performance.now() - ultimoScroll > 400) {
          const pos = E.render.posicoesEv.get(primeira.id);
          if (pos) {
            const area = $('#area');
            const b = svg.getBoundingClientRect(), ba = area.getBoundingClientRect();
            const yAbs = b.top - ba.top + area.scrollTop + pos.y;
            if (yAbs < area.scrollTop + 60 || yAbs > area.scrollTop + area.clientHeight - 120) area.scrollTo({ top: yAbs - area.clientHeight / 3, behavior: 'smooth' });
            ultimoScroll = performance.now();
          }
        }
      },
      aoTerminar: () => fimReproducao(),
    });
  }
  function pararReproducao() { P.parar(); fimReproducao(); }
  function fimReproducao() {
    const btn = $('#btTocar'); btn.classList.remove('tocando'); btn.querySelector('.ico').textContent = '▶'; btn.querySelector('.rot').textContent = 'Tocar';
    acesas.forEach(el => el.classList.remove('tocando')); acesas = [];
    K.definirAcesas([]);
    desenharCursor();
  }

  /* ================= barra de ferramentas ================= */
  function iconeFigura(t, pausa) {
    const s = 6.4, f = T.figura(t).fig;
    let h = '';
    if (pausa) h = R.glifo(f.resto, 4, f.resto === 'restWhole' ? 11 : f.resto === 'restHalf' ? 15 : 15, s);
    else {
      const x = 3, y = 25;
      h = R.glifo(f.cabeca, x, y, s);
      if (f.haste) {
        const xh = x + PV.GLYPHS[f.cabeca].w * s - 0.7;
        h += `<rect x="${xh}" y="${y - 3.4 * s}" width="0.9" height="${3.4 * s}"/>`;
        if (f.bandeiras) h += R.glifo(f.bandeiras === 1 ? 'flag8thUp' : 'flag16thUp', xh, y - 3.4 * s, s);
      }
    }
    return `<svg viewBox="0 0 22 29" aria-hidden="true">${h}</svg>`;
  }
  function montarFiguras() {
    const g = $('#grupoFiguras');
    const rot = {};
    [16, 8, 4, 2, 1].forEach(t => { rot[t] = T.descTempos(t, E.score.time || [4, 4]).split(' em ')[0]; });
    g.innerHTML = [16, 8, 4, 2, 1].map(t => `<button class="bt fig" data-fig="${t}" title="${T.nomeDuracao(t)} — ${T.descTempos(t, E.score.time)} (tecla ${({ 16: 6, 8: 5, 4: 4, 2: 3, 1: 2 })[t]})">${iconeFigura(t, E.pausa)}<small>${rot[t]}</small></button>`).join('') +
      `<button class="bt alternar" id="btPonto" aria-pressed="${E.ponto}" title="Ponto de aumento: acrescenta metade do valor (tecla .)">• Ponto</button>` +
      `<button class="bt alternar" id="btPausa" aria-pressed="${E.pausa}" title="Escrever pausas (silêncio) em vez de notas (tecla 0 insere uma pausa)">${iconeFigura(4, true).replace('viewBox', 'style="width:14px;height:20px;vertical-align:middle" viewBox')} Pausa</button>`;
    g.querySelectorAll('[data-fig]').forEach(b => b.addEventListener('click', () => definirFigura(+b.dataset.fig)));
    $('#btPonto').addEventListener('click', alternarPonto);
    $('#btPausa').addEventListener('click', () => {
      const f = acharSel();
      if (f && !canto() && !f.ev.div) {
        alterar(() => { if (f.ev.p.length) { f.ev._p = f.ev.p; f.ev.p = []; } else { f.ev.p = f.ev._p || [T.deDia(T.CLAVES[pautaAtiva().clave].topo - 4)]; delete f.ev._p; } });
        return;
      }
      E.pausa = !E.pausa; montarFiguras(); atualizarEstado();
    });
    atualizarFerramentas();
  }
  function atualizarFerramentas() {
    const f = acharSel();
    let figAtual = E.fig, pontoAtual = E.ponto;
    if (f && !canto() && !f.ev.div) { const fg = T.figura(f.ev.d); if (fg) { figAtual = fg.fig.t; pontoAtual = fg.ponto; } }
    $$('[data-fig]').forEach(b => b.classList.toggle('ativo', +b.dataset.fig === figAtual));
    const bp = $('#btPonto'); if (bp) bp.setAttribute('aria-pressed', pontoAtual);
    const bpa = $('#btPausa'); if (bpa) bpa.setAttribute('aria-pressed', E.pausa);
    $('#btAcorde').setAttribute('aria-pressed', E.acorde);
    $('#btNomes').setAttribute('aria-pressed', E.nomes);
    $('#btCores').setAttribute('aria-pressed', E.cores);
    $('#btMetronomo').setAttribute('aria-pressed', E.metronomo);
    $('#btTecladoEscreve').setAttribute('aria-pressed', E.tecladoEscreve);
    const ehC = canto();
    $('#grupoFiguras').hidden = ehC; $('#grupoAlteracoes').hidden = ehC; $('#grupoCanto').hidden = !ehC;
    $('#btMetronomo').hidden = ehC;
    const sel = f && f.ev;
    $('#btMora').setAttribute('aria-pressed', sel && ehC ? sel.d > 1 : E.mora);
    $('#btNeuma').setAttribute('aria-pressed', sel && ehC ? !!sel.m : E.neuma);
    $('#andamento').value = E.score.tempo; $('#valAndamento').textContent = E.score.tempo;
    $('#rotAndamento').textContent = ehC ? 'pulso' : '♩ =';
    $('#selSistema').value = E.sistema;
    $('#rotPautaAtiva').textContent = E.score.pautas.length > 1 ? `(${pautaAtiva().nome})` : '';
    $('#abaHarmonia').hidden = ehC;
  }
  function atualizarEstado() {
    const el = $('#estadoInsercao');
    if (!E.score) return;
    let t;
    if (canto()) t = `Escrevendo: punctum${E.mora ? ' com mora' : ''}${E.neuma ? ' na mesma sílaba' : ''} — clique no tetragrama`;
    else {
      const d = E.ponto ? E.fig * 1.5 : E.fig;
      t = `Escrevendo: ${T.nomeDuracao(d, E.pausa).toLowerCase()}${E.acorde ? ' · modo acorde' : ''} — clique na pauta`;
    }
    if (E.sel) t = 'Nota selecionada: arraste, use ↑ ↓, troque a figura ou apague (Delete). Esc solta.';
    el.textContent = t;
  }

  /* ================= painel lateral ================= */
  function mostrarAba(nome) {
    E.aba = nome;
    $$('.abas button').forEach(b => b.classList.toggle('ativa', b.dataset.aba === nome));
    $$('.conteudo-aba').forEach(c => { c.hidden = c.id !== 'aba-' + nome; });
    atualizarPainel();
  }
  const estreita = () => window.matchMedia('(max-width: 960px)').matches;
  function recolherPainel(sim) { $('.principal').classList.toggle('painel-recolhido', sim); setTimeout(desenhar, 30); }
  $$('.abas button').forEach(b => b.addEventListener('click', () => {
    const recolhido = $('.principal').classList.contains('painel-recolhido');
    if (estreita() && E.aba === b.dataset.aba && !recolhido) { recolherPainel(true); return; }
    if (recolhido) recolherPainel(false);
    mostrarAba(b.dataset.aba);
  }));
  if (estreita()) $('.principal').classList.add('painel-recolhido');
  function atualizarPainel() {
    atualizarFerramentas();
    const a = E.aba;
    if (a === 'nota') painelNota();
    else if (a === 'peca') painelPeca();
    else if (a === 'letra') painelLetra();
    else if (a === 'harmonia') painelHarmonia();
    else if (a === 'aprender') painelAprender();
  }
  function atualizarTudo() { desenhar(); }

  function intervaloAnterior(f) {
    const pt = E.score.pautas[f.si];
    for (let i = f.i - 1; i >= 0; i--) {
      const e = pt.eventos[i];
      if (e.p.length && !e.div) return { de: e.p[e.p.length - 1], int: T.intervalo(e.p[e.p.length - 1], f.ev.p[f.ev.p.length - 1]) };
    }
    return null;
  }
  function painelNota() {
    const el = $('#aba-nota');
    const f = acharSel();
    const s = E.score;
    if (!f) {
      const pt = pautaAtiva();
      const cl = canto() ? null : T.CLAVES[pt.clave];
      const inst = A.INSTRUMENTOS[pt.inst];
      el.innerHTML = `
        <h2>Como escrever</h2>
        <p>1. Escolha ${canto() ? 'se a nota continua a sílaba (melisma) ou começa outra' : 'a <b>duração</b> na barra de cima (semínima = 1 tempo)'}.</p>
        <p>2. Passe o mouse sobre ${canto() ? 'o tetragrama' : 'a pauta'} (no celular, toque direto): a nota-fantasma mostra o nome. <b>Clique</b> para escrever e ouvir.</p>
        <p>3. Clique numa nota para selecioná-la; <b>arraste</b> para cima ou para baixo para mudar a altura.</p>
        <p>4. Aperte <b>▶ Tocar</b> (ou a barra de espaço) e acompanhe as notas acendendo.</p>
        <div class="cartao destaque">
          <div class="rotulo">Pauta ativa</div>
          <p><b>${esc(pt.nome)}</b> — ${esc(inst ? inst.nome : pt.inst)}</p>
          ${cl ? `<p class="pequeno">${esc(cl.nome)}: ${esc(cl.desc)}</p>` : `<p class="pequeno">${esc(T.MODOS[s.modo].nome)} (${esc(T.MODOS[s.modo].maneria)}): finalis <b>${T.nome(T.deDia(T.modoAlturas(s.modo).finalis + (s.transposicao || 0)), E.sistema)}</b>, dominante <b>${T.nome(T.deDia(T.modoAlturas(s.modo).dominante + (s.transposicao || 0)), E.sistema)}</b>.</p>`}
          ${s.pautas.length > 1 ? `<p class="pequeno">Clique em qualquer pauta para escrever nela; o teclado escreve na pauta ativa.</p>` : ''}
        </div>
        <h3>Atalhos</h3>
        <p class="pequeno"><kbd>C</kbd>…<kbd>B</kbd> escrevem Dó…Si · ${canto() ? '' : '<kbd>2</kbd>–<kbd>6</kbd> figuras · <kbd>.</kbd> ponto · <kbd>0</kbd> pausa · '}<kbd>↑</kbd><kbd>↓</kbd> movem · <kbd>Delete</kbd> apaga · <kbd>Espaço</kbd> toca · <kbd>Ctrl</kbd>+<kbd>Z</kbd> desfaz</p>`;
      return;
    }
    const ev = f.ev;
    const pt = s.pautas[f.si];
    if (ev.div) {
      const desc = { minima: 'Divisio minima: respiração muito breve, quase só uma articulação.', minor: 'Divisio minor: separa membros de uma frase; breve respiração.', maior: 'Divisio maior: fim de frase; respiração completa.', finalis: 'Divisio finalis: fim da peça ou de uma grande seção.' }[ev.div];
      el.innerHTML = `<h2>Divisio</h2><p>${desc}</p><div class="linha-bts"><button class="bt" id="pnApagar">🗑 Apagar</button></div>`;
      $('#pnApagar').onclick = apagarSel;
      return;
    }
    if (!ev.p.length) {
      el.innerHTML = `<h2>${esc(T.nomeDuracao(ev.d, true))}</h2><p>Silêncio de ${esc(T.descTempos(ev.d, E.score.time))}.</p>
        <p class="pequeno">Cada figura tem uma pausa de mesma duração. As pausas também se somam no compasso.</p>
        <div class="linha-bts"><button class="bt" id="pnNota">♪ Virar nota</button><button class="bt" id="pnApagar">🗑 Apagar</button></div>`;
      $('#pnApagar').onclick = apagarSel;
      $('#pnNota').onclick = () => $('#btPausa').click();
      return;
    }
    const pTopo = ev.p[ev.p.length - 1];
    const inst = A.INSTRUMENTOS[pt.inst] || {};
    const freqs = ev.p.map(p => T.frequencia(inst.oitava ? { ...p, o: p.o + inst.oitava } : p, s.afinacao));
    const ia = intervaloAnterior(f);
    const letra = pt.letra ? M.distribuirLetra(pt).mapa.get(f.i) : null;
    const nomesAc = ev.p.map(p => T.nomeComOitava(p, E.sistema)).join(' · ');
    const acordeInfo = ev.p.length >= 3 ? descreverAcorde(ev.p) : '';
    el.innerHTML = `
      <div class="nota-grande"><div class="bolinha" style="background:${T.CORES[pTopo.s]}">${esc(T.nome(pTopo, E.sistema))}</div>
        <div><div class="nome">${esc(ev.p.length > 1 ? 'Acorde' : T.nomeExtenso(pTopo))}</div><div class="sub">${esc(ev.p.length > 1 ? nomesAc : (E.sistema === 'solfejo' ? T.nomeComOitava(pTopo, 'letras') + ' na notação internacional' : T.nomeComOitava(pTopo, 'solfejo')))}</div></div></div>
      <dl class="dados">
        <dt>Duração</dt><dd>${canto() ? (ev.d > 1 ? 'punctum com mora (dobrado)' : 'punctum (um pulso)') : esc(T.nomeDuracao(ev.d)) + ' — ' + esc(T.descTempos(ev.d, s.time))}</dd>
        <dt>Frequência</dt><dd>${freqs.map(x => x.toFixed(2).replace('.', ',') + ' Hz').join(' · ')}<br><span class="pequeno">${esc(T.AFINACOES[s.afinacao].nome)}${inst.oitava ? '; soa uma oitava abaixo' : ''}</span></dd>
        ${ia ? `<dt>Da nota anterior</dt><dd><b>${esc(ia.int.nome)}</b> ${esc(ia.int.dir)} (${T.nome(ia.de, E.sistema)} → ${T.nome(pTopo, E.sistema)}, ${ia.int.semitons} semitons)<br><span class="pequeno">${ia.int.numero === 1 ? 'nota repetida' : ia.int.numero === 2 ? 'grau conjunto (passo)' : 'salto'} · se soassem juntas: ${esc(ia.int.consonancia)}</span></dd>` : ''}
        ${letra ? `<dt>Sílaba</dt><dd>${letra.continua ? `continua “${esc(letra.dono.txt)}” (melisma)` : `“${esc(letra.txt)}”`}</dd>` : ''}
        ${acordeInfo ? `<dt>Acorde</dt><dd>${acordeInfo}</dd>` : ''}
      </dl>
      <div class="linha-bts">
        <button class="bt" id="pnSobe" title="Sobe um grau (↑)">↑ grau</button>
        <button class="bt" id="pnDesce" title="Desce um grau (↓)">↓ grau</button>
        <button class="bt" id="pnOitSobe" title="Uma oitava acima (Alt+↑)">↑ oitava</button>
        <button class="bt" id="pnOitDesce" title="Uma oitava abaixo (Alt+↓)">↓ oitava</button>
      </div>
      <div class="linha-bts">
        ${canto() ? `<button class="bt alternar" id="pnMora" aria-pressed="${ev.d > 1}">• Mora</button><button class="bt alternar" id="pnMel" aria-pressed="${!!ev.m}">⁀ Mesma sílaba</button>${pTopo.s === 6 ? `<button class="bt alternar" id="pnBem" aria-pressed="${pTopo.a === -1}">♭ Si bemol</button>` : ''}`
        : `<button class="bt" data-pa="1">♯</button><button class="bt" data-pa="-1">♭</button><button class="bt" data-pa="0">♮</button>
           <button class="bt" id="pnPausa">𝄽 Virar pausa</button>${(A.INSTRUMENTOS[pt.inst] || {}).familia === 'voz' || (pt.letra && pt.letra.trim()) ? `<button class="bt alternar" id="pnMel" aria-pressed="${!!ev.m}" title="Esta nota continua a sílaba anterior">⁀ Melisma</button>` : ''}`}
      </div>
      <div class="linha-bts"><button class="bt" id="pnTocar">▶ Tocar daqui</button><button class="bt" id="pnApagar">🗑 Apagar</button></div>
      <p class="pequeno">${explicarPosicao(pTopo, pt)}</p>`;
    $('#pnSobe').onclick = () => moverSel(1);
    $('#pnDesce').onclick = () => moverSel(-1);
    $('#pnOitSobe').onclick = () => moverSel(7);
    $('#pnOitDesce').onclick = () => moverSel(-7);
    $('#pnApagar').onclick = apagarSel;
    $('#pnTocar').onclick = () => tocar(ev.id);
    $$('#aba-nota [data-pa]').forEach(b => { b.onclick = () => aplicarAlteracao(+b.dataset.pa); });
    if ($('#pnPausa')) $('#pnPausa').onclick = () => $('#btPausa').click();
    if ($('#pnMora')) $('#pnMora').onclick = () => alterar(() => { ev.d = ev.d > 1 ? 1 : 2; });
    if ($('#pnMel')) $('#pnMel').onclick = () => { alterar(() => { ev.m = !ev.m; if (!ev.m) delete ev.m; }); if (!L.jaVista('melisma')) dica('melisma'); };
    if ($('#pnBem')) $('#pnBem').onclick = () => aplicarAlteracao(pTopo.a === -1 ? 0 : -1);
  }
  function descreverAcorde(ps) {
    const pcs = [...new Set(ps.map(p => (T.SEMITONS[p.s] + p.a + 12) % 12))];
    for (const p of ps) {
      const r = (T.SEMITONS[p.s] + p.a + 12) % 12;
      const rel = pcs.map(x => (x - r + 12) % 12).sort((a, b) => a - b).join(',');
      const tipo = { '0,4,7': 'maior', '0,3,7': 'menor', '0,3,6': 'diminuto', '0,4,8': 'aumentado', '0,4,7,10': 'com sétima (de dominante)', '0,3,7,10': 'menor com sétima', '0,4,7,11': 'maior com sétima maior' }[rel];
      if (tipo) {
        const baixo = ps[0];
        const inv = T.dia(baixo) % 7 === p.s ? 'estado fundamental' : (ps.length && ((T.SEMITONS[baixo.s] + baixo.a - r + 24) % 12 === 3 || (T.SEMITONS[baixo.s] + baixo.a - r + 24) % 12 === 4) ? '1ª inversão (terça no baixo)' : '2ª inversão (quinta no baixo)');
        return `${T.nome(p, E.sistema)} ${tipo} — ${inv}`;
      }
    }
    return 'agregado (não é uma tríade simples)';
  }
  function explicarPosicao(p, pt) {
    if (canto()) {
      const md = T.modoAlturas(E.score.modo), tr = E.score.transposicao || 0;
      const d = T.dia(p);
      if (d % 7 === (md.finalis + tr) % 7) return 'Esta é a <b>finalis</b> do modo: a nota de repouso.';
      if (d === md.dominante + tr) return 'Esta é a <b>dominante</b> (tenor): a corda de recitação do modo.';
      return 'No canto, as alturas são relativas: a clave diz qual linha é o Dó (ou o Fá); o resto se conta a partir dela.';
    }
    const cl = T.CLAVES[pt.clave];
    const pos = cl.topo - T.dia(p);
    const onde = pos % 2 === 0 ? (pos >= 0 && pos <= 8 ? `na ${5 - pos / 2}ª linha` : 'numa linha suplementar') : (pos > 0 && pos < 8 ? `no ${4 - (pos - 1) / 2}º espaço` : 'num espaço fora da pauta');
    return `Na ${cl.nome.toLowerCase()}, esta nota fica ${onde} (contando de baixo para cima).`;
  }

  function painelPeca() {
    const el = $('#aba-peca');
    const s = E.score;
    const estilo = M.ESTILOS[s.estilo];
    const opcoesInst = cat => Object.entries(A.INSTRUMENTOS).filter(([k]) => cat === 'canto' ? k.startsWith('schola') : !k.startsWith('schola')).map(([k, v]) => `<option value="${k}">${esc(v.nome)}</option>`).join('');
    const tons = [];
    for (let f = -7; f <= 7; f++) ['major', 'minor'].forEach(mo => tons.push({ f, mo }));
    el.innerHTML = `
      <h2>${esc(estilo.icone)} ${esc(estilo.nome)}</h2>
      <p class="pequeno">${esc(estilo.desc)}</p>
      <div class="campo"><label for="pcAutor">Compositor(a)</label><input id="pcAutor" value="${esc(s.autor || '')}" placeholder="Seu nome"></div>
      ${canto() ? `
        <div class="campo"><label for="pcModo">Modo</label><select id="pcModo">${T.MODOS.slice(1).map(m => `<option value="${m.n}">${m.nome} — ${m.maneria} (${m.grego})</option>`).join('')}</select></div>
        <div class="cartao"><p class="citacao">${esc(T.MODOS[s.modo].ethos)}</p>
          <p class="pequeno">Finalis <b>${T.nome(T.deDia(T.modoAlturas(s.modo).finalis + (s.transposicao || 0)), E.sistema)}</b> (faixa vermelha) · dominante <b>${T.nome(T.deDia(T.modoAlturas(s.modo).dominante + (s.transposicao || 0)), E.sistema)}</b> (faixa azul). ${T.MODOS[s.modo].n % 2 ? 'Modo autêntico: a melodia se move acima da finalis, até a oitava.' : 'Modo plagal: a melodia desce até uma quarta abaixo da finalis.'}</p>
          <p class="pequeno">Verso mnemônico medieval (anônimo) sobre o caráter dos modos: “Omnibus est primus, sed et alter tristibus aptus; tertius iratus, quartus dicitur fieri blandus; quintus vult laetos, sextum pietate probatos; septimus est iuvenum, sed postremus est sapientum.”</p></div>
        <div class="campo"><label for="pcTransp">Escrita da finalis</label><select id="pcTransp"><option value="0">Na posição normal</option><option value="4">Uma quinta acima (confinalis)</option></select></div>
      ` : `
        <div class="campo"><label for="pcCompasso">Compasso</label><select id="pcCompasso">${[[2, 4], [3, 4], [4, 4], [2, 2], [3, 8], [6, 8], [9, 8], [12, 8]].map(([n, d]) => `<option value="${n}/${d}">${n}/${d} — ${esc(T.descCompasso([n, d]))}</option>`).join('')}</select></div>
        <div class="campo"><label for="pcTom">Tonalidade</label><select id="pcTom">${tons.map(t => `<option value="${t.f}|${t.mo}">${esc(T.nomeTonalidade({ fifths: t.f, mode: t.mo }))} — ${esc(T.descArmadura(t.f))}</option>`).join('')}</select></div>
      `}
      <div class="campo"><label for="pcAndamento">Andamento: <output id="pcAndVal">${s.tempo}</output> ${canto() ? 'pulsos' : 'semínimas'} por minuto <span class="pequeno">(${nomeAndamento(s.tempo)})</span></label><input id="pcAndamento" type="range" min="30" max="220" value="${s.tempo}"></div>
      <div class="campo"><label for="pcEspaco">Onde a música soa</label><select id="pcEspaco">${Object.entries(A.ESPACOS).map(([k, v]) => `<option value="${k}">${esc(v.nome)}</option>`).join('')}</select></div>
      <div class="campo"><label for="pcAfin">Afinação</label><select id="pcAfin">${Object.entries(T.AFINACOES).map(([k, v]) => `<option value="${k}">${esc(v.nome)}</option>`).join('')}</select><span class="pequeno">${esc(T.AFINACOES[s.afinacao].desc)}</span></div>
      <h3>Pautas</h3>
      <div class="pautas-lista">${s.pautas.map((pt, i) => `
        <div class="cartao">
          <input data-nome="${i}" value="${esc(pt.nome)}" aria-label="Nome da pauta" style="font-weight:600;border:0;background:transparent;padding:0">
          <select data-inst="${i}" aria-label="Instrumento">${opcoesInst(canto() ? 'canto' : '')}</select>
          ${canto() ? '' : `<select data-clave="${i}" aria-label="Clave">${Object.entries(T.CLAVES).map(([k, v]) => `<option value="${k}">${esc(v.nome)}</option>`).join('')}</select>`}
          <div class="linha-bts">${canto() ? '' : `<button class="bt pequeno" data-ativar="${i}">✎ Escrever aqui</button>`}${s.pautas.length > 1 && !canto() ? `<button class="bt pequeno" data-tirar="${i}">Remover</button>` : ''}<button class="bt pequeno" data-ouvir="${i}">▶ Só esta</button></div>
        </div>`).join('')}</div>
      ${canto() ? '' : `<div class="linha-bts"><button class="bt" id="pcAddPauta">＋ Acrescentar pauta</button></div>`}
    `;
    const on = (id, evn, fn) => { const x = $(id); if (x) x.addEventListener(evn, fn); };
    on('#pcAutor', 'change', e => alterar(() => { s.autor = e.target.value; }));
    if (canto()) {
      $('#pcModo').value = s.modo;
      on('#pcModo', 'change', e => alterar(() => { s.modo = +e.target.value; }));
      $('#pcTransp').value = s.transposicao || 0;
      on('#pcTransp', 'change', e => alterar(() => { s.transposicao = +e.target.value; }));
    } else {
      $('#pcCompasso').value = s.time.join('/');
      on('#pcCompasso', 'change', e => { alterar(() => { s.time = e.target.value.split('/').map(Number); }); montarFiguras(); });
      $('#pcTom').value = `${s.key.fifths}|${s.key.mode}`;
      on('#pcTom', 'change', e => {
        const [f, mo] = e.target.value.split('|');
        alterar(() => {
          const antes = s.key.fifths;
          s.key = { fifths: +f, mode: mo };
          // reaplica a armadura às notas que seguiam a armadura antiga
          s.pautas.forEach(pt => pt.eventos.forEach(ev => ev.p.forEach(p => { if (p.a === T.alteracaoArmadura(antes, p.s)) p.a = T.alteracaoArmadura(+f, p.s); })));
        });
      });
    }
    on('#pcAndamento', 'input', e => { s.tempo = +e.target.value; $('#pcAndVal').textContent = s.tempo; atualizarFerramentas(); });
    on('#pcAndamento', 'change', () => { IO.autoSalvar(s); painelPeca(); });
    $('#pcEspaco').value = s.espaco;
    on('#pcEspaco', 'change', e => { alterar(() => { s.espaco = e.target.value; }); A.definirEspaco(s.espaco); });
    $('#pcAfin').value = s.afinacao;
    on('#pcAfin', 'change', e => alterar(() => { s.afinacao = e.target.value; }));
    $$('#aba-peca [data-inst]').forEach(x => { x.value = s.pautas[+x.dataset.inst].inst; x.onchange = () => alterar(() => { s.pautas[+x.dataset.inst].inst = x.value; }); });
    $$('#aba-peca [data-clave]').forEach(x => { x.value = s.pautas[+x.dataset.clave].clave; x.onchange = () => alterar(() => { s.pautas[+x.dataset.clave].clave = x.value; }); });
    $$('#aba-peca [data-nome]').forEach(x => { x.onchange = () => alterar(() => { s.pautas[+x.dataset.nome].nome = x.value; }); });
    $$('#aba-peca [data-ativar]').forEach(x => { x.onclick = () => { E.si = +x.dataset.ativar; E.cursor = null; E.sel = null; desenhar(); aviso(`Escrevendo em “${pautaAtiva().nome}”`); }; });
    $$('#aba-peca [data-tirar]').forEach(x => { x.onclick = async () => { if (await confirmar('Remover esta pauta e suas notas?', 'Remover')) alterar(() => { s.pautas.splice(+x.dataset.tirar, 1); E.si = 0; E.cursor = null; }); }; });
    $$('#aba-peca [data-ouvir]').forEach(x => { x.onclick = () => { const so = M.clonar(s); so.pautas.forEach((pt, i) => { if (i !== +x.dataset.ouvir) pt.eventos = pt.eventos.map(ev => ev.p.length ? M.pausa(ev.d) : ev); }); P.tocar(so, { aoTerminar: fimReproducao }); }; });
    on('#pcAddPauta', 'click', () => alterar(() => {
      s.pautas.push(M.pauta('Acompanhamento', 'bass', 'piano'));
      E.si = s.pautas.length - 1; E.cursor = null;
    }));
  }
  function nomeAndamento(bpm) {
    // Faixas aproximadas, como nas tabelas de metrônomo.
    if (bpm < 50) return 'Largo'; if (bpm < 66) return 'Larghetto / Adagio'; if (bpm < 76) return 'Adagio';
    if (bpm < 108) return 'Andante'; if (bpm < 120) return 'Moderato'; if (bpm < 156) return 'Allegro'; if (bpm < 176) return 'Vivace'; return 'Presto';
  }

  let fotoLetra = null;
  function painelLetra() {
    const el = $('#aba-letra');
    const s = E.score;
    const comLetra = s.pautas.map((pt, i) => ({ pt, i })).filter(({ pt }) => canto() || (A.INSTRUMENTOS[pt.inst] || {}).familia === 'voz' || (pt.letra && pt.letra.length));
    el.innerHTML = `
      <h2>Letra</h2>
      <p class="pequeno">Separe as sílabas com <b>hífen</b> e as palavras com <b>espaço</b>: <i>Ky-ri-e e-le-i-son</i>. Cada sílaba vai para uma nota, na ordem. Uma nota marcada como <b>mesma sílaba</b> (melisma) não recebe sílaba nova. Use <b>_</b> para juntar duas vogais numa nota (sinalefa): <i>o_mio</i>.</p>
      ${comLetra.length ? '' : '<p>Esta peça não tem pauta de voz. Em <b>Peça</b>, troque o instrumento de uma pauta para uma voz (soprano, tenor, coro) ou escreva a letra mesmo assim:</p>'}
      ${(comLetra.length ? comLetra : [{ pt: pautaAtiva(), i: E.si }]).map(({ pt, i }) => {
        return `<div class="campo"><label for="letra-${i}">${esc(pt.nome)}</label>
          <textarea id="letra-${i}" data-letra="${i}" spellcheck="false" placeholder="${canto() ? 'Ky-ri-e e-le-i-son' : 'Can-ta, can-ta...'}">${esc(pt.letra || '')}</textarea>
          <span class="pequeno info-letra">${infoLetra(pt)}</span>
          <div class="linha-bts">
            <button class="bt pequeno" data-silabar="${i}" title="Divide as palavras em sílabas pelas regras do latim eclesiástico">Separar sílabas (latim)</button>
            <button class="bt pequeno" data-recitar="${i}" title="Cria uma nota para cada sílaba">${canto() ? 'Criar recitação' : 'Criar uma nota por sílaba'}</button>
          </div></div>`;
      }).join('')}
      ${canto() ? `<div class="cartao"><p class="pequeno"><b>Como nasce um canto:</b> “Criar recitação” põe todas as sílabas na <b>dominante</b> do modo (canto <i>recto tono</i>, como na salmodia) e a última na <b>finalis</b>. Depois, arraste notas para desenhar a melodia, valorize as sílabas tônicas e acrescente melismas clicando logo à direita de uma nota.</p></div>` : ''}`;
    $$('#aba-letra [data-letra]').forEach(t => {
      t.addEventListener('focus', () => { fotoLetra = JSON.stringify(E.score); });
      t.addEventListener('input', () => {
        if (fotoLetra) { E.desfazer.push(fotoLetra); E.refazer = []; fotoLetra = null; }
        const pt = E.score.pautas[+t.dataset.letra];
        pt.letra = t.value;
        desenharSemPainel();
        IO.autoSalvar(E.score);
        const info = t.parentElement.querySelector('.info-letra');
        if (info) info.innerHTML = infoLetra(pt);
      });
      t.addEventListener('change', () => verificarAula());
    });
    $$('#aba-letra [data-silabar]').forEach(b => { b.onclick = () => { const i = +b.dataset.silabar; alterar(() => { s.pautas[i].letra = M.silabarLatim(s.pautas[i].letra || ''); }); }; });
    $$('#aba-letra [data-recitar]').forEach(b => { b.onclick = () => criarRecitacao(+b.dataset.recitar); });
  }
  function infoLetra(pt) {
    const dist = M.distribuirLetra(pt);
    const nNotas = pt.eventos.filter(e => e.p.length && !e.m && !e.div).length;
    return `${M.silabas(pt.letra).length} sílabas · ${nNotas} notas que recebem sílaba${dist.sobra.length ? ` · <b>sobram:</b> ${esc(dist.sobra.map(x => x.txt).join(' '))}` : ''}`;
  }
  function desenharSemPainel() {
    const aba = E.aba; E.aba = '__'; desenhar(); E.aba = aba; atualizarFerramentas();
  }
  async function criarRecitacao(si) {
    const s = E.score, pt = s.pautas[si];
    const sil = M.silabas(pt.letra);
    if (!sil.length) return aviso('Escreva a letra primeiro, com as sílabas separadas por hífen.');
    if (pt.eventos.some(e => e.p.length) && !(await confirmar('Isto substitui as notas desta pauta por uma nota por sílaba. Continuar?', 'Substituir'))) return;
    alterar(() => {
      if (canto()) {
        const md = T.modoAlturas(s.modo), tr = s.transposicao || 0;
        pt.eventos = sil.map((x, k) => M.nota(T.deDia(k === sil.length - 1 ? md.finalis + tr : md.dominante + tr), k === sil.length - 1 ? 2 : 1));
        pt.eventos.push({ id: M.uid(), p: [], d: 0, div: 'finalis' });
      } else {
        const t = T.tonica(s.key);
        const cl = T.CLAVES[pt.clave];
        let d = cl.topo - 6;
        while (((d % 7) + 7) % 7 !== t.s) d++;
        pt.eventos = sil.map(() => M.nota({ ...T.deDia(d), a: T.alteracaoArmadura(s.key.fifths, t.s) }, E.fig));
      }
      E.cursor = null; E.sel = null;
    });
  }

  function painelHarmonia() {
    const el = $('#aba-harmonia');
    const s = E.score;
    if (canto()) { el.innerHTML = '<p>O canto gregoriano é monódico: uma só linha, sem acordes.</p>'; return; }
    const n = Math.max(H.nCompassosMelodia(s), 1);
    const opc = [];
    for (let g = 0; g < 7; g++) [false, true].forEach(st => { if (st && g !== 4) return; const c = T.cifra(s.key, g, st); opc.push({ v: `${g}${st ? 's' : ''}`, txt: `${c.romano} — ${c.cifra}` }); });
    const alvo = s.estilo === 'coral' ? 'as vozes de contralto, tenor e baixo' : s.estilo === 'opera' ? 'as pautas da orquestra' : s.estilo === 'piano' ? 'a mão esquerda' : 'uma nova pauta de acompanhamento';
    el.innerHTML = `
      <h2>Harmonia</h2>
      <p class="pequeno">Escolha um acorde para cada compasso da melodia (a primeira pauta). O assistente pode sugerir e depois escrever ${alvo}.</p>
      <div class="linha-bts"><button class="bt primario" id="hmSugerir">✨ Sugerir acordes</button><button class="bt" id="hmLimpar">Limpar</button></div>
      <div>${Array.from({ length: n }, (_, m) => {
        const h = s.harmonia[m];
        const v = h ? `${h.grau}${h.setima ? 's' : ''}` : '';
        const fn = h ? T.funcao(s.key, h.grau) : null;
        return `<div class="acorde-linha"><span>c. ${m + 1}</span><select id="harm-${m}" data-harm="${m}"><option value="">—</option>${opc.map(o => `<option value="${o.v}" ${o.v === v ? 'selected' : ''}>${esc(o.txt)}</option>`).join('')}</select>${fn ? `<span style="grid-column:2"><span class="funcao ${fn.f}">${fn.f}</span> ${esc(fn.desc)}</span>` : ''}</div>`;
      }).join('')}</div>
      ${s.estilo === 'coral' ? '' : `<div class="campo"><label for="hmPadrao">Padrão do acompanhamento</label><select id="hmPadrao">${Object.entries(H.PADROES).map(([k, v]) => `<option value="${k}">${esc(v.nome)}</option>`).join('')}</select><span class="pequeno" id="hmDesc"></span></div>`}
      <div class="linha-bts"><button class="bt primario" id="hmEscrever">✎ Escrever ${s.estilo === 'coral' ? 'as vozes' : 'o acompanhamento'}</button></div>
      <div class="cartao">
        <p class="pequeno"><span class="funcao T">T</span> <b>Tônica</b>: repouso. <span class="funcao S">S</span> <b>Subdominante</b>: afastamento. <span class="funcao D">D</span> <b>Dominante</b>: tensão que pede a tônica.</p>
        <p class="pequeno">Caminho clássico: T → S → D → T. Terminar com <b>V → I</b> é a <b>cadência perfeita</b>; <b>IV → I</b>, a <b>plagal</b> (o “Amém”); parar no <b>V</b>, uma <b>semicadência</b>, como uma vírgula.</p>
        ${s.estilo === 'coral' ? '<p class="pequeno">No coral, o assistente põe a fundamental no baixo, completa a tríade e evita quintas e oitavas paralelas — as regras do contraponto a quatro partes.</p>' : ''}
      </div>`;
    const pad = $('#hmPadrao');
    if (pad) { pad.value = s.time && s.time[0] === 3 ? 'valsa' : 'arpejo'; const d = () => { $('#hmDesc').textContent = H.PADROES[pad.value].desc; }; pad.onchange = d; d(); }
    $$('#aba-harmonia select[data-harm]').forEach(sel => sel.addEventListener('change', () => alterar(() => {
      const m = +sel.dataset.harm;
      if (!sel.value) delete s.harmonia[m]; else s.harmonia[m] = { grau: +sel.value[0], ...(sel.value.endsWith('s') ? { setima: true } : {}) };
    })));
    $('#hmSugerir').onclick = () => {
      if (!M.todasAsNotas(s).some(x => x.si === 0)) return aviso('Escreva primeiro uma melodia na primeira pauta.');
      alterar(() => { s.harmonia = H.sugerir(s, 0); });
      aviso('Acordes sugeridos a partir das notas de cada compasso. Ouça e troque o que quiser!');
    };
    $('#hmLimpar').onclick = () => alterar(() => { s.harmonia = {}; });
    $('#hmEscrever').onclick = () => escreverAcompanhamento(pad ? pad.value : 'bloco');
  }
  async function escreverAcompanhamento(padrao) {
    const s = E.score;
    const n = Math.max(H.nCompassosMelodia(s), 1);
    if (!Object.keys(s.harmonia).length) { s.harmonia = H.sugerir(s, 0); }
    const temNotas = idxs => idxs.some(i => s.pautas[i] && s.pautas[i].eventos.some(e => e.p.length));
    if (s.estilo === 'coral') {
      if (s.pautas.length < 4) return aviso('O coral precisa das 4 pautas (S, C, T, B).');
      if (temNotas([1, 2, 3]) && !(await confirmar('Substituir as notas de contralto, tenor e baixo?', 'Substituir'))) return;
      alterar(() => { const v = H.vozesCoral(s, s.harmonia, n); s.pautas[1].eventos = v.A; s.pautas[2].eventos = v.T; s.pautas[3].eventos = v.B; });
    } else if (s.estilo === 'opera' && s.pautas.length >= 3) {
      if (temNotas([1, 2]) && !(await confirmar('Substituir as notas da orquestra?', 'Substituir'))) return;
      alterar(() => { s.pautas[1].eventos = H.gerar(s, s.harmonia, n, padrao, 'agudo'); s.pautas[2].eventos = H.gerar(s, s.harmonia, n, padrao === 'arpejo' ? 'bloco' : padrao, 'grave'); });
    } else {
      let alvo = s.pautas.findIndex((pt, i) => i > 0 && pt.clave === 'bass');
      if (alvo < 0) alvo = s.pautas.length > 1 ? 1 : -1;
      if (alvo > 0 && temNotas([alvo]) && !(await confirmar(`Substituir as notas de “${s.pautas[alvo].nome}”?`, 'Substituir'))) return;
      alterar(() => {
        if (alvo < 0) { s.pautas.push(M.pauta('Acompanhamento', 'bass', s.pautas[0].inst === 'piano' ? 'piano' : 'piano')); alvo = s.pautas.length - 1; }
        s.pautas[alvo].eventos = H.gerar(s, s.harmonia, n, padrao, 'piano');
      });
    }
    aviso('Acompanhamento escrito. Toque ▶ para ouvir — e edite as notas como quiser.');
  }

  function painelAprender() {
    const el = $('#aba-aprender');
    const feitas = L.feitas();
    if (E.aula) {
      const a = L.AULAS.find(x => x.id === E.aula);
      const idx = L.AULAS.indexOf(a);
      const ok = a.ok(E.score);
      el.innerHTML = `
        <div class="linha-bts"><button class="bt pequeno" id="auVoltar">← Todas as aulas</button></div>
        <h2>Aula ${idx + 1}: ${esc(a.titulo)}</h2>
        ${a.texto}
        <div class="objetivo ${ok ? 'ok' : ''}"><span class="marca-ok">${ok ? '✅' : '🎯'}</span><div><b>${ok ? 'Feito!' : 'Desafio'}</b><br>${a.objetivo}</div></div>
        ${ok ? `<p>${a.parabens}</p>${L.AULAS[idx + 1] ? `<div class="linha-bts"><button class="bt primario" id="auProx">Próxima aula: ${esc(L.AULAS[idx + 1].titulo)} →</button></div>` : '<p><b>Você concluiu todas as aulas!</b> Agora é compor.</p>'}` : ''}`;
      $('#auVoltar').onclick = () => { E.aula = null; painelAprender(); };
      if ($('#auProx')) $('#auProx').onclick = () => comecarAula(L.AULAS[idx + 1].id);
      return;
    }
    el.innerHTML = `
      <h2>Aprender criando</h2>
      <p class="pequeno">Aulas curtas: cada uma explica um conceito e propõe um desafio. A Pauta Viva confere sozinha quando você conseguir.</p>
      <div class="aula-lista">${L.AULAS.map((a, i) => `<button class="aula-item ${feitas[a.id] ? 'feita' : ''}" data-aula="${a.id}"><span class="num">${feitas[a.id] ? '✓' : i + 1}</span><span><b>${esc(a.titulo)}</b><small>${esc(a.resumo)}</small></span></button>`).join('')}</div>
      <h3>Glossário</h3>
      <dl class="glossario">${L.GLOSSARIO.map(([t, d]) => `<dt>${esc(t)}</dt><dd>${d}</dd>`).join('')}</dl>`;
    $$('#aba-aprender [data-aula]').forEach(b => { b.onclick = () => comecarAula(b.dataset.aula); });
  }
  function comecarAula(id) {
    const a = L.AULAS.find(x => x.id === id);
    guardarAtualSeTiverNotas();
    E.score = M.criar(a.estilo, `Aula: ${a.titulo}`);
    E.desfazer = []; E.refazer = []; E.sel = null; E.cursor = null; E.si = 0; E.aula = id; E.aulaOk = false; E.ultimo = null;
    E.pausa = false; E.ponto = false; E.fig = 4;
    montarFiguras();
    recolherPainel(false);
    desenhar();
    mostrarAba('aprender');
    if (a.estilo === 'gregoriano') dica('gregoriano', true);
  }
  function verificarAula() {
    if (!E.aula) return;
    const a = L.AULAS.find(x => x.id === E.aula);
    const ok = a.ok(E.score);
    if (ok && !E.aulaOk) {
      E.aulaOk = true;
      L.marcarFeita(a.id);
      aviso('✅ Desafio cumprido!');
      mostrarAba('aprender');
    } else if (!ok) E.aulaOk = false;
    if (E.aba === 'aprender') painelAprender();
  }

  /* ================= dicas ================= */
  function dica(chave, forcar, ...args) {
    if (!forcar && L.jaVista(chave)) return;
    let txt = L.DICAS[chave];
    if (typeof txt === 'function') txt = txt(...args);
    if (!txt) return;
    L.marcarVista(chave);
    const d = $('#dica');
    d.querySelector('.conteudo').innerHTML = '💡 ' + txt;
    d.hidden = false;
    clearTimeout(dica.t);
    dica.t = setTimeout(() => { d.hidden = true; }, 14000);
  }
  $('#dica .fechar').addEventListener('click', () => { $('#dica').hidden = true; });
  function dicasDepoisDeInserir(ev, si, antes) {
    if (!ev.p.length) { dica('pausa'); return; }
    if (antes.notas === 0) { dica('primeiraNota', false, T.nome(ev.p[0], E.sistema)); return; }
    const pt = E.score.pautas[si];
    if (!canto()) {
      const pos = T.CLAVES[pt.clave].topo - T.dia(ev.p[0]);
      if ((pos < -1 || pos > 9) && !L.jaVista('suplementar')) { dica('suplementar'); return; }
      const seg = M.segmentar(pt, E.score.time);
      if (seg.segs.some(sg => sg.liga) && !L.jaVista('ligadura')) { dica('ligadura'); return; }
      if (seg.total >= seg.MT && !L.jaVista('compassoCompleto')) { dica('compassoCompleto'); return; }
      if ((A.INSTRUMENTOS[pt.inst] || {}).familia === 'voz' && !pt.letra && pt.eventos.length > 3) dica('letra');
    } else if (pt.eventos.length > 3) dica('melisma');
  }

  /* ================= modais ================= */
  function abrirModal(html, montar) {
    const m = $('#modal');
    m.querySelector('.corpo').innerHTML = html;
    m.hidden = false;
    if (montar) montar(m.querySelector('.corpo'));
  }
  function fecharModal() { $('#modal').hidden = true; }
  $('#modal .fechar').addEventListener('click', fecharModal);
  $('#modal').addEventListener('pointerdown', e => { if (e.target.id === 'modal') fecharModal(); });

  function guardarAtualSeTiverNotas() {
    if (E.score && M.todasAsNotas(E.score).length > 0) IO.salvar(E.score);
  }
  function carregar(score, { aviso: av } = {}) {
    pararReproducao();
    E.score = M.validar(score);
    E.desfazer = []; E.refazer = []; E.sel = null; E.cursor = null; E.si = 0; E.ultimo = null; E.aula = null;
    E.pausa = false; E.ponto = false;
    $('#dica').hidden = true;
    $('#titulo').value = E.score.titulo || '';
    montarFiguras();
    desenhar();
    IO.autoSalvar(E.score);
    if (av) aviso(av);
    if (canto()) dica('gregoriano');
    $('#area').scrollTo({ top: 0 });
  }
  function modalNovo(boasVindas) {
    abrirModal(`
      <h2>${boasVindas ? 'Bem-vindo à Pauta Viva!' : 'Nova composição'}</h2>
      <p>${boasVindas ? 'Aqui você escreve música clicando na pauta, ouve na hora e aprende a ler partitura enquanto cria. Escolha por onde começar:' : 'Escolha o tipo de música:'}</p>
      <div class="grade-estilos">${Object.entries(M.ESTILOS).map(([k, v]) => `<button class="estilo" data-estilo="${k}"><span class="ico">${v.icone}</span><b>${esc(v.nome)}</b><span>${esc(v.desc)}</span></button>`).join('')}
        <button class="estilo" data-aulas="1"><span class="ico">🎓</span><b>Aprender do zero</b><span>Aulas curtas com desafios: altura, nomes das notas, ritmo, compasso, escalas, acordes…</span></button>
      </div>
      ${boasVindas ? '<p class="pequeno" style="margin-top:14px">Dica: não precisa saber nada de teoria. Clique, ouça, mude. Os nomes e as cores das notas podem ser desligados quando você já souber ler.</p>' : ''}`,
    c => {
      c.querySelectorAll('[data-estilo]').forEach(b => b.onclick = () => {
        guardarAtualSeTiverNotas();
        const est = b.dataset.estilo;
        carregar(M.criar(est, est === 'gregoriano' ? 'Canto' : est === 'opera' ? 'Ária' : 'Minha composição'));
        fecharModal();
        if (est === 'gregoriano') { mostrarAba('letra'); } else if (boasVindas) dica('inicio', true);
      });
      const au = c.querySelector('[data-aulas]');
      au.onclick = () => { fecharModal(); comecarAula(L.AULAS[0].id); };
    });
  }
  function modalAbrir(abaIni = 'exemplos') {
    const salvos = IO.lista();
    abrirModal(`
      <h2>Abrir</h2>
      <div class="abas" style="margin:8px 0 4px">
        <button data-ab="exemplos">Exemplos</button><button data-ab="minhas">Minhas composições (${salvos.length})</button><button data-ab="arquivo">Arquivo</button><button data-ab="codigo">Colar código</button><button data-ab="gabc">Canto (GABC)</button>
      </div>
      <div data-pn="exemplos" class="lista-arquivos">${X.EXEMPLOS.map(x => `<div class="item"><div class="info"><b>${esc(x.titulo)}</b> <small>${esc(M.ESTILOS[x.estilo].icone)} ${esc(x.nivel)} — ${esc(x.fonte)}</small></div><button class="bt" data-ex="${x.id}">Abrir</button></div>`).join('')}</div>
      <div data-pn="minhas" class="lista-arquivos">${salvos.length ? salvos.map(x => `<div class="item"><div class="info"><b>${esc(x.titulo)}</b><small>${esc((M.ESTILOS[x.estilo] || {}).nome || '')} · ${new Date(x.data).toLocaleString('pt-BR')}</small></div><button class="bt" data-abre="${x.id}">Abrir</button><button class="bt bt-icone" data-apaga="${x.id}" title="Apagar">🗑</button></div>`).join('') : '<p class="pequeno">Nada salvo ainda. Use 💾 Salvar — as composições ficam guardadas neste navegador.</p>'}</div>
      <div data-pn="arquivo"><p>Abra um arquivo <b>.pauta.json</b> exportado pela Pauta Viva.</p><input type="file" id="arqJson" accept=".json,application/json"></div>
      <div data-pn="codigo"><p>Cole aqui o <b>código da música</b> que alguém compartilhou com você (ou um link da Pauta Viva).</p>
        <div class="campo"><textarea id="txtCodigo" spellcheck="false" style="font-family:monospace;font-size:12px"></textarea></div><button class="bt primario" id="btCodigo">Abrir</button></div>
      <div data-pn="gabc"><p>Cole um canto em <b>GABC</b>, o formato do projeto Gregorio. Milhares de cantos estão no <a href="https://gregobase.selapa.net/" target="_blank" rel="noopener">GregoBase</a> (abra um canto e use “gabc” para baixar).</p>
        <div class="campo"><textarea id="txtGabc" placeholder="name:...;&#10;%%&#10;(c4) KY(f)ri(gfg)e(h.) ..."></textarea></div><button class="bt primario" id="btGabc">Importar</button></div>`,
    c => {
      const mostrar = ab => { c.querySelectorAll('[data-ab]').forEach(b => b.classList.toggle('ativa', b.dataset.ab === ab)); c.querySelectorAll('[data-pn]').forEach(p => { p.hidden = p.dataset.pn !== ab; }); };
      c.querySelectorAll('[data-ab]').forEach(b => b.onclick = () => mostrar(b.dataset.ab));
      mostrar(abaIni);
      c.querySelectorAll('[data-ex]').forEach(b => b.onclick = () => {
        guardarAtualSeTiverNotas();
        const ex = X.EXEMPLOS.find(x => x.id === b.dataset.ex);
        carregar(ex.criar(), { aviso: ex.titulo + ' — aperte ▶ para ouvir' });
        fecharModal();
      });
      c.querySelectorAll('[data-abre]').forEach(b => b.onclick = () => {
        guardarAtualSeTiverNotas();
        const x = IO.lista().find(y => y.id === b.dataset.abre);
        if (x) { carregar(x.score); E.score.idArquivo = x.id; }
        fecharModal();
      });
      c.querySelectorAll('[data-apaga]').forEach(b => b.onclick = async () => { if (await confirmar('Apagar esta composição?', 'Apagar')) { IO.apagar(b.dataset.apaga); modalAbrir('minhas'); } });
      c.querySelector('#arqJson').onchange = e => {
        const f = e.target.files[0]; if (!f) return;
        f.text().then(t => { guardarAtualSeTiverNotas(); carregar(JSON.parse(t), { aviso: 'Arquivo aberto' }); fecharModal(); }).catch(err => aviso('Não consegui ler o arquivo: ' + err.message));
      };
      c.querySelector('#btCodigo').onclick = async () => {
        try {
          const sc = await IO.deCodigo(c.querySelector('#txtCodigo').value);
          if (!sc) throw new Error('código não reconhecido');
          guardarAtualSeTiverNotas(); carregar(sc, { aviso: '🎵 Música aberta' }); fecharModal();
        } catch (err) { aviso('Não consegui abrir: ' + err.message); }
      };
      c.querySelector('#btGabc').onclick = () => {
        try {
          const sc = IO.importarGabc(c.querySelector('#txtGabc').value);
          if (!sc.pautas[0].eventos.length) throw new Error('nenhuma nota encontrada');
          guardarAtualSeTiverNotas(); carregar(sc, { aviso: 'Canto importado' }); fecharModal();
        } catch (err) { aviso('GABC inválido: ' + err.message); }
      };
    });
  }
  function salvar() {
    E.score.titulo = $('#titulo').value || 'Sem título';
    const ok = IO.salvar(E.score);
    IO.autoSalvar(E.score);
    aviso(ok ? '💾 Salvo neste navegador (Abrir → Minhas composições)' : 'Este navegador não permite guardar aqui. Use Exportar → Arquivo da Pauta Viva ou Compartilhar.');
  }
  async function compartilhar() {
    try {
      const codigo = await IO.paraCodigo(E.score);
      const url = location.href.split('#')[0] + '#m=' + codigo;
      abrirModal(`<h2>Compartilhar</h2>
        <p>O <b>link</b> contém a sua música inteira: quem abrir vê a partitura e pode ouvir e modificar.</p>
        <div class="campo"><textarea id="txtLink" readonly style="font-family:monospace;font-size:12px;min-height:70px">${esc(url)}</textarea></div>
        <div class="linha-bts"><button class="bt primario" id="btCopiar">Copiar link</button><button class="bt" id="btCopiarCod">Copiar só o código</button></div>
        <p class="pequeno">Se o link não abrir a música (por exemplo, quando a Pauta Viva está dentro de outra página), envie o <b>código</b>: quem receber cola em <i>Abrir → Colar código</i>.${url.length > 8000 ? ' O link ficou longo: alguns aplicativos de mensagem podem cortá-lo.' : ''}</p>`, c => {
        const copiar = async (txt, el) => {
          try { await navigator.clipboard.writeText(txt); aviso('Copiado!'); } catch (e) { el.value = txt; el.select(); try { document.execCommand('copy'); aviso('Copiado!'); } catch (e2) { aviso('Selecione o texto e copie com Ctrl+C.'); } }
        };
        c.querySelector('#btCopiar').onclick = () => copiar(url, c.querySelector('#txtLink'));
        c.querySelector('#btCopiarCod').onclick = () => copiar(codigo, c.querySelector('#txtLink'));
      });
    } catch (err) { aviso('Não foi possível gerar o link: ' + err.message); }
  }
  function svgLimpo() {
    const s = E.score;
    const opt = { sp: 9, largura: 760, edicao: false, densidade: 1, nomes: false, cores: false, sistemaNomes: E.sistema, selecao: new Set() };
    const r = canto() ? PV.C.desenhar(s, opt) : R.desenhar(s, opt);
    const topo = 70;
    const titulo = `<text x="${r.largura / 2}" y="34" text-anchor="middle" font-family="Georgia, serif" font-size="24">${esc(s.titulo || '')}</text>` +
      (s.autor ? `<text x="${r.largura / 2}" y="56" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="13" fill="#555">${esc(s.autor)}</text>` : '');
    const estilo = '<style>line{stroke:#1b1b1b}path,rect{fill:#1b1b1b}.linha-fa,.linha-do{stroke:#1b1b1b}.guia-modo{display:none}.letra,.capitular{font-family:Georgia,serif;fill:#1b1b1b}.nome-pauta,.num-comp{font-family:Georgia,serif;fill:#333}.implicita{fill:#1b1b1b}.cifra text{font-family:Georgia,serif;fill:#1b1b1b}.cifra.vazia,.barra.aberta{display:none}</style>';
    return `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" width="${r.largura + 40}" height="${Math.ceil(r.altura) + topo + 20}" viewBox="-20 0 ${r.largura + 40} ${Math.ceil(r.altura) + topo + 20}">${estilo}<rect x="-20" y="0" width="100%" height="100%" style="fill:#fff"/>${titulo}<g transform="translate(0 ${topo})">${r.svg}</g></svg>`;
  }
  function modalExportar() {
    abrirModal(`<h2>Exportar</h2>
      <div class="lista-arquivos">
        <div class="item"><div class="info"><b>🎼 Partitura (SVG)</b><small>A partitura limpa, como imagem vetorial: abre em qualquer navegador e pode ser impressa.</small></div><button class="bt" data-ex="svg">Baixar</button></div>
        <div class="item"><div class="info"><b>📄 Arquivo da Pauta Viva (.json)</b><small>Para guardar ou continuar em outro computador (Abrir → Arquivo).</small></div><button class="bt" data-ex="json">Baixar</button></div>
        <div class="item"><div class="info"><b>🔊 Áudio (WAV)</b><small>O som da sua música, para ouvir em qualquer lugar.</small></div><button class="bt" data-ex="wav">Baixar</button></div>
        <div class="item"><div class="info"><b>🎹 MIDI</b><small>Abre no MuseScore, GarageBand e outros programas de música.</small></div><button class="bt" data-ex="midi">Baixar</button></div>
        <div class="item"><div class="info"><b>🖨 Imprimir ou PDF</b><small>Partitura limpa, sem os botões. Para PDF, escolha “Salvar como PDF”.</small></div><button class="bt" data-ex="pdf">Imprimir</button></div>
      </div>`, c => {
      const acoes = {
        svg: () => IO.exportarSvg(E.score, svgLimpo()),
        json: () => IO.exportarJson(E.score),
        wav: () => IO.exportarWav(E.score),
        midi: () => IO.exportarMidi(E.score),
        pdf: () => { fecharModal(); imprimir(); return null; },
      };
      c.querySelectorAll('[data-ex]').forEach(b => b.onclick = async () => {
        const rot = b.textContent;
        b.disabled = true; if (b.dataset.ex === 'wav') b.textContent = 'Gerando…';
        try { const r = await acoes[b.dataset.ex](); if (r === 'salvo') aviso('Arquivo pronto.'); }
        catch (err) { aviso('Não deu para baixar: ' + err.message); }
        b.disabled = false; b.textContent = rot;
      });
    });
  }
  function imprimir() {
    const antes = { nomes: E.nomes, cores: E.cores };
    E.nomes = false; E.cores = false;
    const s = E.score;
    const opt = { sp: 9, largura: 720, edicao: false, densidade: 1, nomes: false, cores: false, sistemaNomes: E.sistema, selecao: new Set() };
    const r = canto() ? PV.C.desenhar(s, opt) : R.desenhar(s, opt);
    svg.setAttribute('width', r.largura); svg.setAttribute('height', r.altura); svg.innerHTML = r.svg;
    setTimeout(() => { window.print(); Object.assign(E, antes); desenhar(); }, 50);
  }
  function modalAjuda() {
    abrirModal(`<h2>Como usar a Pauta Viva</h2>
      <div class="ajuda-grade">
        <div><h3>Escrever</h3>
          <p><b>Clique na pauta</b> para pôr uma nota. A altura depende de onde você clica; a duração, da figura escolhida na barra de cima.</p>
          <p><b>Clique numa nota</b> para selecioná-la e <b>arraste</b> para mudar a altura. A aba <i>Nota</i> mostra nome, frequência e o intervalo em relação à nota anterior.</p>
          <p><b>Acordes</b>: segure <kbd>Shift</kbd> e clique numa nota existente (ou ative “＋ Acorde”).</p>
          <p>O <b>teclado</b> embaixo também escreve: cada tecla vai para a pauta ativa.</p></div>
        <div><h3>Atalhos</h3>
          <p><kbd>C D E F G A B</kbd> escrevem Dó Ré Mi Fá Sol Lá Si</p>
          <p><kbd>2</kbd> semicolcheia · <kbd>3</kbd> colcheia · <kbd>4</kbd> semínima · <kbd>5</kbd> mínima · <kbd>6</kbd> semibreve · <kbd>.</kbd> ponto · <kbd>0</kbd> pausa</p>
          <p><kbd>↑</kbd> <kbd>↓</kbd> mudam um grau · <kbd>Shift</kbd>+<kbd>↑</kbd>/<kbd>↓</kbd> meio tom · <kbd>Alt</kbd>+<kbd>↑</kbd>/<kbd>↓</kbd> uma oitava</p>
          <p><kbd>←</kbd> <kbd>→</kbd> selecionam a nota vizinha · <kbd>Delete</kbd> apaga · <kbd>Esc</kbd> solta a seleção</p>
          <p><kbd>Espaço</kbd> toca/para · <kbd>Ctrl</kbd>+<kbd>Z</kbd> desfaz · <kbd>Ctrl</kbd>+<kbd>Y</kbd> refaz · <kbd>Ctrl</kbd>+<kbd>S</kbd> salva</p></div>
        <div><h3>Aprender</h3>
          <p>As ajudas <b>Nomes</b> e <b>Cores</b> mostram o nome de cada nota. Quando você já reconhecer as notas, desligue-as e leia a partitura “de verdade”.</p>
          <p>A aba <b>Aprender</b> tem aulas com desafios e um glossário.</p></div>
        <div><h3>Sobre o som</h3>
          <p>Todos os instrumentos são sintetizados no navegador (sem gravações). As vozes cantam as vogais da letra, com formantes medidos por Peterson & Barney (1952).</p>
          <p>Notação musical com a fonte Bravura (Steinberg, SIL Open Font License).</p></div>
      </div>`);
  }

  /* ================= confirmação (no lugar de confirm(), que páginas incorporadas não exibem) ================= */
  function confirmar(msg, sim = 'Sim') {
    return new Promise(res => {
      const c = $('#confirma');
      c.querySelector('.msg').textContent = msg;
      const bS = c.querySelector('.sim'), bN = c.querySelector('.nao');
      bS.textContent = sim;
      c.hidden = false; bS.focus();
      const fim = v => { c.hidden = true; bS.onclick = bN.onclick = null; res(v); };
      bS.onclick = () => fim(true); bN.onclick = () => fim(false);
    });
  }

  /* ================= avisos ================= */
  function aviso(txt) {
    const a = $('#aviso');
    a.textContent = txt; a.hidden = false;
    clearTimeout(aviso.t);
    aviso.t = setTimeout(() => { a.hidden = true; }, 3200);
  }

  /* ================= ligações da interface ================= */
  $('#btTocar').addEventListener('click', () => alternarReproducao());
  $('#andamento').addEventListener('input', e => { E.score.tempo = +e.target.value; $('#valAndamento').textContent = E.score.tempo; });
  $('#andamento').addEventListener('change', () => { IO.autoSalvar(E.score); if (E.aba === 'peca') painelPeca(); });
  $('#btMetronomo').addEventListener('click', () => { E.metronomo = !E.metronomo; salvarPrefs(); atualizarFerramentas(); });
  $$('#grupoAlteracoes [data-alt]').forEach(b => b.addEventListener('click', () => aplicarAlteracao(+b.dataset.alt)));
  $('#btAcorde').addEventListener('click', () => { E.acorde = !E.acorde; atualizarFerramentas(); atualizarEstado(); if (E.acorde) aviso('Modo acorde: clique numa nota existente para empilhar outra no mesmo instante'); });
  $('#btMora').addEventListener('click', () => { const f = acharSel(); if (f && canto() && f.ev.p.length) alterar(() => { f.ev.d = f.ev.d > 1 ? 1 : 2; }); else { E.mora = !E.mora; atualizarFerramentas(); atualizarEstado(); } });
  $('#btNeuma').addEventListener('click', () => { const f = acharSel(); if (f && canto() && f.ev.p.length) alterar(() => { f.ev.m = !f.ev.m; if (!f.ev.m) delete f.ev.m; }); else { E.neuma = !E.neuma; atualizarFerramentas(); atualizarEstado(); } });
  $$('#grupoCanto [data-div]').forEach(b => b.addEventListener('click', () => inserirDivisio(b.dataset.div)));
  $('#btDesfazer').addEventListener('click', desfazer);
  $('#btRefazer').addEventListener('click', refazer);
  $('#btApagar').addEventListener('click', apagarSel);
  $('#btNomes').addEventListener('click', () => { E.nomes = !E.nomes; salvarPrefs(); desenhar(); });
  $('#btCores').addEventListener('click', () => { E.cores = !E.cores; salvarPrefs(); K.configurar({ cores: E.cores }); desenhar(); });
  $('#selSistema').addEventListener('change', e => { E.sistema = e.target.value; salvarPrefs(); K.configurar({ sistema: E.sistema }); desenhar(); });
  $('#btZoomMais').addEventListener('click', () => { E.zoom = Math.min(1.9, +(E.zoom + 0.15).toFixed(2)); salvarPrefs(); desenhar(); });
  $('#btZoomMenos').addEventListener('click', () => { E.zoom = Math.max(0.6, +(E.zoom - 0.15).toFixed(2)); salvarPrefs(); desenhar(); });
  $('#titulo').addEventListener('input', e => { E.score.titulo = e.target.value; $('#tituloFolha').textContent = e.target.value; IO.autoSalvar(E.score); });
  $('#btNovo').addEventListener('click', () => modalNovo(false));
  $('#btAbrir').addEventListener('click', () => modalAbrir());
  $('#btSalvar').addEventListener('click', salvar);
  $('#btCompartilhar').addEventListener('click', compartilhar);
  $('#btExportar').addEventListener('click', modalExportar);
  $('#btAjuda').addEventListener('click', modalAjuda);
  $('#btTecladoEscreve').addEventListener('click', () => { E.tecladoEscreve = !E.tecladoEscreve; salvarPrefs(); atualizarFerramentas(); });
  $('#btOcultarTeclado').addEventListener('click', e => { const t = $('#teclado'); t.classList.toggle('oculto'); e.target.textContent = t.classList.contains('oculto') ? '▴' : '▾'; setTimeout(desenhar, 50); });
  let timerResize = null;
  window.addEventListener('resize', () => { clearTimeout(timerResize); timerResize = setTimeout(desenhar, 150); });

  // teclado da tela
  K.montar($('#teclado'), (midi, preta) => {
    A.iniciar();
    const pt = pautaAtiva();
    const inst = A.INSTRUMENTOS[pt.inst] || {};
    let p = T.deMidi(midi, E.score.key.fifths < 0);
    if (!canto() && preta === false) p.a = 0;
    if (!E.tecladoEscreve || P.tocando()) {
      A.previa(pt.inst, T.frequencia(inst.oitava ? { ...p, o: p.o + inst.oitava } : p, E.score.afinacao));
      return;
    }
    if (canto()) {
      if (preta && !(p.s === 6 && p.a === -1) && !(p.s === 5 && p.a === 1)) { A.previa(pt.inst, T.frequencia(p, E.score.afinacao)); return aviso('No canto gregoriano não há teclas pretas — só o Si bemol.'); }
      if (p.s === 5 && p.a === 1) p = { s: 6, o: p.o, a: -1 };
    }
    E.sel = null;
    inserirNoCursor(p);
    if (preta && !L.jaVista('tecladoPreto')) dica('tecladoPreto');
  });
  K.configurar({ cores: E.cores, sistema: E.sistema });

  /* ================= início ================= */
  async function iniciar() {
    let score = null, deLink = false;
    try { score = await IO.deLink(location.hash); deLink = !!score; } catch (e) { aviso('Não consegui ler a música do link.'); }
    if (!score) score = IO.recuperar();
    const primeiraVez = !score;
    E.score = M.validar(score || M.criar('melodia'));
    $('#titulo').value = E.score.titulo;
    montarFiguras();
    mostrarAba('nota');
    desenhar();
    K.rolarPara(60);
    if (deLink) { aviso('🎵 Música aberta a partir do link'); history.replaceState(null, '', location.pathname + location.search); }
    if (primeiraVez) modalNovo(true);
  }
  iniciar();
  window.PVApp = { E, desenhar, carregar, tocar, alterar }; // para depuração e testes
})();

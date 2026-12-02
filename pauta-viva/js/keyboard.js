/* Teclado de piano na tela: toca, escreve na pauta e acende as notas que estão soando. */
window.PV = window.PV || {};

PV.K = (() => {
  const T = PV.T;
  const DE = 36, ATE = 96; // Dó2 a Dó7
  let el, teclas = new Map(), aoTocar = null, opcoes = { cores: true, sistema: 'solfejo' };

  function montar(container, cb) {
    el = container; aoTocar = cb;
    desenhar();
  }
  function desenhar() {
    el.innerHTML = '';
    teclas = new Map();
    const box = document.createElement('div'); box.className = 'teclas';
    const larguraBranca = window.matchMedia('(max-width: 600px)').matches ? 32 : 38;
    const larguraPreta = larguraBranca * 0.63;
    let x = 0;
    for (let m = DE; m <= ATE; m++) {
      const pc = m % 12;
      const preta = [1, 3, 6, 8, 10].includes(pc);
      const t = document.createElement('div');
      t.className = 'tecla ' + (preta ? 'preta' : 'branca');
      t.dataset.midi = m;
      const p = T.deMidi(m, false);
      if (preta) {
        t.style.left = (x - larguraPreta / 2) + 'px';
        t.title = `${T.nome(p, opcoes.sistema)} / ${T.nome(T.deMidi(m, true), opcoes.sistema)}`;
      } else {
        t.style.left = x + 'px';
        t.innerHTML = `${opcoes.cores ? `<span class="faixa-cor" style="background:${T.CORES[p.s]}"></span>` : ''}<span>${T.nome(p, opcoes.sistema)}</span>`;
        if (pc === 0) t.innerHTML += `<span class="dc">${p.o === 4 ? 'central' : 'Dó' + p.o}</span>`;
        t.title = T.nomeExtenso(p);
        x += larguraBranca;
      }
      t.addEventListener('pointerdown', e => { e.preventDefault(); if (aoTocar) aoTocar(m, preta); acender([m], 'acesa', 220); });
      box.appendChild(t);
      teclas.set(m, t);
    }
    box.style.width = x + 'px';
    el.appendChild(box);
  }
  function configurar(op) {
    const mudou = op.cores !== opcoes.cores || op.sistema !== opcoes.sistema;
    opcoes = { ...opcoes, ...op };
    if (mudou && el) desenhar();
  }
  let timers = new Map();
  function acender(midis, cls = 'acesa', ms = 0) {
    midis.forEach(m => {
      const t = teclas.get(m); if (!t) return;
      t.classList.add(cls);
      if (ms) { clearTimeout(timers.get(m)); timers.set(m, setTimeout(() => t.classList.remove(cls), ms)); }
    });
  }
  function definirAcesas(midis) {
    const set = new Set(midis);
    teclas.forEach((t, m) => t.classList.toggle('acesa', set.has(m)));
  }
  function definirFoco(midis) {
    const set = new Set(midis);
    teclas.forEach((t, m) => t.classList.toggle('foco', set.has(m)));
  }
  function rolarPara(midi) {
    const t = teclas.get(midi); if (!t || !el) return;
    const alvo = t.offsetLeft - el.clientWidth / 2;
    el.scrollTo({ left: Math.max(0, alvo), behavior: 'smooth' });
  }
  return { montar, configurar, acender, definirAcesas, definirFoco, rolarPara };
})();

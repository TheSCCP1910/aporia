/* Reprodução: transforma a partitura numa linha do tempo de notas e agenda o som,
   acendendo cada nota na partitura (e no teclado) enquanto ela soa. */
window.PV = window.PV || {};

PV.P = (() => {
  const T = PV.T, M = PV.M, A = PV.A;

  const LEGATO = new Set(['cordas', 'violino', 'violoncelo', 'orgao', 'flauta', 'soprano', 'tenor', 'coro_s', 'coro_a', 'coro_t', 'coro_b', 'schola_m', 'schola_f']);

  // Linha do tempo: [{ t, dur, freqs, alturas, inst, vogal, id, si }]
  function linhaDoTempo(score, opcoes = {}) {
    const notas = [];
    const marcas = []; // inícios de tempo (metrônomo)
    let duracao = 0;
    if (M.ehCanto(score)) {
      const pt = score.pautas[0];
      const pulso = 60 / score.tempo;
      const letra = M.distribuirLetra(pt);
      const inst = A.INSTRUMENTOS[pt.inst] || {};
      let t = 0, vogalAtual = 'a';
      pt.eventos.forEach((ev, i) => {
        if (ev.div) {
          t += pulso * { minima: 0.25, minor: 0.6, maior: 1.2, finalis: 2.2 }[ev.div];
          return;
        }
        if (!ev.p.length) return;
        let d = ev.d * pulso;
        const prox = pt.eventos[i + 1];
        if (prox && prox.div && ev.d === 1) d *= { minima: 1, minor: 1.5, maior: 2, finalis: 2 }[prox.div];
        if (!prox && ev.d === 1) d *= 2;
        const inf = letra.mapa.get(i);
        if (inf && !inf.continua) vogalAtual = M.vogal(inf.txt);
        const p = ev.p[0];
        const alt = inst.oitava ? { ...p, o: p.o + inst.oitava } : p;
        notas.push({ t, dur: d * 0.98, freqs: [T.frequencia(alt, score.afinacao)], alturas: ev.p, inst: pt.inst, vogal: vogalAtual, id: ev.id, si: 0 });
        t += d;
      });
      duracao = t;
    } else {
      const sTick = 60 / score.tempo / 4;
      score.pautas.forEach((pt, si) => {
        if (opcoes.soPauta !== undefined && opcoes.soPauta !== si) return;
        const letra = pt.letra ? M.distribuirLetra(pt) : null;
        const inst = A.INSTRUMENTOS[pt.inst] || {};
        let t = 0, vogalAtual = 'a';
        pt.eventos.forEach((ev, i) => {
          const d = ev.d * sTick;
          if (ev.p.length) {
            if (letra) {
              const inf = letra.mapa.get(i);
              if (inf && !inf.continua) vogalAtual = M.vogal(inf.txt);
            }
            const leg = LEGATO.has(pt.inst) ? 0.97 : 0.9;
            const alturas = ev.p.map(p => inst.oitava ? { ...p, o: p.o + inst.oitava } : p);
            notas.push({ t, dur: Math.max(0.05, d * leg), freqs: alturas.map(p => T.frequencia(p, score.afinacao)), alturas: ev.p, inst: pt.inst, vogal: vogalAtual, id: ev.id, si, vel: 0.8 });
          }
          t += d;
        });
        duracao = Math.max(duracao, t);
      });
      if (score.time) {
        const pulso = T.ticksPulso(score.time) * sTick;
        const MT = T.ticksCompasso(score.time) * sTick;
        for (let t = 0; t < duracao - 1e-6; t += pulso) marcas.push({ t, forte: Math.abs((t / MT) - Math.round(t / MT)) < 1e-6 });
      }
    }
    notas.sort((a, b) => a.t - b.t);
    return { notas, duracao, marcas };
  }

  /* ---------------- tocador ---------------- */
  let estado = null; // { inicio, notas, idx, timer, raf, aoTerminar, aoNota }

  function tocar(score, { aPartirDe = null, metronomo = false, aoNota, aoTerminar } = {}) {
    parar();
    const c = A.iniciar();
    A.definirEspaco(score.espaco);
    const lt = linhaDoTempo(score);
    let deslocamento = 0;
    if (aPartirDe) {
      const n = lt.notas.find(x => x.id === aPartirDe);
      if (n) deslocamento = n.t;
    }
    const notas = lt.notas.filter(n => n.t >= deslocamento - 1e-6).map(n => ({ ...n, t: n.t - deslocamento }));
    const marcas = metronomo ? lt.marcas.filter(m => m.t >= deslocamento - 1e-6).map(m => ({ ...m, t: m.t - deslocamento })) : [];
    const inicio = c.currentTime + 0.12;
    estado = { inicio, notas, marcas, idx: 0, idxM: 0, duracao: lt.duracao - deslocamento, aoNota, aoTerminar, acesas: new Set() };
    const agendar = () => {
      if (!estado) return;
      const limite = c.currentTime + 0.35;
      while (estado.idx < estado.notas.length && inicio + estado.notas[estado.idx].t < limite) {
        const n = estado.notas[estado.idx++];
        n.freqs.forEach(f => A.tocar({ inst: n.inst, freq: f, t: inicio + n.t, dur: n.dur, vogal: n.vogal, vel: n.vel }));
      }
      while (estado.idxM < estado.marcas.length && inicio + estado.marcas[estado.idxM].t < limite) {
        const m = estado.marcas[estado.idxM++];
        A.clique(inicio + m.t, m.forte);
      }
    };
    agendar();
    estado.timer = setInterval(agendar, 40);
    const quadro = () => {
      if (!estado) return;
      const t = c.currentTime - inicio;
      const soando = new Set();
      for (const n of estado.notas) {
        if (n.t > t) break;
        if (t < n.t + Math.max(n.dur, 0.12)) soando.add(n);
      }
      if (aoNota) aoNota(soando, t);
      if (t > estado.duracao + 0.4) { const fim = estado.aoTerminar; parar(); if (fim) fim(); return; }
      estado.raf = requestAnimationFrame(quadro);
    };
    estado.raf = requestAnimationFrame(quadro);
    return lt;
  }

  function parar() {
    if (!estado) return;
    clearInterval(estado.timer);
    cancelAnimationFrame(estado.raf);
    const cb = estado.aoNota;
    estado = null;
    A.pararTudo();
    if (cb) cb(new Set(), 0);
  }
  const tocando = () => !!estado;

  return { linhaDoTempo, tocar, parar, tocando };
})();

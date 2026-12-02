/* Assistente de harmonia: sugere acordes para a melodia e escreve o acompanhamento
   (piano, orquestra) ou as vozes de um coral a quatro partes, com condução de vozes simples. */
window.PV = window.PV || {};

PV.H = (() => {
  const T = PV.T, M = PV.M;

  const PADROES = {
    bloco: { nome: 'Acordes longos', desc: 'Um acorde que dura o compasso inteiro. Calmo, como um órgão ou cordas sustentadas.' },
    tempos: { nome: 'Acorde em cada tempo', desc: 'O acorde repetido a cada tempo, marcando a pulsação.' },
    valsa: { nome: 'Baixo e acordes (“um-pá-pá”)', desc: 'Baixo no tempo forte e acordes nos fracos: a valsa (3/4) e a marcha (2/4, 4/4).' },
    arpejo: { nome: 'Arpejo (baixo de Alberti)', desc: 'As notas do acorde uma de cada vez — grave, aguda, média, aguda —, como nas sonatas clássicas.' },
  };

  const pc = p => ((T.SEMITONS[p.s] + p.a) % 12 + 12) % 12;

  // Notas da melodia em cada compasso: [{ p, tick, d }]
  function notasPorCompasso(score, si) {
    const MT = T.ticksCompasso(score.time);
    const res = [];
    let t = 0;
    score.pautas[si].eventos.forEach(ev => {
      if (ev.p.length) {
        let ini = t, resta = ev.d;
        while (resta > 0) {
          const m = Math.floor(ini / MT), fimComp = (m + 1) * MT;
          const d = Math.min(resta, fimComp - ini);
          (res[m] = res[m] || []).push({ p: ev.p[0], tick: ini - m * MT, d });
          ini += d; resta -= d;
        }
      }
      t += ev.d;
    });
    return { porComp: res, nComp: Math.ceil(t / MT) };
  }

  const PRIOR = [0.35, 0.1, 0, 0.22, 0.28, 0.12, -0.4];

  function sugerir(score, si = 0) {
    const { porComp, nComp } = notasPorCompasso(score, si);
    const pulso = T.ticksPulso(score.time);
    const res = {};
    for (let m = 0; m < nComp; m++) {
      const notas = porComp[m] || [];
      let melhor = 0, melhorV = -1e9;
      for (let g = 0; g < 7; g++) {
        const acorde = T.acorde(score.key, g).map(n => ((T.SEMITONS[n.s] + n.a) % 12 + 12) % 12);
        let v = PRIOR[g];
        notas.forEach(n => {
          const peso = n.d / 4 * (n.tick === 0 ? 2 : n.tick % pulso === 0 ? 1.2 : 0.6);
          v += acorde.includes(pc(n.p)) ? peso : -peso * 0.6;
        });
        if (m === 0 && g === 0) v += 0.8;
        if (m === nComp - 1 && g === 0) v += 1.2;
        if (m === nComp - 2 && g === 4) v += 0.8;
        if (v > melhorV) { melhorV = v; melhor = g; }
      }
      res[m] = { grau: melhor };
    }
    return res;
  }

  // Alturas concretas de um acorde numa faixa (números diatônicos), da mais grave para a mais aguda.
  function alturasNaFaixa(key, grau, setima, dMin, dMax) {
    const notas = T.cifra(key, grau, setima).notas;
    const res = [];
    for (let d = dMin; d <= dMax; d++) {
      const s = ((d % 7) + 7) % 7;
      const n = notas.find(x => x.s === s);
      if (n) res.push({ s, o: Math.floor(d / 7), a: n.a });
    }
    return res;
  }
  function raiz(key, grau, dMin, dMax, anterior) {
    const cands = alturasNaFaixa(key, grau, false, dMin, dMax).filter(p => p.s === T.cifra(key, grau).notas[0].s);
    if (!cands.length) return null;
    if (!anterior) return cands[Math.floor(cands.length / 2)] || cands[0];
    return cands.reduce((a, b) => Math.abs(T.midi(b) - T.midi(anterior)) < Math.abs(T.midi(a) - T.midi(anterior)) ? b : a);
  }
  // Tríade em posição fechada, perto do acorde anterior.
  function voicing(key, h, centro, anterior) {
    const notas = T.cifra(key, h.grau, h.setima).notas;
    const opcoes = [];
    for (let inv = 0; inv < notas.length; inv++) {
      for (let o = 2; o <= 5; o++) {
        const v = [];
        let d0 = null;
        for (let k = 0; k < Math.min(3, notas.length); k++) {
          const n = notas[(inv + k) % notas.length];
          let d = o * 7 + n.s;
          if (d0 !== null) while (d <= d0) d += 7;
          d0 = d;
          v.push({ s: n.s, o: Math.floor(d / 7), a: n.a });
        }
        const media = v.reduce((a, p) => a + T.midi(p), 0) / v.length;
        let custo = Math.abs(media - centro) * 0.6;
        if (anterior) custo += v.reduce((a, p, k) => a + Math.abs(T.midi(p) - T.midi(anterior[Math.min(k, anterior.length - 1)])), 0) * 0.4;
        opcoes.push({ v, custo });
      }
    }
    opcoes.sort((a, b) => a.custo - b.custo);
    return opcoes[0].v;
  }

  // Gera eventos para uma pauta: tipo 'agudo' (acordes) ou 'grave' (baixo) ou 'piano' (mão esquerda completa)
  function gerar(score, harmonia, nComp, padrao, papel) {
    const MT = T.ticksCompasso(score.time);
    const pulso = T.ticksPulso(score.time);
    const eventos = [];
    let antAc = null, antB = null;
    const centroAc = papel === 'agudo' ? 64 : 55;
    for (let m = 0; m < nComp; m++) {
      const h = harmonia[m] || harmonia[m - 1] || { grau: 0 };
      const ac = voicing(score.key, h, centroAc, antAc); antAc = ac;
      const b = raiz(score.key, h.grau, papel === 'piano' ? 18 : 15, papel === 'piano' ? 24 : 22, antB); antB = b;
      const push = (p, d) => T.decompor(d).forEach(x => eventos.push(p ? M.nota(M.clonar(p), x) : M.pausa(x)));
      if (papel === 'grave') {
        if (padrao === 'tempos' || padrao === 'valsa') for (let t = 0; t < MT; t += pulso) push([b], pulso);
        else push([b], MT);
        continue;
      }
      const tons = papel === 'piano' ? voicing(score.key, h, 52, antAc) : ac;
      if (padrao === 'bloco') push(papel === 'piano' ? [b, ...tons.filter(p => T.midi(p) > T.midi(b))] : tons, MT);
      else if (padrao === 'tempos') for (let t = 0; t < MT; t += pulso) push(tons, pulso);
      else if (padrao === 'valsa') {
        for (let t = 0; t < MT; t += pulso) {
          if (t === 0) push(papel === 'piano' ? [b] : [tons[0]], pulso);
          else push(papel === 'piano' ? tons : tons.slice(1), pulso);
        }
      } else if (padrao === 'arpejo') {
        const base = papel === 'piano' ? b : tons[0];
        const [x, y, z] = papel === 'piano' ? [base, tons[1] || tons[0], tons[2] || tons[1]] : tons;
        const seq = papel === 'piano' ? [x, z, y, z] : [x, z, y, z];
        const passo = T.composto(score.time) ? 2 : 2;
        let k = 0;
        for (let t = 0; t < MT; t += passo) push([seq[k++ % seq.length]], passo);
      }
    }
    return eventos;
  }

  /* -------- coral a quatro vozes -------- */
  const FAIXAS = { S: [60, 79], A: [55, 74], T: [48, 67], B: [40, 62] };
  function vozesCoral(score, harmonia, nComp) {
    const MT = T.ticksCompasso(score.time);
    const { porComp } = notasPorCompasso(score, 0);
    const res = { A: [], T: [], B: [] };
    let ant = null;
    const tonica = T.tonica(score.key);
    const sensivel = (tonica.s + 6) % 7;
    for (let m = 0; m < nComp; m++) {
      const h = harmonia[m] || { grau: 0 };
      const notas = T.cifra(score.key, h.grau).notas;
      const pcs = notas.map(n => ((T.SEMITONS[n.s] + n.a) % 12 + 12) % 12);
      const sNota = (porComp[m] || [])[0];
      const S = sNota ? sNota.p : null;
      const sM = S ? T.midi(S) : 72;
      const cands = d => alturasNaFaixa(score.key, h.grau, false, 14, 45).filter(p => { const x = T.midi(p); return x >= FAIXAS[d][0] && x <= FAIXAS[d][1]; });
      const raizS = notas[0].s;
      const bs = cands('B').filter(p => p.s === raizS);
      let melhor = null;
      bs.forEach(B => cands('T').forEach(Tn => cands('A').forEach(A => {
        const b = T.midi(B), t = T.midi(Tn), a = T.midi(A);
        if (!(b < t && t <= a && a <= sM)) return;
        if (a - t > 12 || sM - a > 12) return;
        let custo = 0;
        const presentes = new Set([B, Tn, A, S].filter(Boolean).map(p => ((T.SEMITONS[p.s] + p.a) % 12 + 12) % 12));
        if (!presentes.has(pcs[1])) custo += 60; // falta a terça
        if (!presentes.has(pcs[2])) custo += 8;
        const sens = [B, Tn, A, S].filter(p => p && p.s === sensivel && (h.grau === 4 || h.grau === 6)).length;
        if (sens > 1) custo += 40; // sensível dobrada
        if (ant) {
          custo += Math.abs(t - ant.t) + Math.abs(a - ant.a) + Math.abs(b - ant.b) * 0.5;
          const pares = [[b, t, ant.b, ant.t], [b, a, ant.b, ant.a], [b, sM, ant.b, ant.s], [t, a, ant.t, ant.a], [t, sM, ant.t, ant.s], [a, sM, ant.a, ant.s]];
          pares.forEach(([x, y, x0, y0]) => {
            const i1 = ((y0 - x0) % 12 + 12) % 12, i2 = ((y - x) % 12 + 12) % 12;
            const moveram = x !== x0 && y !== y0 && Math.sign(x - x0) === Math.sign(y - y0);
            if (moveram && i1 === i2 && (i2 === 7 || i2 === 0)) custo += 200; // quintas/oitavas paralelas
          });
          // ultrapassagem de vozes
          if (t > ant.a || a < ant.t) custo += 15;
        }
        if (!melhor || custo < melhor.custo) melhor = { custo, B, Tn, A, b, t, a };
      })));
      if (!melhor) { // sem solução: repete as notas anteriores ou usa a fundamental
        const B = bs[0] || T.deMidi(48);
        res.B.push(M.nota(B, MT)); res.T.push(M.pausa(MT)); res.A.push(M.pausa(MT));
        continue;
      }
      ant = { b: melhor.b, t: melhor.t, a: melhor.a, s: sM };
      T.decompor(MT).forEach((d, k) => {
        res.B.push(M.nota(M.clonar(melhor.B), d)); res.T.push(M.nota(M.clonar(melhor.Tn), d)); res.A.push(M.nota(M.clonar(melhor.A), d));
      });
    }
    return res;
  }

  function nCompassosMelodia(score) {
    return notasPorCompasso(score, 0).nComp;
  }

  return { PADROES, sugerir, gerar, vozesCoral, nCompassosMelodia };
})();

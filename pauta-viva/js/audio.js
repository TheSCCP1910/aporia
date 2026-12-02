/* Motor de áudio: síntese de instrumentos com a Web Audio API (sem amostras gravadas),
   reverberação por convolução com resposta ao impulso gerada e exportação para WAV. */
window.PV = window.PV || {};

PV.A = (() => {
  const INSTRUMENTOS = {
    piano: { nome: 'Piano', familia: 'teclado', gm: 0 },
    cravo: { nome: 'Cravo', familia: 'teclado', gm: 6 },
    orgao: { nome: 'Órgão de tubos', familia: 'teclado', gm: 19 },
    harpa: { nome: 'Harpa', familia: 'cordas dedilhadas', gm: 46 },
    cordas: { nome: 'Orquestra de cordas', familia: 'cordas', gm: 48 },
    violino: { nome: 'Violino', familia: 'cordas', gm: 40 },
    violoncelo: { nome: 'Violoncelo', familia: 'cordas', gm: 42 },
    flauta: { nome: 'Flauta', familia: 'sopros', gm: 73 },
    soprano: { nome: 'Voz de soprano (lírica)', familia: 'voz', gm: 52, voz: { sexo: 'f', vib: [5.8, 55], ens: 1, lirica: true } },
    tenor: { nome: 'Voz de tenor (lírica)', familia: 'voz', gm: 52, voz: { sexo: 'm', vib: [5.6, 50], ens: 1, lirica: true } },
    coro_s: { nome: 'Coro — sopranos', familia: 'voz', gm: 52, voz: { sexo: 'f', vib: [5.4, 22], ens: 3 } },
    coro_a: { nome: 'Coro — contraltos', familia: 'voz', gm: 52, voz: { sexo: 'f', vib: [5.2, 20], ens: 3 } },
    coro_t: { nome: 'Coro — tenores', familia: 'voz', gm: 52, voz: { sexo: 'm', vib: [5.2, 20], ens: 3 } },
    coro_b: { nome: 'Coro — baixos', familia: 'voz', gm: 52, voz: { sexo: 'm', vib: [5.0, 18], ens: 3 } },
    schola_m: { nome: 'Schola gregoriana (vozes masculinas)', familia: 'voz', gm: 52, oitava: -1, voz: { sexo: 'm', vib: [5.0, 6], ens: 4, reta: true } },
    schola_f: { nome: 'Schola gregoriana (vozes femininas)', familia: 'voz', gm: 52, voz: { sexo: 'f', vib: [5.0, 6], ens: 4, reta: true } },
  };

  const ESPACOS = {
    seco: { nome: 'Sem reverberação', dur: 0.1, mix: 0 },
    sala: { nome: 'Sala de música', dur: 1.1, mix: 0.16 },
    concerto: { nome: 'Sala de concertos', dur: 2.3, mix: 0.26 },
    teatro: { nome: 'Teatro de ópera', dur: 1.8, mix: 0.24 },
    igreja: { nome: 'Igreja', dur: 3.6, mix: 0.34 },
    abadia: { nome: 'Abadia românica', dur: 5.5, mix: 0.42 },
  };

  // Formantes das vogais (Hz): médias de Peterson & Barney (1952) para /ɑ ɛ i ɔ u/.
  const FORMANTES = {
    m: { a: [730, 1090, 2440], e: [530, 1840, 2480], i: [270, 2290, 3010], o: [570, 840, 2410], u: [300, 870, 2240] },
    f: { a: [850, 1220, 2810], e: [610, 2330, 2990], i: [310, 2790, 3310], o: [590, 920, 2710], u: [370, 950, 2670] },
  };

  let ctx = null, grafo = null, espacoAtual = 'sala';
  const ativos = new Set();
  let ruidoCache = new WeakMap();
  const ondas = new WeakMap();

  function iniciar() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC({ latencyHint: 'interactive' });
      grafo = montarGrafo(ctx, espacoAtual);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function montarGrafo(c, espaco) {
    const comp = c.createDynamicsCompressor();
    comp.threshold.value = -14; comp.knee.value = 10; comp.ratio.value = 4; comp.attack.value = 0.005; comp.release.value = 0.2;
    const mestre = c.createGain(); mestre.gain.value = 0.8;
    comp.connect(mestre); mestre.connect(c.destination);
    const seco = c.createGain(); seco.connect(comp);
    const envio = c.createGain();
    const conv = c.createConvolver();
    const volta = c.createGain();
    envio.connect(conv); conv.connect(volta); volta.connect(comp);
    const g = { comp, mestre, seco, envio, conv, volta };
    aplicarEspaco(c, g, espaco);
    return g;
  }
  function aplicarEspaco(c, g, espaco) {
    const e = ESPACOS[espaco] || ESPACOS.sala;
    g.conv.buffer = respostaImpulso(c, e.dur);
    g.envio.gain.value = e.mix ? 1 : 0;
    g.volta.gain.value = e.mix * 1.6;
    g.seco.gain.value = 1 - e.mix * 0.35;
  }
  function definirEspaco(espaco) {
    espacoAtual = espaco;
    if (ctx && grafo) aplicarEspaco(ctx, grafo, espaco);
  }

  // Resposta ao impulso sintética: reflexões iniciais + cauda de ruído com decaimento exponencial
  // e perda progressiva de agudos (o ar e as paredes absorvem mais as altas frequências).
  function respostaImpulso(c, dur) {
    const sr = c.sampleRate, n = Math.max(1, Math.floor(sr * dur));
    const buf = c.createBuffer(2, n, sr);
    const pre = Math.floor(sr * Math.min(0.03, dur * 0.02));
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      let lp = 0;
      const taps = [0.011, 0.019, 0.027, 0.041, 0.053, 0.067].map(t => Math.floor((t + ch * 0.003) * sr * Math.min(1, dur / 1.5 + 0.3)));
      taps.forEach((t, k) => { if (t < n) d[t] += (ch ? -1 : 1) * 0.5 / (k + 1); });
      for (let i = pre; i < n; i++) {
        const t = i / sr;
        const env = Math.pow(1 - i / n, 1.3) * Math.exp(-t * 6.9 / dur);
        const k = Math.min(0.98, 0.15 + 0.8 * (t / dur));
        lp = lp * k + (Math.random() * 2 - 1) * (1 - k);
        d[i] += lp * env * 2.2;
      }
    }
    return buf;
  }

  function ruido(c) {
    if (ruidoCache.has(c)) return ruidoCache.get(c);
    const b = c.createBuffer(1, c.sampleRate, c.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    ruidoCache.set(c, b);
    return b;
  }
  function onda(c, nome, harm) {
    let m = ondas.get(c); if (!m) { m = {}; ondas.set(c, m); }
    if (!m[nome]) {
      const real = new Float32Array(harm.length + 1), imag = new Float32Array(harm.length + 1);
      harm.forEach((a, k) => { imag[k + 1] = a; });
      m[nome] = c.createPeriodicWave(real, imag, { disableNormalization: false });
    }
    return m[nome];
  }

  /* ---------------- instrumentos ----------------
     Cada função recebe (contexto, destino, frequência, início, duração, opções)
     e devolve { fim, nos[], parar(t) }. */
  function nota(c, dest, f, t0, dur, op) {
    const inst = INSTRUMENTOS[op.inst] || INSTRUMENTOS.piano;
    if (inst.voz) return voz(c, dest, f, t0, dur, op, inst.voz);
    return (SINT[op.inst] || SINT.piano)(c, dest, f, t0, dur, op);
  }

  const SINT = {
    piano(c, dest, f, t0, dur, op) {
      const vel = op.vel || 0.8;
      const saida = c.createGain();
      const filtro = c.createBiquadFilter(); filtro.type = 'lowpass';
      filtro.frequency.setValueAtTime(Math.min(16000, 1800 + vel * 7000 + f * 2), t0);
      filtro.frequency.setTargetAtTime(Math.min(12000, f * 3 + 900), t0 + 0.01, 0.6);
      filtro.connect(saida); saida.connect(dest);
      const tau1 = Math.max(0.5, Math.min(9, 3.4 * Math.pow(261.6 / f, 0.65)));
      const N = Math.max(3, Math.min(16, Math.floor(9000 / f)));
      const B = 0.00018 * Math.pow(f / 261.6, 0.8);
      const nos = [saida, filtro];
      for (let n = 1; n <= N; n++) {
        const fn = n * f * Math.sqrt(1 + B * n * n);
        if (fn > 15000) break;
        const amp = (Math.abs(Math.sin(Math.PI * n / 7.3)) + 0.08) / Math.pow(n, 1.05) * 0.22 * vel;
        const o = c.createOscillator(); o.frequency.value = fn;
        if (n <= 2) o.detune.value = (n === 1 ? 0.9 : -0.6);
        const g = c.createGain();
        const tau = tau1 / (1 + 0.45 * (n - 1));
        g.gain.setValueAtTime(0, t0);
        g.gain.linearRampToValueAtTime(amp, t0 + 0.004);
        g.gain.setTargetAtTime(amp * 0.32, t0 + 0.005, tau * 0.09);
        g.gain.setTargetAtTime(0, t0 + 0.12, tau);
        o.connect(g); g.connect(filtro);
        o.start(t0); nos.push(o, g);
      }
      // martelo
      const r = c.createBufferSource(); r.buffer = ruido(c);
      const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = Math.min(6000, f * 4 + 400); bp.Q.value = 0.8;
      const gr = c.createGain(); gr.gain.setValueAtTime(0.05 * vel, t0); gr.gain.setTargetAtTime(0, t0 + 0.002, 0.012);
      r.connect(bp); bp.connect(gr); gr.connect(filtro); r.start(t0, Math.random() * 0.5); r.stop(t0 + 0.1);
      const solta = (t) => { saida.gain.cancelScheduledValues(t); saida.gain.setValueAtTime(saida.gain.value || 1, t); saida.gain.setTargetAtTime(0, t, 0.07); };
      const fim = t0 + dur;
      saida.gain.setValueAtTime(1, t0);
      saida.gain.setTargetAtTime(0, fim, 0.09);
      const tFim = fim + 0.6;
      nos.forEach(n => n.stop && n.stop(tFim));
      return { fim: tFim, nos, parar: solta, saida };
    },
    cravo(c, dest, f, t0, dur) {
      const harm = []; for (let n = 1; n <= 28; n++) harm.push((Math.abs(Math.sin(Math.PI * n * 0.13)) + 0.05) / Math.pow(n, 0.75));
      const o = c.createOscillator(); o.setPeriodicWave(onda(c, 'cravo', harm)); o.frequency.value = f;
      const o2 = c.createOscillator(); o2.setPeriodicWave(onda(c, 'cravo', harm)); o2.frequency.value = f * 2; o2.detune.value = 3;
      const g2 = c.createGain(); g2.gain.value = 0.28;
      const lp = c.createBiquadFilter(); lp.type = 'lowpass';
      lp.frequency.setValueAtTime(Math.min(14000, f * 14), t0); lp.frequency.setTargetAtTime(Math.min(9000, f * 4 + 600), t0 + 0.003, 0.25);
      const g = c.createGain();
      const tau = Math.max(0.4, 1.6 * Math.pow(261.6 / f, 0.5));
      g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(0.16, t0 + 0.002); g.gain.setTargetAtTime(0, t0 + 0.003, tau);
      o.connect(lp); o2.connect(g2); g2.connect(lp); lp.connect(g); g.connect(dest);
      const fim = t0 + Math.max(dur, 0.05);
      g.gain.setTargetAtTime(0, fim, 0.03);
      [o, o2].forEach(x => { x.start(t0); x.stop(fim + 0.3); });
      return { fim: fim + 0.3, nos: [o, o2, g], parar: t => g.gain.setTargetAtTime(0, t, 0.03) };
    },
    orgao(c, dest, f, t0, dur) {
      const harm = [1, 0.55, 0.32, 0.38, 0.06, 0.16, 0.02, 0.12, 0, 0.04, 0, 0.05];
      const o = c.createOscillator(); o.setPeriodicWave(onda(c, 'orgao', harm)); o.frequency.value = f;
      const o2 = c.createOscillator(); o2.setPeriodicWave(onda(c, 'orgao', harm)); o2.frequency.value = f; o2.detune.value = 2.5;
      const g = c.createGain();
      g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(0.09, t0 + 0.06);
      const fim = t0 + dur;
      g.gain.setValueAtTime(0.09, fim); g.gain.linearRampToValueAtTime(0, fim + 0.12);
      o.connect(g); o2.connect(g); g.connect(dest);
      // "chiff" do ataque do tubo
      const r = c.createBufferSource(); r.buffer = ruido(c);
      const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = Math.min(8000, f * 3); bp.Q.value = 3;
      const gr = c.createGain(); gr.gain.setValueAtTime(0.02, t0); gr.gain.setTargetAtTime(0, t0 + 0.01, 0.03);
      r.connect(bp); bp.connect(gr); gr.connect(dest); r.start(t0, Math.random() * 0.5); r.stop(t0 + 0.2);
      [o, o2].forEach(x => { x.start(t0); x.stop(fim + 0.15); });
      return { fim: fim + 0.15, nos: [o, o2, g], parar: t => { g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, 0.04); } };
    },
    harpa(c, dest, f, t0, dur) {
      const harm = []; for (let n = 1; n <= 12; n++) harm.push((Math.abs(Math.sin(Math.PI * n * 0.32)) + 0.03) / (n * n * 0.6 + 0.4));
      const o = c.createOscillator(); o.setPeriodicWave(onda(c, 'harpa', harm)); o.frequency.value = f;
      const g = c.createGain();
      const tau = Math.max(0.5, 2.6 * Math.pow(261.6 / f, 0.55));
      g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(0.32, t0 + 0.004); g.gain.setTargetAtTime(0, t0 + 0.005, tau);
      const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(Math.min(12000, f * 8), t0); lp.frequency.setTargetAtTime(f * 2.5 + 300, t0, 0.4);
      o.connect(lp); lp.connect(g); g.connect(dest);
      const fim = t0 + Math.max(dur, tau * 2.5);
      o.start(t0); o.stop(fim);
      return { fim, nos: [o, g], parar: t => g.gain.setTargetAtTime(0, t, 0.1) };
    },
    cordas(c, dest, f, t0, dur, op) { return arco(c, dest, f, t0, dur, op, { vozes: [-8, 0, 7], vib: [5.2, 7], ataque: 0.13, corpo: [[300, 2], [1200, 1.5], [3000, 1]], brilho: 2800 }); },
    violino(c, dest, f, t0, dur, op) { return arco(c, dest, f, t0, dur, op, { vozes: [0], vib: [5.8, 14], ataque: 0.07, corpo: [[280, 4], [450, 3], [2800, 4]], brilho: 5000 }); },
    violoncelo(c, dest, f, t0, dur, op) { return arco(c, dest, f, t0, dur, op, { vozes: [0], vib: [5.2, 12], ataque: 0.09, corpo: [[110, 4], [220, 3], [1200, 2]], brilho: 2500 }); },
    flauta(c, dest, f, t0, dur) {
      const o = c.createOscillator(); o.setPeriodicWave(onda(c, 'flauta', [1, 0.22, 0.07, 0.03])); o.frequency.value = f;
      const vib = c.createOscillator(); vib.frequency.value = 4.8;
      const vg = c.createGain(); vg.gain.setValueAtTime(0, t0); vg.gain.linearRampToValueAtTime(f * 0.004, t0 + 0.4);
      vib.connect(vg); vg.connect(o.frequency);
      const g = c.createGain();
      g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(0.16, t0 + 0.05); g.gain.linearRampToValueAtTime(0.13, t0 + 0.15);
      const fim = t0 + dur;
      g.gain.setValueAtTime(0.13, fim); g.gain.linearRampToValueAtTime(0, fim + 0.08);
      const r = c.createBufferSource(); r.buffer = ruido(c); r.loop = true;
      const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = Math.min(9000, f * 2); bp.Q.value = 1.5;
      const gr = c.createGain(); gr.gain.value = 0.05;
      r.connect(bp); bp.connect(gr); gr.connect(g);
      o.connect(g); g.connect(dest);
      [o, vib].forEach(x => { x.start(t0); x.stop(fim + 0.1); }); r.start(t0); r.stop(fim + 0.1);
      return { fim: fim + 0.1, nos: [o, vib, r, g], parar: t => { g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, 0.03); } };
    },
  };

  function arco(c, dest, f, t0, dur, op, cfg) {
    const saida = c.createGain();
    let x = saida;
    const filtros = cfg.corpo.map(([fr, ganho]) => { const b = c.createBiquadFilter(); b.type = 'peaking'; b.frequency.value = fr; b.Q.value = 1.4; b.gain.value = ganho; return b; });
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = Math.min(14000, cfg.brilho + f * 1.5); lp.Q.value = 0.6;
    const cadeia = [lp, ...filtros];
    cadeia.forEach((n, k) => n.connect(k + 1 < cadeia.length ? cadeia[k + 1] : saida));
    saida.connect(dest);
    const nos = [saida, ...cadeia];
    const amp = 0.11 / Math.sqrt(cfg.vozes.length);
    cfg.vozes.forEach((det, k) => {
      const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = det;
      const lfo = c.createOscillator(); lfo.frequency.value = cfg.vib[0] * (1 + k * 0.07);
      const lg = c.createGain();
      const prof = f * (Math.pow(2, cfg.vib[1] / 1200) - 1);
      lg.gain.setValueAtTime(0, t0); lg.gain.linearRampToValueAtTime(prof, t0 + 0.35);
      lfo.connect(lg); lg.connect(o.frequency);
      o.connect(lp);
      o.start(t0); lfo.start(t0);
      nos.push(o, lfo);
    });
    saida.gain.setValueAtTime(0, t0);
    saida.gain.linearRampToValueAtTime(amp * 1.1, t0 + cfg.ataque);
    saida.gain.linearRampToValueAtTime(amp, t0 + cfg.ataque + 0.1);
    const fim = t0 + dur;
    saida.gain.setValueAtTime(amp, fim);
    saida.gain.setTargetAtTime(0, fim, 0.09);
    nos.forEach(n => n.stop && n.stop(fim + 0.5));
    return { fim: fim + 0.5, nos, parar: t => { saida.gain.cancelScheduledValues(t); saida.gain.setTargetAtTime(0, t, 0.05); } };
  }

  // Voz: fonte glotal (dente-de-serra, ~ −6 dB/oitava após a radiação labial) filtrada por formantes.
  function voz(c, dest, f, t0, dur, op, cfg) {
    const sexo = cfg.sexo;
    const v = FORMANTES[sexo][op.vogal || 'a'] || FORMANTES[sexo].a;
    const saida = c.createGain();
    const soma = c.createGain();
    const nos = [saida, soma];
    const bancos = v.map((fr, k) => {
      let F = fr;
      if (k === 0 && f > F * 0.95) F = f * 1.08; // sintonia do 1º formante em notas agudas (sopranos)
      const b = c.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = F; b.Q.value = F / [80, 100, 130][k];
      const g = c.createGain(); g.gain.value = [1.0, 0.55, 0.32][k] * (k === 0 ? 1 : 1);
      soma.connect(b); b.connect(g); g.connect(saida);
      nos.push(b, g);
      return b;
    });
    if (cfg.lirica) { // formante do cantor (~2,8–3,2 kHz), responsável pela projeção da voz lírica
      const b = c.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = sexo === 'f' ? 3200 : 2900; b.Q.value = 8;
      const g = c.createGain(); g.gain.value = 0.55;
      soma.connect(b); b.connect(g); g.connect(saida); nos.push(b, g);
    }
    // um pouco de sinal direto filtrado, para dar corpo
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = Math.max(400, f * 1.5);
    const gd = c.createGain(); gd.gain.value = 0.18;
    soma.connect(lp); lp.connect(gd); gd.connect(saida); nos.push(lp, gd);

    const n = cfg.ens;
    for (let k = 0; k < n; k++) {
      const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f;
      o.detune.value = n > 1 ? (k - (n - 1) / 2) * (cfg.reta ? 7 : 10) + (Math.random() - 0.5) * 4 : 0;
      const lfo = c.createOscillator(); lfo.frequency.value = cfg.vib[0] * (1 + (Math.random() - 0.5) * 0.12);
      const lg = c.createGain();
      const prof = f * (Math.pow(2, cfg.vib[1] / 1200) - 1);
      const atraso = cfg.lirica ? 0.18 : 0.3;
      lg.gain.setValueAtTime(0, t0); lg.gain.setValueAtTime(0, t0 + Math.min(atraso, dur * 0.3)); lg.gain.linearRampToValueAtTime(prof, t0 + Math.min(atraso + 0.35, dur * 0.7 + 0.05));
      lfo.connect(lg); lg.connect(o.frequency);
      const go = c.createGain(); go.gain.value = 1 / Math.sqrt(n);
      o.connect(go); go.connect(soma);
      const desl = n > 1 ? Math.random() * 0.025 : 0;
      o.start(t0 + desl); lfo.start(t0);
      nos.push(o, lfo, go);
    }
    // sopro (ruído nos formantes)
    const r = c.createBufferSource(); r.buffer = ruido(c); r.loop = true;
    const gr = c.createGain(); gr.gain.value = 0.05;
    r.connect(gr); gr.connect(bancos[1]); r.start(t0, Math.random() * 0.5); nos.push(r);

    const amp = 0.2 * (cfg.lirica ? 1 : 0.85);
    const ataque = cfg.lirica ? 0.07 : 0.11;
    saida.gain.setValueAtTime(0, t0);
    saida.gain.linearRampToValueAtTime(amp, t0 + ataque);
    const fim = t0 + dur;
    saida.gain.setValueAtTime(amp, Math.max(t0 + ataque, fim - 0.02));
    saida.gain.setTargetAtTime(0, fim, cfg.lirica ? 0.06 : 0.08);
    saida.connect(dest);
    nos.forEach(x => x.stop && x.stop(fim + 0.5));
    return { fim: fim + 0.5, nos, parar: t => { saida.gain.cancelScheduledValues(t); saida.gain.setTargetAtTime(0, t, 0.04); } };
  }

  /* ---------------- API ---------------- */
  function tocar(op) { // { inst, freq, t, dur, vel, vogal }
    const c = iniciar();
    const t = op.t === undefined ? c.currentTime + 0.01 : op.t;
    const h = nota(c, entrada(), op.freq, t, op.dur, op);
    ativos.add(h);
    const limpar = () => ativos.delete(h);
    setTimeout(limpar, (h.fim - c.currentTime) * 1000 + 200);
    return h;
  }
  function entrada() {
    // cada nota vai para o barramento seco e para o envio da reverberação
    if (!grafo.ponto) {
      const p = ctx.createGain(); p.connect(grafo.seco); p.connect(grafo.envio); grafo.ponto = p;
    }
    return grafo.ponto;
  }
  function previa(inst, freq, vogal) { return tocar({ inst, freq, dur: inst === 'piano' || inst === 'cravo' || inst === 'harpa' ? 0.9 : 0.55, vogal, vel: 0.75 }); }
  function clique(t, forte) {
    const c = iniciar();
    const o = c.createOscillator(); o.frequency.value = forte ? 1660 : 1100;
    const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(forte ? 0.25 : 0.15, t + 0.001); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
    o.connect(g); g.connect(grafo.seco); o.start(t); o.stop(t + 0.08);
  }
  function pararTudo() {
    if (!ctx) return;
    const t = ctx.currentTime;
    ativos.forEach(h => { try { h.parar(t); } catch (e) { /* já parado */ } });
    ativos.clear();
  }
  const agora = () => (ctx ? ctx.currentTime : 0);

  // Renderiza uma lista de notas num OfflineAudioContext e devolve um Blob WAV (16 bits, estéreo).
  async function renderizarWav(notas, duracao, espaco) {
    const sr = 44100;
    const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    const c = new OAC(2, Math.ceil(sr * (duracao + (ESPACOS[espaco] || ESPACOS.sala).dur + 0.5)), sr);
    const g = montarGrafo(c, espaco);
    const ponto = c.createGain(); ponto.connect(g.seco); ponto.connect(g.envio);
    notas.forEach(n => n.freqs.forEach(f => nota(c, ponto, f, n.t + 0.05, n.dur, { inst: n.inst, vogal: n.vogal, vel: n.vel })));
    const buf = await c.startRendering();
    return wav(buf);
  }
  function wav(buf) {
    const nC = buf.numberOfChannels, n = buf.length, sr = buf.sampleRate;
    const dados = new DataView(new ArrayBuffer(44 + n * nC * 2));
    const str = (o, s) => [...s].forEach((ch, i) => dados.setUint8(o + i, ch.charCodeAt(0)));
    str(0, 'RIFF'); dados.setUint32(4, 36 + n * nC * 2, true); str(8, 'WAVE'); str(12, 'fmt ');
    dados.setUint32(16, 16, true); dados.setUint16(20, 1, true); dados.setUint16(22, nC, true);
    dados.setUint32(24, sr, true); dados.setUint32(28, sr * nC * 2, true); dados.setUint16(32, nC * 2, true); dados.setUint16(34, 16, true);
    str(36, 'data'); dados.setUint32(40, n * nC * 2, true);
    let pico = 0;
    const canais = [...Array(nC)].map((_, k) => buf.getChannelData(k));
    canais.forEach(d => { for (let i = 0; i < n; i++) pico = Math.max(pico, Math.abs(d[i])); });
    const ganho = pico > 0.98 ? 0.98 / pico : 1;
    let o = 44;
    for (let i = 0; i < n; i++) for (let k = 0; k < nC; k++) {
      const v = Math.max(-1, Math.min(1, canais[k][i] * ganho));
      dados.setInt16(o, v < 0 ? v * 0x8000 : v * 0x7fff, true); o += 2;
    }
    return new Blob([dados], { type: 'audio/wav' });
  }

  return { INSTRUMENTOS, ESPACOS, iniciar, tocar, previa, clique, pararTudo, agora, definirEspaco, renderizarWav, get ctx() { return ctx; } };
})();

/* Guardar e trocar música: armazenamento no navegador, arquivo .json, link compartilhável,
   exportação MIDI e importação de canto gregoriano em GABC (formato do GregoBase / Gregorio). */
window.PV = window.PV || {};

PV.IO = (() => {
  const T = PV.T, M = PV.M;
  const CHAVE = 'pv-composicoes';

  /* -------- navegador -------- */
  function lista() { try { return JSON.parse(localStorage.getItem(CHAVE) || '[]'); } catch (e) { return []; } }
  // Devolve false quando o navegador não deixa guardar (modo privado, página incorporada etc.).
  function salvar(score) {
    const l = lista().filter(x => x.id !== score.idArquivo);
    score.idArquivo = score.idArquivo || M.uid();
    l.unshift({ id: score.idArquivo, titulo: score.titulo, estilo: score.estilo, data: new Date().toISOString(), score });
    try { localStorage.setItem(CHAVE, JSON.stringify(l.slice(0, 60))); return true; } catch (e) { return false; }
  }
  function apagar(id) { try { localStorage.setItem(CHAVE, JSON.stringify(lista().filter(x => x.id !== id))); } catch (e) { /* indisponível */ } }
  function autoSalvar(score) { try { localStorage.setItem('pv-atual', JSON.stringify(score)); } catch (e) { /* cheio */ } }
  function recuperar() { try { const s = localStorage.getItem('pv-atual'); return s ? M.validar(JSON.parse(s)) : null; } catch (e) { return null; } }

  /* -------- arquivos -------- */
  // Dentro do Claude a página roda numa moldura que não baixa arquivos sozinha:
  // ali usamos a permissão "downloads" da plataforma; fora dele, um link comum.
  let capDownloads;
  async function baixar(blob, nome) {
    if (window.claude && typeof window.claude.use === 'function') {
      if (capDownloads === undefined) { try { capDownloads = await window.claude.use('downloads'); } catch (e) { capDownloads = null; } }
      if (capDownloads) {
        try { await capDownloads.save({ filename: nome, data: blob }); return 'salvo'; } catch (err) {
          const code = err && err.code;
          if (code === 'declined') return 'recusado';
          if (code === 'rejected_extension' || code === 'extension_not_enabled') throw new Error('este formato não pode ser baixado dentro do Claude; abra a Pauta Viva no seu próprio endereço para baixá-lo');
          throw new Error((err && err.message) || 'download indisponível aqui');
        }
      }
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = nome;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    return 'salvo';
  }
  const nomeArquivo = (score, ext) => (score.titulo || 'composicao').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\w-]+/g, '-').replace(/^-|-$/g, '').toLowerCase() + '.' + ext;
  function exportarJson(score) { return baixar(new Blob([JSON.stringify(score, null, 1)], { type: 'application/json' }), nomeArquivo(score, 'pauta.json')); }
  function exportarSvg(score, svgTexto) { return baixar(new Blob([svgTexto], { type: 'image/svg+xml' }), nomeArquivo(score, 'svg')); }

  /* -------- link compartilhável (deflate + base64url) -------- */
  async function paraLink(score) { return location.href.split('#')[0] + '#m=' + await paraCodigo(score); }
  async function paraCodigo(score) {
    const json = JSON.stringify(compactar(score));
    let bytes = new TextEncoder().encode(json), prefixo = 'j';
    if (window.CompressionStream) {
      const s = new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate-raw'));
      bytes = new Uint8Array(await new Response(s).arrayBuffer()); prefixo = 'z';
    }
    let bin = ''; bytes.forEach(b => { bin += String.fromCharCode(b); });
    const b64 = btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    return prefixo + b64;
  }
  const deCodigo = codigo => deLink('#m=' + String(codigo).trim().replace(/^.*#m=/, ''));
  async function deLink(hash) {
    const m = /#m=([jz])([\w-]+)/.exec(hash || '');
    if (!m) return null;
    const bin = atob(m[2].replace(/-/g, '+').replace(/_/g, '/'));
    let bytes = Uint8Array.from(bin, c => c.charCodeAt(0));
    if (m[1] === 'z') {
      const s = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
      bytes = new Uint8Array(await new Response(s).arrayBuffer());
    }
    return M.validar(descompactar(JSON.parse(new TextDecoder().decode(bytes))));
  }
  // remove ids para encurtar o link
  function compactar(score) {
    const s = M.clonar(score);
    delete s.idArquivo;
    s.pautas.forEach(p => { delete p.id; p.eventos = p.eventos.map(e => { const x = { ...e }; delete x.id; if (!x.m) delete x.m; return x; }); });
    return s;
  }
  function descompactar(s) { return s; }

  /* -------- MIDI (Standard MIDI File, formato 1) -------- */
  function exportarMidi(score) {
    const PPQ = 480;
    const lt = PV.P.linhaDoTempo(score);
    const porPauta = new Map();
    lt.notas.forEach(n => { if (!porPauta.has(n.si)) porPauta.set(n.si, []); porPauta.get(n.si).push(n); });
    const segParaTick = s => Math.round(s * (score.tempo / 60) * PPQ);
    const vlq = v => { const b = [v & 0x7f]; while ((v >>= 7)) b.unshift((v & 0x7f) | 0x80); return b; };
    const trilhas = [];
    // trilha de andamento
    const usPorQ = Math.round(60000000 / score.tempo);
    const t0 = [0, 0xff, 0x51, 3, (usPorQ >> 16) & 255, (usPorQ >> 8) & 255, usPorQ & 255];
    if (score.time) t0.push(0, 0xff, 0x58, 4, score.time[0], Math.log2(score.time[1]), 24, 8);
    t0.push(0, 0xff, 0x59, 2, (score.key.fifths + 256) & 255, score.key.mode === 'minor' ? 1 : 0);
    t0.push(0, 0xff, 0x2f, 0);
    trilhas.push(t0);
    score.pautas.forEach((pt, si) => {
      const canal = si % 16 === 9 ? 10 : si % 16;
      const inst = PV.A.INSTRUMENTOS[pt.inst] || { gm: 0 };
      const evs = [];
      (porPauta.get(si) || []).forEach(n => {
        n.alturas.forEach(p => {
          const nn = Math.max(0, Math.min(127, T.midi(p) + (inst.oitava ? inst.oitava * 12 : 0)));
          evs.push({ t: segParaTick(n.t), on: true, nn });
          evs.push({ t: segParaTick(n.t + n.dur), on: false, nn });
        });
      });
      evs.sort((a, b) => a.t - b.t || (a.on - b.on));
      const nome = [...new TextEncoder().encode(pt.nome)];
      const b = [0, 0xff, 0x03, ...vlq(nome.length), ...nome, 0, 0xc0 | canal, inst.gm || 0];
      let ult = 0;
      evs.forEach(e => { b.push(...vlq(e.t - ult), (e.on ? 0x90 : 0x80) | canal, e.nn, e.on ? 88 : 0); ult = e.t; });
      b.push(0, 0xff, 0x2f, 0);
      trilhas.push(b);
    });
    const bytes = [0x4d, 0x54, 0x68, 0x64, 0, 0, 0, 6, 0, 1, 0, trilhas.length, (PPQ >> 8) & 255, PPQ & 255];
    trilhas.forEach(tr => { const n = tr.length; bytes.push(0x4d, 0x54, 0x72, 0x6b, (n >>> 24) & 255, (n >> 16) & 255, (n >> 8) & 255, n & 255, ...tr); });
    return baixar(new Blob([new Uint8Array(bytes)], { type: 'audio/midi' }), nomeArquivo(score, 'mid'));
  }

  async function exportarWav(score) {
    const lt = PV.P.linhaDoTempo(score);
    const blob = await PV.A.renderizarWav(lt.notas, lt.duracao, score.espaco);
    return baixar(blob, nomeArquivo(score, 'wav'));
  }

  /* -------- GABC → partitura gregoriana --------
     Letras a–m indicam posições na pauta (linhas d, f, h, j); a clave (c1–c4, f1–f4) diz
     qual linha é o Dó ou o Fá. Um ponto após a nota é a mora vocis; (,) (;) (:) (::) são as divisiones. */
  function importarGabc(texto, opcoes = {}) {
    const cab = {};
    let corpo = texto;
    const sep = texto.indexOf('%%');
    if (sep >= 0) {
      texto.slice(0, sep).split(/;\s*\n|\n/).forEach(l => { const m = /^\s*([\w-]+)\s*:\s*(.*?);?\s*$/.exec(l); if (m) cab[m[1]] = m[2]; });
      corpo = texto.slice(sep + 2);
    }
    corpo = corpo.replace(/%[^\n]*/g, '');
    if (opcoes.soPrimeiraEstrofe) { const i = corpo.search(/\(::\)/); if (i >= 0) corpo = corpo.slice(0, i + 4); }
    const score = M.criar('gregoriano', cab.name || 'Canto gregoriano');
    score.modo = parseInt(cab.mode, 10) || 1;
    if (cab.book) score.autor = cab.book;
    const eventos = [];
    const palavras = [];
    let clave = null;
    let palavraAtual = null;
    const bemois = new Set();
    const re = /([^()]*)\(([^)]*)\)/g;
    let m;
    const IDX = c => c.toLowerCase().charCodeAt(0) - 97;
    const diaDe = c => {
      const linha = { 1: 3, 2: 5, 3: 7, 4: 9 }[clave.linha];
      return clave.d + (IDX(c) - linha);
    };
    while ((m = re.exec(corpo))) {
      if (/^\s/.test(m[1]) && palavraAtual) { palavras.push(palavraAtual); palavraAtual = null; bemois.clear(); }
      let txt = m[1].replace(/<[^>]+>/g, '').replace(/[{}]/g, '').trim().replace(/^\d+\.\s*/, '').replace(/\*/g, '').trim();
      const notasTxt = m[2].replace(/\[[^\]]*\]/g, '');
      const cl = /^\s*([cf])b?([1-4])\s*$/.exec(notasTxt);
      if (cl) { clave = { tipo: cl[1], linha: +cl[2], d: cl[1] === 'c' ? 35 : 31 }; continue; }
      if (!clave) clave = { tipo: 'c', linha: 4, d: 35 };
      const div = notasTxt.trim();
      if (/^(::|:'?|;|,|`)$/.test(div) && !/[a-m]/i.test(notasTxt)) {
        eventos.push({ id: M.uid(), p: [], d: 0, div: { '::': 'finalis', ':': 'maior', ":'": 'maior', ';': 'minor', ',': 'minima', '`': 'minima' }[div] });
        bemois.clear();
        if (palavraAtual) { palavras.push(palavraAtual); palavraAtual = null; }
        continue;
      }
      // notas
      const alturas = [];
      for (let i = 0; i < notasTxt.length; i++) {
        const c = notasTxt[i];
        if (/[a-mA-M]/.test(c)) {
          const prox = notasTxt[i + 1];
          if (prox === 'x' || prox === 'y' || prox === '#') { // acidente posicionado
            if (prox === 'x') bemois.add(c.toLowerCase()); else bemois.delete(c.toLowerCase());
            i++; continue;
          }
          const d = diaDe(c);
          const p = T.deDia(d, bemois.has(c.toLowerCase()) && T.deDia(d).s === 6 ? -1 : 0);
          alturas.push({ p, d: 1 });
        } else if (c === '.' && alturas.length) alturas[alturas.length - 1].d = 2;
      }
      if (!alturas.length) continue;
      if (txt) {
        txt = txt.replace(/\s+/g, '');
        if (/^[A-ZÁÉÍÓÚ]{2,}/.test(txt)) txt = txt[0] + txt.slice(1).toLowerCase();
        if (!palavraAtual) palavraAtual = [];
        palavraAtual.push(txt);
      }
      alturas.forEach((a, k) => eventos.push({ id: M.uid(), p: [a.p], d: a.d, ...(k > 0 || !txt ? { m: true } : {}) }));
    }
    if (palavraAtual) palavras.push(palavraAtual);
    score.pautas[0].eventos = eventos;
    score.pautas[0].letra = palavras.map(w => w.join('-')).join(' ');
    return score;
  }

  return { lista, salvar, apagar, autoSalvar, recuperar, baixar, exportarJson, exportarSvg, paraLink, paraCodigo, deLink, deCodigo, exportarMidi, exportarWav, importarGabc, nomeArquivo };
})();

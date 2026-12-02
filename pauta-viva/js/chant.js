/* Canto gregoriano: notação quadrada sobre tetragrama (4 linhas), claves de Dó e Fá móveis,
   neumas agrupados por sílaba, divisiones (barras de respiração) e custos no fim da linha. */
window.PV = window.PV || {};

PV.C = (() => {
  const G = PV.GLYPHS, T = PV.T, M = PV.M;
  const { glifo, linha, larguraTexto, f2, esc } = PV.R;

  // Claves possíveis: marca (posição na pauta) e nota marcada (0 = Dó, 3 = Fá).
  const CLAVES = [
    { id: 'c4', nota: 0, pos: 0, glifo: 'chantCclef' }, { id: 'c3', nota: 0, pos: 2, glifo: 'chantCclef' },
    { id: 'c2', nota: 0, pos: 4, glifo: 'chantCclef' }, { id: 'f3', nota: 3, pos: 2, glifo: 'chantFclef' },
    { id: 'f4', nota: 3, pos: 0, glifo: 'chantFclef' },
  ];
  const PREF = { c4: 0, c3: 0.2, f3: 0.3, c2: 0.5, f4: 0.6 };

  function escolherClave(score) {
    const pt = score.pautas[0];
    const ds = pt.eventos.filter(e => !e.div && e.p.length).map(e => T.dia(e.p[0]));
    const md = T.modoAlturas(score.modo || 1);
    const usar = ds.length ? ds.concat(md.faixa) : [md.faixa[0], md.faixa[1], md.finalis, md.dominante];
    let melhor = null;
    CLAVES.forEach(c => {
      for (let o = 3; o <= 5; o++) {
        const topo = o * 7 + c.nota + c.pos;
        let custo = PREF[c.id];
        usar.forEach(d => {
          const pos = topo - d;
          if (pos < -1) custo += (-1 - pos) * 3; if (pos > 7) custo += (pos - 7) * 3;
        });
        const media = usar.reduce((a, d) => a + (topo - d), 0) / usar.length;
        custo += Math.abs(media - 3.5) * 0.15;
        if (!melhor || custo < melhor.custo) melhor = { ...c, topo, custo };
      }
    });
    return melhor;
  }

  // Divide as notas de uma sílaba em neumas simples: pes (sobe), clivis (desce) e punctum.
  function neumas(notas) {
    const res = [];
    for (let k = 0; k < notas.length; k++) {
      const a = notas[k], b = notas[k + 1];
      if (b && a.ev.d === 1 && !b.flat) {
        if (b.d > a.d) { res.push({ tipo: 'pes', notas: [a, b] }); k++; continue; }
        if (b.d < a.d) { res.push({ tipo: 'clivis', notas: [a, b] }); k++; continue; }
      }
      res.push({ tipo: 'punctum', notas: [a] });
    }
    return res;
  }

  function desenhar(score, opt) {
    const sp = opt.sp * 1.5;
    const pt = score.pautas[0];
    const clave = escolherClave(score);
    const out = [];
    const regioes = [];
    const posicoesEv = new Map();
    const ESC = 1.22; // puncta um pouco maiores, como nas edições de Solesmes
    const pw = G.chantPunctum.w * sp * ESC; // largura do punctum
    const linhaPx = 0.11 * sp;
    const letra = M.distribuirLetra(pt);
    const fonte = `${f2(sp * 1.25)}px Georgia, 'Times New Roman', serif`;

    // unidades: sílabas (com suas notas) e divisiones
    const unidades = [];
    let atual = null;
    pt.eventos.forEach((ev, i) => {
      if (ev.div) { atual = null; unidades.push({ tipo: 'div', ev, i }); return; }
      if (!ev.p.length) return; // pausas não existem no canto
      const d = T.dia(ev.p[0]);
      const nota = { ev, i, d, pos: clave.topo - d, flat: ev.p[0].a === -1 };
      if (!ev.m || !atual) {
        const inf = letra.mapa.get(i);
        atual = { tipo: 'sil', notas: [], txt: inf && !inf.continua ? inf.txt : '', hifen: inf && !inf.continua ? inf.hifen : false };
        unidades.push(atual);
      }
      atual.notas.push(nota);
    });

    // medidas horizontais de cada unidade
    unidades.forEach(u => {
      if (u.tipo === 'div') { u.w = (u.ev.div === 'finalis' ? 1.6 : 1.1) * sp; return; }
      u.neumas = neumas(u.notas);
      let x = 0;
      u.neumas.forEach((n, k) => {
        if (k) x += (opt.nomes ? 0.95 : 0.3) * sp;
        if (n.notas[0].flat) x += 1.0 * sp;
        n.x = x;
        if (n.tipo === 'clivis') x += 2 * pw - 0.02 * sp; else x += pw;
        const ultima = n.notas[n.notas.length - 1];
        if (ultima.ev.d > 1) x += 0.55 * sp;
        n.fim = x;
      });
      u.wNeuma = x;
      u.wTxt = u.txt ? larguraTexto(u.txt, fonte) : 0;
      const recuo = Math.max(0, u.wTxt / 2 - pw / 2);
      u.recuo = recuo;
      u.w = Math.max(u.wNeuma, recuo + pw / 2 + u.wTxt / 2) + recuo * 0 + (u.hifen ? 0.9 : 1.4) * sp;
    });

    // linhas (quebras)
    const capitular = opt.capitular !== false && unidades.length && unidades[0].tipo === 'sil' && unidades[0].txt;
    const capW = capitular ? 3.4 * sp : 0;
    const margem = 0.8 * sp, cab = 2.2 * sp;
    const disp = opt.largura - margem * 2;
    const linhas = [];
    let lin = { us: [], soma: 0, x0: margem + capW };
    unidades.forEach(u => {
      if (lin.us.length && lin.x0 + cab + lin.soma + u.w > disp - 1.2 * sp) {
        linhas.push(lin); lin = { us: [], soma: 0, x0: margem };
      }
      lin.us.push(u); lin.soma += u.w;
    });
    linhas.push(lin);

    const altNomes = opt.nomes ? 2.2 : 0;
    const alturaLinha = (3 + 3.4 + 2.6 + altNomes + 2.2) * sp;
    const mod = T.MODOS[score.modo || 1];
    const md = T.modoAlturas(score.modo || 1);

    linhas.forEach((ln, k) => {
      const yTop = (1.2 + 3.2) * sp + k * alturaLinha;
      const X0 = ln.x0, X1 = opt.largura - margem;
      const yPos = pos => yTop + pos * sp / 2;
      const regiao = { si: 0, sis: k, x0: X0, x1: X1, yTop, meio: sp / 2, topo: clave.topo, canto: true,
        bandaA: yTop - 3.2 * sp, bandaB: yTop + alturaLinha - 3.2 * sp, cabecas: [], lacunas: [], fimCab: X0 + cab };
      // guias do modo (finalis e dominante)
      if (opt.nomes) {
        [[md.finalis, 'finalis'], [md.dominante, 'dominante']].forEach(([d, rot]) => {
          const y = yPos(clave.topo - d);
          out.push(`<rect class="guia-modo ${rot}" x="${f2(X0 + cab)}" y="${f2(y - sp * 0.3)}" width="${f2(X1 - X0 - cab)}" height="${f2(sp * 0.6)}"/>`);
        });
      }
      // tetragrama (linhas de Fá vermelha e Dó amarela, como propôs Guido d'Arezzo)
      for (let l = 0; l < 4; l++) {
        const pos = l * 2;
        const d = clave.topo - pos;
        const s = ((d % 7) + 7) % 7;
        let cls = 'linha';
        if (opt.cores && s === 3) cls += ' linha-fa';
        if (opt.cores && s === 0) cls += ' linha-do';
        out.push(linha(X0, yPos(pos), X1, yPos(pos), linhaPx, cls));
      }
      out.push(glifo(clave.glifo, X0 + 0.4 * sp, yPos(clave.pos), sp, 'clave'));
      // capitular
      if (k === 0 && capitular) {
        const ini = unidades[0].txt[0];
        out.push(`<text class="capitular" x="${f2(margem + capW / 2 - 0.2 * sp)}" y="${f2(yPos(6) + 0.2 * sp)}" text-anchor="middle" font-size="${f2(sp * 5.2)}">${esc(ini.toUpperCase())}</text>`);
      }
      const yNome = yPos(6) + 1.9 * sp;
      const yTxt = yPos(6) + (2.6 + altNomes + 0.4) * sp;
      let x = X0 + cab;
      let antFim = x;
      ln.us.forEach((u, j) => {
        u.x = x;
        if (u.tipo === 'div') {
          const xd = x + 0.3 * sp;
          const nome = { minima: 'chantDivisioMinima', minor: 'chantDivisioMaior', maior: 'chantDivisioMaxima', finalis: 'chantDivisioFinalis' }[u.ev.div];
          const yMeio = yPos(3);
          const sel = opt.selecao && opt.selecao.has(u.ev.id);
          let partes = '';
          if (u.ev.div === 'minor') partes = glifo('chantDivisioMaior', xd, yMeio, sp, 'divisio');
          else if (u.ev.div === 'minima') partes = glifo('chantDivisioMinima', xd, yMeio, sp, 'divisio');
          else partes = glifo(nome, xd, yMeio, sp, 'divisio');
          if (sel) partes = `<rect class="realce" x="${f2(xd - 0.5 * sp)}" y="${f2(yPos(-2))}" width="${f2(1.6 * sp)}" height="${f2(5 * sp)}" rx="${f2(0.3 * sp)}"/>` + partes;
          out.push(`<g class="ev${sel ? ' sel' : ''}" data-ev="${u.ev.id}" data-si="0">${partes}<rect x="${f2(xd - 0.4 * sp)}" y="${f2(yPos(0))}" width="${f2(1.2 * sp)}" height="${f2(3 * sp)}" fill="transparent"/></g>`);
          regiao.cabecas.push({ id: u.ev.id, i: u.i, x: xd - 0.3 * sp, w: 0.9 * sp });
          regiao.lacunas.push({ x: (antFim + x) / 2, indice: u.i, melisma: false });
          posicoesEv.set(u.ev.id, { x: xd, y: yTop, sis: k, si: 0 });
          antFim = x + u.w * 0.7;
          x += u.w;
          return;
        }
        const xN = x + u.recuo; // início dos neumas
        // lacuna antes da sílaba (nova sílaba)
        regiao.lacunas.push({ x: Math.max(X0 + cab + 0.2 * sp, (antFim + xN) / 2 - pw / 2), indice: u.notas[0].i, melisma: false });
        u.neumas.forEach(n => {
          const xn = xN + n.x;
          const desenhaNota = (nt, xx, nomeG) => {
            const y = yPos(nt.pos);
            const sel = opt.selecao && opt.selecao.has(nt.ev.id);
            const cor = opt.cores ? T.CORES[nt.ev.p[0].s] : null;
            let s = '';
            if (sel) s += `<rect class="realce" x="${f2(xx - 0.35 * sp)}" y="${f2(Math.min(yPos(0), y) - 0.8 * sp)}" width="${f2(pw + 0.7 * sp)}" height="${f2(Math.max(yPos(6), y) - Math.min(yPos(0), y) + 1.6 * sp)}" rx="${f2(0.3 * sp)}"/>`;
            // linhas suplementares
            for (let l = -2; l >= nt.pos; l -= 2) s += linha(xx - 0.3 * sp, yPos(l), xx + pw + 0.3 * sp, yPos(l), linhaPx, 'suplementar');
            for (let l = 8; l <= nt.pos; l += 2) s += linha(xx - 0.3 * sp, yPos(l), xx + pw + 0.3 * sp, yPos(l), linhaPx, 'suplementar');
            if (nt.flat) s += glifo('medRenFlatSoftB', xx - 1.0 * sp, y, sp, 'acidente');
            s += glifo(nomeG || 'chantPunctum', xx, y, sp * ESC, 'cabeca', cor ? `fill:${cor}` : '');
            if (nt.ev.d > 1) s += glifo('augmentationDot', xx + pw + 0.2 * sp, nt.pos % 2 === 0 ? y - sp / 2 : y, sp * 0.9, 'ponto');
            regiao.cabecas.push({ id: nt.ev.id, i: nt.i, x: xx, w: pw });
            posicoesEv.set(nt.ev.id, { x: xx, y, sis: k, si: 0 });
            if (opt.nomes) {
              const linhaNome = nt.linhaNome === 0 ? 0 : 0.95;
              out.push(`<text class="nome-nota" x="${f2(xx + pw / 2)}" y="${f2(yNome + linhaNome * sp)}" text-anchor="middle" font-size="${f2(sp * 0.72)}" style="fill:${cor || '#555'}">${esc(T.nome(nt.ev.p[0], opt.sistemaNomes))}</text>`);
            }
            return { s, sel };
          };
          const grupo = (nt, conteudo, sel) => out.push(`<g class="ev${sel ? ' sel' : ''}" data-ev="${nt.ev.id}" data-si="0">${conteudo}</g>`);
          if (n.tipo === 'punctum') {
            const r = desenhaNota(n.notas[0], xn); grupo(n.notas[0], r.s, r.sel);
          } else if (n.tipo === 'pes') {
            const [a, b] = n.notas;
            b.linhaNome = 0;
            const ra = desenhaNota(a, xn), rb = desenhaNota(b, xn);
            grupo(a, ra.s, ra.sel); grupo(b, rb.s, rb.sel);
            const xl = xn + pw - 0.05 * sp;
            out.push(linha(xl, yPos(b.pos), xl, yPos(a.pos), 0.09 * sp, 'conexao'));
          } else {
            const [a, b] = n.notas;
            a.linhaNome = 0;
            const ra = desenhaNota(a, xn), rb = desenhaNota(b, xn + pw - 0.02 * sp);
            grupo(a, ra.s + linha(xn + 0.05 * sp, yPos(a.pos), xn + 0.05 * sp, yPos(a.pos) + 1.5 * sp, 0.09 * sp, 'conexao'), ra.sel);
            grupo(b, rb.s, rb.sel);
            const xl = xn + pw - 0.03 * sp;
            out.push(linha(xl, yPos(a.pos), xl, yPos(b.pos), 0.09 * sp, 'conexao'));
          }
          // lacunas dentro da sílaba (mesma sílaba = melisma)
          n.notas.forEach((nt, q) => {
            if (n === u.neumas[0] && q === 0) return;
            regiao.lacunas.push({ x: xn + (n.tipo === 'clivis' && q === 1 ? pw * 0.5 : -0.2 * sp), indice: nt.i, melisma: true });
          });
        });
        const ult = u.notas[u.notas.length - 1];
        const xFimNeuma = xN + u.wNeuma;
        regiao.lacunas.push({ x: xFimNeuma + 0.25 * sp, indice: ult.i + 1, melisma: true, fimSilaba: true });
        // sílaba
        if (u.txt) {
          const txt = (k === 0 && j === 0 && capitular) ? u.txt.slice(1) : u.txt;
          const xc = xN + pw / 2;
          if (txt) out.push(`<text class="letra" data-ev="${u.notas[0].ev.id}" x="${f2(xc)}" y="${f2(yTxt)}" text-anchor="middle" font-size="${f2(sp * 1.25)}">${esc(txt)}</text>`);
          if (u.hifen) {
            const prox = ln.us[j + 1];
            const xi = xc + u.wTxt / 2;
            const xp = prox && prox.tipo === 'sil' ? prox_x(prox, x + u.w) : xi + 1.2 * sp;
            if (xp - xi > 0.8 * sp) out.push(linha((xi + xp) / 2 - 0.3 * sp, yTxt - 0.35 * sp, (xi + xp) / 2 + 0.3 * sp, yTxt - 0.35 * sp, 0.09 * sp, 'hifen'));
          }
        }
        antFim = Math.max(xFimNeuma, xN + pw / 2 + u.wTxt / 2);
        x += u.w;
      });
      function prox_x(prox, xIni) { return xIni + prox.recuo + pw / 2 - prox.wTxt / 2; }
      // custos: anuncia a primeira nota da próxima linha
      const proxLinha = linhas[k + 1];
      if (proxLinha) {
        const pu = proxLinha.us.find(u => u.tipo === 'sil');
        if (pu) {
          const pos = pu.notas[0].pos;
          const nomeC = pos >= 3 ? 'chantCustosStemUpPosMiddle' : 'chantCustosStemDownPosMiddle';
          out.push(glifo(nomeC, X1 - 0.6 * sp, yPos(pos), sp, 'custos'));
        }
      }
      // fim da linha: nova sílaba no fim do canto
      if (k === linhas.length - 1) {
        regiao.lacunas.push({ x: Math.max(antFim + 0.8 * sp, X0 + cab + 0.6 * sp), indice: pt.eventos.length, melisma: false, fimPauta: true });
      }
      regiao.lacunas.sort((a, b) => a.x - b.x);
      regioes.push(regiao);
    });

    const altura = (1.2 + 3.2) * sp + linhas.length * alturaLinha;
    return { svg: out.join(''), largura: opt.largura, altura, regioes, posicoesEv, clave, modo: mod };
  }

  return { desenhar, escolherClave };
})();

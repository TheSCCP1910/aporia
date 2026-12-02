/* Diagramação e desenho da notação moderna em SVG.
   Devolve o SVG e um mapa de regiões (pautas × sistemas) para o editor saber onde o usuário clicou. */
window.PV = window.PV || {};

PV.R = (() => {
  const G = PV.GLYPHS, T = PV.T, M = PV.M;
  const f2 = v => (Math.round(v * 100) / 100).toString();

  function glifo(nome, x, y, sp, cls = '', estilo = '') {
    const g = G[nome];
    return `<path class="${cls}" d="${g.d}" transform="translate(${f2(x)},${f2(y)}) scale(${f2(sp)})"${estilo ? ` style="${estilo}"` : ''}/>`;
  }
  function glifoEsc(nome, x, y, sx, sy, cls = '') {
    return `<path class="${cls}" d="${G[nome].d}" transform="translate(${f2(x)},${f2(y)}) scale(${f2(sx)},${f2(sy)})"/>`;
  }
  const linha = (x1, y1, x2, y2, w, cls = '') => `<line class="${cls}" x1="${f2(x1)}" y1="${f2(y1)}" x2="${f2(x2)}" y2="${f2(y2)}" stroke-width="${f2(w)}"/>`;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  let ctxTexto = null;
  function larguraTexto(txt, fonte) {
    if (typeof document === 'undefined') return txt.length * 7;
    ctxTexto = ctxTexto || document.createElement('canvas').getContext('2d');
    ctxTexto.font = fonte;
    return ctxTexto.measureText(txt).width;
  }
  const FONTE_LETRA = sp => `${f2(sp * 1.55)}px Georgia, 'Times New Roman', serif`;
  const FONTE_NOME = sp => `600 ${f2(sp * 1.05)}px system-ui, sans-serif`;

  /* ------------------------------------------------------------------ */
  function diagramar(score, opt) {
    const sp = opt.sp;
    const time = score.time;
    const MT = T.ticksCompasso(time);
    const pautas = score.pautas;
    const nP = pautas.length;
    const partes = pautas.map(p => M.segmentar(p, time));
    const totalMax = Math.max(0, ...partes.map(p => p.total));
    const compConteudo = Math.max(...partes.map(p => p.compassos), 0);
    const nComp = opt.edicao ? compConteudo + Math.max(1, 4 - compConteudo) : Math.max(1, compConteudo);
    const letras = pautas.map(p => (p.letra && p.letra.trim()) ? M.distribuirLetra(p).mapa : null);

    // Pausas implícitas: completam com silêncio as pautas que terminam antes das outras.
    partes.forEach(pt => {
      pt.impl = [];
      for (let m = 0; m < compConteudo; m++) {
        const ini = m * MT, fim = Math.min(ini + MT, totalMax);
        const de = Math.max(ini, pt.total);
        if (de >= fim) continue;
        if (de === ini && fim - ini === MT) { pt.impl.push({ impl: true, m, tick: 0, d: MT, inteiro: true }); continue; }
        let t = de - ini;
        for (const d of T.decompor(fim - de)) { pt.impl.push({ impl: true, m, tick: t, d }); t += d; }
      }
    });

    // Acidentes por compasso (regra clássica: valem até a barra).
    partes.forEach((pt, si) => {
      let estado = null, mAtual = -1;
      pt.segs.forEach(sg => {
        if (sg.m !== mAtual) { estado = new Map(); mAtual = sg.m; }
        sg.acid = [];
        if (M.ehPausa(sg.ev)) return;
        sg.ev.p.forEach((p, k) => {
          const d = T.dia(p);
          const vigente = estado.has(d) ? estado.get(d) : T.alteracaoArmadura(score.key.fifths, p.s);
          if (sg.primeiro) {
            if (p.a !== vigente) { sg.acid[k] = p.a; estado.set(d, p.a); }
          }
        });
      });
    });

    // Posições verticais: pos 0 = linha de cima, cresce para baixo (meio-espaço).
    const topos = pautas.map(p => T.CLAVES[p.clave].topo);
    const posDe = (si, p) => topos[si] - T.dia(p);

    // Extensões verticais por pauta.
    const ext = pautas.map((p, si) => {
      let min = 0, max = 8;
      p.eventos.forEach(ev => ev.p && ev.p.forEach(q => {
        const pos = posDe(si, q);
        min = Math.min(min, pos <= 4 ? pos : pos - 7);
        max = Math.max(max, pos > 4 ? pos : pos + 7);
      }));
      const acima = Math.max(3.2, -min / 2 + 1.4);
      const abaixoNotas = Math.max(0, (max - 8) / 2);
      let abaixo = abaixoNotas + 1.6;
      const temLetra = !!letras[si];
      const maxAcorde = Math.max(1, ...p.eventos.map(ev => (ev.p || []).length));
      const alturaNomes = opt.nomes ? 1.6 + (maxAcorde - 1) * 1.15 : 0;
      const yNome = opt.nomes ? 4 + abaixoNotas + 1.9 : null;
      abaixo += alturaNomes;
      const yLetra = temLetra ? 4 + abaixoNotas + alturaNomes + 2.3 : null;
      if (temLetra) abaixo += 2.3;
      return { acima, abaixo: Math.max(3.2, abaixo), yNome, yLetra };
    });
    const temHarmonia = Object.keys(score.harmonia || {}).length > 0 || opt.harmoniaVisivel;

    /* ---- colunas por compasso ---- */
    const compassos = [];
    for (let m = 0; m < nComp; m++) {
      const cols = new Map(); // tick -> {esq, dir, letra:[]}
      const add = t => { if (!cols.has(t)) cols.set(t, { tick: t, esq: 0, dir: 0, letras: [], nomes: 0 }); return cols.get(t); };
      partes.forEach((pt, si) => {
        pt.segs.filter(s => s.m === m).forEach(sg => {
          const c = add(sg.tick);
          const nAc = (sg.acid || []).filter(a => a !== undefined).length;
          if (nAc) c.esq = Math.max(c.esq, 1.3 + (nAc > 1 ? 1.1 : 0));
          const fig = T.figura(sg.d);
          if (fig && fig.ponto) c.dir = Math.max(c.dir, 0.7);
          if (fig && fig.fig.bandeiras && !M.ehPausa(sg.ev)) c.dir = Math.max(c.dir, 0.25);
          if (!M.ehPausa(sg.ev) && sg.primeiro && letras[si] && letras[si].has(sg.i)) {
            const L = letras[si].get(sg.i);
            if (!L.continua) c.letras.push({ si, w: larguraTexto(L.txt, FONTE_LETRA(sp)) / sp + (L.hifen ? 1.5 : 0.5) });
          }
          if (opt.nomes && !M.ehPausa(sg.ev) && sg.primeiro) {
            const w = Math.max(...sg.ev.p.map(p => larguraTexto(T.nome(p, opt.sistemaNomes), FONTE_NOME(sp)) / sp));
            c.nomes = Math.max(c.nomes, w);
          }
        });
        pt.impl.filter(s => s.m === m && !s.inteiro).forEach(sg => add(sg.tick));
      });
      const lista = [...cols.values()].sort((a, b) => a.tick - b.tick);
      let x = 1.2 + (lista[0] ? lista[0].esq : 0);
      const vazio = lista.length === 0;
      lista.forEach((c, k) => {
        const prox = k + 1 < lista.length ? lista[k + 1].tick : MT;
        const dur = prox - c.tick;
        let w = opt.densidade * (1.1 + 1.45 * Math.log2(1 + dur)) + c.dir;
        if (k + 1 < lista.length) w += lista[k + 1].esq;
        w = Math.max(w, 1.18 + c.nomes * 0.5 + (k + 1 < lista.length ? lista[k + 1].nomes * 0.5 + 0.5 : 0.6));
        c.x = x; c.w = w; x += w;
      });
      // folga para as sílabas da letra
      for (let si = 0; si < nP; si++) {
        let ant = null;
        lista.forEach((c, k) => {
          const L = c.letras.find(l => l.si === si);
          if (!L) return;
          if (ant) {
            const precisa = ant.L.w / 2 + L.w / 2 + 0.5;
            const tem = c.x - ant.c.x;
            if (tem < precisa) {
              const falta = precisa - tem;
              lista[k - 1].w += falta;
              for (let j = k; j < lista.length; j++) lista[j].x += falta;
            }
          } else if (c.x + 0.6 < L.w / 2) {
            const falta = L.w / 2 - c.x - 0.6;
            lista.forEach(cc => { cc.x += falta; });
          }
          ant = { c, L };
        });
      }
      const fimCols = lista.length ? lista[lista.length - 1].x + lista[lista.length - 1].w : 0;
      const largura = vazio ? Math.max(7, MT * 0.55) * opt.densidade : Math.max(fimCols + 0.4, 5);
      compassos.push({ m, cols: lista, porTick: new Map(lista.map(c => [c.tick, c])), largura, aberto: m >= compConteudo });
    }

    /* ---- quebra em sistemas ---- */
    const larguraNome = nP > 1 ? Math.max(...pautas.map(p => larguraTexto(p.nome, `${f2(sp * 1.3)}px system-ui, sans-serif`))) / sp + 1.5 : 0;
    const larguraAbrev = nP > 1 ? Math.max(...pautas.map(p => larguraTexto(abreviar(p.nome, p.abrev), `${f2(sp * 1.2)}px system-ui, sans-serif`))) / sp + 1.2 : 0;
    const nArm = Math.abs(score.key.fifths);
    const temChave = (score.grupos || []).length > 0;
    const margemEsq = 0.8 + (temChave ? 1.6 : 0);
    const cabecalho = first => 0.6 + 3.0 + (nArm ? nArm * 1.05 + 0.6 : 0.3) + (first ? 2.6 : 0) + 0.4;
    const larguraTotal = opt.largura / sp;
    const sistemas = [];
    let atual = null;
    compassos.forEach(c => {
      const first = sistemas.length === 0 && !atual;
      if (!atual) {
        const ind = first ? larguraNome : larguraAbrev;
        atual = { comp: [], x0: margemEsq + ind, cab: cabecalho(first), ind, soma: 0, primeiro: first };
      }
      const disp = larguraTotal - atual.x0 - atual.cab - 0.6;
      if (atual.comp.length && atual.soma + c.largura > disp * 1.07) {
        sistemas.push(atual);
        atual = { comp: [], x0: margemEsq + larguraAbrev, cab: cabecalho(false), ind: larguraAbrev, soma: 0, primeiro: false };
      }
      atual.comp.push(c); atual.soma += c.largura;
    });
    if (atual) sistemas.push(atual);
    // justificar
    sistemas.forEach((s, k) => {
      const disp = larguraTotal - s.x0 - s.cab - 0.6;
      const ultimo = k === sistemas.length - 1;
      const fator = (!ultimo || s.soma / disp > 0.72) ? disp / s.soma : 1;
      let x = s.x0 + s.cab;
      s.comp.forEach(c => {
        const extra = (c.largura * fator) - c.largura;
        const flex = c.cols.reduce((a, cc) => a + cc.w, 0);
        c.x0 = x;
        if (c.cols.length && flex > 0) {
          c.cols.forEach(cc => { cc.xa = x + cc.x + (cc.x - c.cols[0].x) * (extra / flex) * 0; });
          // distribui o espaço extra proporcionalmente às larguras das colunas
          let acc = 0;
          c.cols.forEach(cc => { cc.xa = x + cc.x + acc; acc += cc.w * (extra / flex); });
        }
        c.w = c.largura * fator;
        x += c.w;
        c.x1 = x;
      });
      s.x1 = x;
    });

    /* ---- geometria vertical ---- */
    let y = 1.5;
    sistemas.forEach((s, k) => {
      s.y0 = y;
      s.pautas = [];
      let yy = y + (temHarmonia ? 2.8 : 0) + (k > 0 || true ? 0.6 : 0);
      pautas.forEach((p, si) => {
        yy += ext[si].acima;
        s.pautas.push({ si, yTop: yy });
        yy += 4 + ext[si].abaixo;
      });
      s.y1 = yy;
      y = yy + 1.8;
    });
    const alturaTotal = y + 1;

    return { sp, sistemas, compassos, partes, ext, letras, MT, posDe, topos, larguraNome, temHarmonia, compConteudo, alturaTotal, totalMax };
  }

  function abreviar(n, ab) {
    if (ab) return ab;
    if (n.length <= 6) return n;
    const w = n.split(/\s+/).filter(x => !x.startsWith('('));
    if (w.length > 1) return w.map(x => x[0].toUpperCase() + '.').join('');
    return n.slice(0, 4) + '.';
  }

  /* ------------------------------------------------------------------ */
  function desenhar(score, opt) {
    const L = diagramar(score, opt);
    const sp = L.sp;
    const pautas = score.pautas;
    const out = [];
    const regioes = [];
    const posicoesEv = new Map(); // id -> {x, y, sis}
    const linhaPx = 0.13 * sp;
    const yPos = (yTop, pos) => yTop + pos * sp / 2;
    const grupos = score.grupos || [];
    const grupoDe = si => grupos.find(g => g.id === pautas[si].grupo);

    // ligaduras pendentes entre sistemas
    const pendentes = new Map();

    L.sistemas.forEach((sis, k) => {
      const X0 = sis.x0 * sp, X1 = sis.x1 * sp;
      // linhas da pauta
      sis.pautas.forEach(pp => {
        const yT = pp.yTop * sp;
        for (let l = 0; l < 5; l++) out.push(linha(X0, yT + l * sp, X1, yT + l * sp, linhaPx, 'linha'));
        // nome da pauta
        if (pautas.length > 1) {
          const nome = sis.primeiro ? pautas[pp.si].nome : abreviar(pautas[pp.si].nome, pautas[pp.si].abrev);
          out.push(`<text class="nome-pauta" x="${f2(X0 - (grupoDe(pp.si) ? 1.9 : 0.6) * sp)}" y="${f2(yT + 2.45 * sp)}" text-anchor="end" font-size="${f2(sp * (sis.primeiro ? 1.3 : 1.2))}">${esc(nome)}</text>`);
        }
      });
      // barra inicial do sistema
      if (sis.pautas.length > 1) {
        const a = sis.pautas[0].yTop * sp, b = (sis.pautas[sis.pautas.length - 1].yTop + 4) * sp;
        out.push(linha(X0, a, X0, b, 0.16 * sp, 'barra'));
      }
      // chaves e colchetes
      grupos.forEach(g => {
        const membros = sis.pautas.filter(pp => pautas[pp.si].grupo === g.id);
        if (!membros.length) return;
        const a = membros[0].yTop * sp, b = (membros[membros.length - 1].yTop + 4) * sp;
        if (g.tipo === 'chave') {
          const ky = (b - a) / (3.988 * sp);
          out.push(glifoEsc('brace', X0 - 1.35 * sp, b, sp * Math.min(ky, 3.2) * 0.85, sp * ky, 'chave'));
        } else {
          const x = X0 - 0.9 * sp;
          out.push(`<rect class="colchete" x="${f2(x)}" y="${f2(a - 0.4 * sp)}" width="${f2(0.5 * sp)}" height="${f2(b - a + 0.8 * sp)}"/>`);
          out.push(`<path class="colchete" d="M${f2(x)} ${f2(a - 0.4 * sp)} q ${f2(0.9 * sp)} 0 ${f2(1.5 * sp)} ${f2(-0.9 * sp)} q ${f2(-0.4 * sp)} ${f2(0.8 * sp)} ${f2(-1.5 * sp)} ${f2(1.2 * sp)}z"/>`);
          out.push(`<path class="colchete" d="M${f2(x)} ${f2(b + 0.4 * sp)} q ${f2(0.9 * sp)} 0 ${f2(1.5 * sp)} ${f2(0.9 * sp)} q ${f2(-0.4 * sp)} ${f2(-0.8 * sp)} ${f2(-1.5 * sp)} ${f2(-1.2 * sp)}z"/>`);
        }
      });
      // claves, armaduras e fórmula de compasso
      sis.pautas.forEach(pp => {
        const pt = pautas[pp.si];
        const cl = T.CLAVES[pt.clave];
        const yT = pp.yTop * sp;
        let x = X0 + 0.6 * sp;
        out.push(glifo(cl.glifo, x, yPos(yT, cl.posGlifo), sp, 'clave'));
        x += 3.0 * sp;
        const f = score.key.fifths;
        T.posicoesArmadura(pt.clave, f).forEach(pos => {
          out.push(glifo(f > 0 ? 'accidentalSharp' : 'accidentalFlat', x, yPos(yT, pos), sp, 'armadura'));
          x += 1.05 * sp;
        });
        if (f) x += 0.6 * sp; else x += 0.3 * sp;
        if (sis.primeiro && score.time) {
          const [n, d] = score.time;
          const desenhaNum = (num, yc) => {
            const dig = String(num).split('');
            const w = dig.reduce((a, c) => a + G['timeSig' + c].w, 0);
            let xx = x + (2.0 - w) / 2 * sp;
            dig.forEach(c => { out.push(glifo('timeSig' + c, xx, yc, sp, 'formula')); xx += G['timeSig' + c].w * sp; });
          };
          desenhaNum(n, yT + 1 * sp); desenhaNum(d, yT + 3 * sp);
        }
      });
      // número do compasso
      if (k > 0 && sis.comp.length) {
        out.push(`<text class="num-comp" x="${f2(X0 + 0.2 * sp)}" y="${f2((sis.pautas[0].yTop - 2.2) * sp)}" font-size="${f2(sp * 1.05)}">${sis.comp[0].m + 1}</text>`);
      }

      // compassos
      sis.comp.forEach((c, kc) => {
        // barras de compasso (ao fim)
        const ultimoConteudo = c.m === L.compConteudo - 1;
        const xb = c.x1 * sp;
        const desenhaBarra = !c.aberto || kc < sis.comp.length - 1;
        if (desenhaBarra) {
          // agrupa pautas cujas barras se ligam
          let blocos = [];
          sis.pautas.forEach(pp => {
            const g = grupoDe(pp.si);
            const ult = blocos[blocos.length - 1];
            if (g && g.barras && ult && ult.g === g) ult.b = pp;
            else blocos.push({ g, a: pp, b: pp });
          });
          blocos.forEach(bl => {
            const a = bl.a.yTop * sp, b = (bl.b.yTop + 4) * sp;
            if (ultimoConteudo && !opt.edicao) {
              out.push(linha(xb - 1.1 * sp, a, xb - 1.1 * sp, b, 0.16 * sp, 'barra'));
              out.push(`<rect class="barra-final" x="${f2(xb - 0.5 * sp)}" y="${f2(a - linhaPx / 2)}" width="${f2(0.5 * sp)}" height="${f2(b - a + linhaPx)}"/>`);
            } else out.push(linha(xb, a, xb, b, 0.16 * sp, c.aberto ? 'barra aberta' : 'barra'));
          });
        }
        // harmonia (cifra) sobre a primeira pauta
        const harm = score.harmonia && score.harmonia[c.m];
        if (L.temHarmonia && !c.aberto) {
          const yH = (sis.pautas[0].yTop - L.ext[0].acima - 0.6) * sp;
          const xH = c.x0 * sp + 1.0 * sp;
          if (harm) {
            const cf = T.cifra(score.key, harm.grau, harm.setima);
            out.push(`<g class="cifra" data-harm="${c.m}"><text x="${f2(xH)}" y="${f2(yH)}" font-size="${f2(sp * 1.5)}">${esc(cf.cifra)}<tspan class="romano" dx="${f2(sp * 0.5)}" font-size="${f2(sp * 1.1)}">${esc(cf.romano)}</tspan></text></g>`);
          } else if (opt.edicao && opt.harmoniaVisivel) {
            out.push(`<g class="cifra vazia" data-harm="${c.m}"><text x="${f2(xH)}" y="${f2(yH)}" font-size="${f2(sp * 1.3)}">+ acorde</text></g>`);
          }
        }
      });

      // conteúdo de cada pauta neste sistema
      sis.pautas.forEach(pp => {
        const si = pp.si;
        const pt = pautas[si];
        const yT = pp.yTop * sp;
        const parte = L.partes[si];
        const segsSis = parte.segs.filter(sg => sis.comp.some(c => c.m === sg.m));
        const regiao = {
          si, sis: k, x0: X0, x1: X1, yTop: yT, meio: sp / 2, topo: L.topos[si],
          bandaA: yT - L.ext[si].acima * sp, bandaB: yT + (4 + L.ext[si].abaixo) * sp,
          cabecas: [], lacunas: [], fimCab: (sis.x0 + sis.cab) * sp,
        };
        const compDe = m => sis.comp.find(c => c.m === m);
        const xDe = sg => { const c = compDe(sg.m); const col = c.porTick.get(sg.tick); return col.xa * sp; };

        // pausas implícitas
        parte.impl.filter(s => compDe(s.m)).forEach(sg => {
          const c = compDe(sg.m);
          if (sg.inteiro) {
            const xc = (c.x0 + c.w / 2) * sp - 0.56 * sp;
            out.push(glifo('restWhole', xc, yT + sp, sp, 'pausa implicita'));
          } else {
            const fig = T.figura(sg.d);
            if (fig) out.push(desenhaPausa(fig, xDe(sg), yT, sp, 'implicita'));
          }
        });

        // feixes (colcheias e semicolcheias agrupadas por tempo)
        const grupoJanela = T.grupoBarra(score.time);
        const feixes = [];
        let cur = null;
        segsSis.forEach(sg => {
          const fig = T.figura(sg.d);
          const curta = fig && fig.fig.bandeiras > 0 && !M.ehPausa(sg.ev);
          const janela = Math.floor(sg.tick / grupoJanela);
          if (curta && cur && cur.m === sg.m && cur.janela === janela) cur.segs.push(sg);
          else {
            if (cur && cur.segs.length > 1) feixes.push(cur);
            cur = curta ? { m: sg.m, janela, segs: [sg] } : null;
          }
        });
        if (cur && cur.segs.length > 1) feixes.push(cur);
        const emFeixe = new Map();
        feixes.forEach(fx => {
          // direção pela nota mais afastada da linha do meio
          let soma = 0;
          fx.segs.forEach(sg => sg.ev.p.forEach(p => { soma += L.posDe(si, p) - 4; }));
          fx.cima = soma > 0;
          fx.segs.forEach(sg => emFeixe.set(sg, fx));
        });

        const hastes = new Map(); // seg -> {x, yNota(extremo), yFim}
        // notas e pausas
        segsSis.forEach(sg => {
          const x = xDe(sg);
          const ev = sg.ev;
          const fig = T.figura(sg.d) || { fig: T.FIGURAS[2], ponto: false };
          const sel = opt.selecao && opt.selecao.has(ev.id);
          const tocando = '';
          const cls = `ev${sel ? ' sel' : ''}${opt.ultimo === ev.id ? ' ultimo' : ''}`;
          const partesEv = [];
          if (M.ehPausa(ev)) {
            if (sg.d === L.MT && sg.tick === 0 && !emFeixe.has(sg)) {
              const c = compDe(sg.m);
              partesEv.push(glifo('restWhole', (c.x0 + c.w / 2) * sp - 0.56 * sp, yT + sp, sp, 'pausa'));
              regiao.cabecas.push({ id: ev.id, i: sg.i, x: (c.x0 + c.w / 2) * sp - 0.56 * sp, w: 1.13 * sp, pausa: true });
            } else {
              partesEv.push(desenhaPausa(fig, x, yT, sp, ''));
              regiao.cabecas.push({ id: ev.id, i: sg.i, x, w: 1.2 * sp, pausa: true });
            }
            if (sel) partesEv.unshift(`<rect class="realce" x="${f2(x - 0.6 * sp)}" y="${f2(yT - 1.2 * sp)}" width="${f2(2.4 * sp)}" height="${f2(6.4 * sp)}" rx="${f2(0.5 * sp)}"/>`);
            out.push(`<g class="${cls}" data-ev="${ev.id}" data-si="${si}">${partesEv.join('')}</g>`);
            if (sg.primeiro) posicoesEv.set(ev.id, { x, y: yT, sis: k, si });
            return;
          }
          const fx = emFeixe.get(sg);
          const poss = ev.p.map(p => L.posDe(si, p));
          const minP = Math.min(...poss), maxP = Math.max(...poss);
          let cima;
          if (fx) cima = fx.cima;
          else cima = (maxP - 4) + (minP - 4) > 0 || (Math.abs(maxP - 4) > Math.abs(minP - 4) && maxP > 4);
          if (!fx && minP === maxP) cima = minP > 4;
          const cab = fig.fig.cabeca;
          const wCab = G[cab].w * sp;
          const xCab = cab === 'noteheadWhole' ? x - 0.25 * sp : x;
          // deslocamento de segundas em acordes
          const ordem = ev.p.map((p, k2) => ({ p, k: k2, pos: poss[k2] })).sort((a, b) => cima ? b.pos - a.pos : a.pos - b.pos);
          let antPos = null, antDesl = false;
          ordem.forEach(o => {
            o.desl = false;
            if (antPos !== null && Math.abs(o.pos - antPos) === 1 && !antDesl) o.desl = true;
            antPos = o.pos; antDesl = o.desl;
          });
          if (sel) partesEv.push(`<rect class="realce" x="${f2(xCab - 0.7 * sp)}" y="${f2(Math.min(yT - 1.2 * sp, yPos(yT, minP) - 1.2 * sp))}" width="${f2(wCab + 1.4 * sp)}" height="${f2(Math.max(yT + 5.2 * sp, yPos(yT, maxP) + 1.2 * sp) - Math.min(yT - 1.2 * sp, yPos(yT, minP) - 1.2 * sp))}" rx="${f2(0.5 * sp)}"/>`);
          // linhas suplementares
          const desenhaSuplementares = (pos, xc, w) => {
            for (let l = -2; l >= pos; l -= 2) partesEv.push(linha(xc - 0.4 * sp, yPos(yT, l), xc + w + 0.4 * sp, yPos(yT, l), 0.16 * sp, 'suplementar'));
            for (let l = 10; l <= pos; l += 2) partesEv.push(linha(xc - 0.4 * sp, yPos(yT, l), xc + w + 0.4 * sp, yPos(yT, l), 0.16 * sp, 'suplementar'));
          };
          ordem.forEach(o => {
            const dx = o.desl ? (cima ? wCab - 0.12 * sp : -(wCab - 0.12 * sp)) : 0;
            desenhaSuplementares(o.pos, xCab + dx, wCab);
          });
          // acidentes
          let colAc = 0, ultPosAc = null;
          ordem.slice().sort((a, b) => a.pos - b.pos).forEach(o => {
            const a = sg.acid && sg.acid[o.k];
            if (a === undefined) return;
            const nomeAc = a > 0 ? 'accidentalSharp' : a < 0 ? 'accidentalFlat' : 'accidentalNatural';
            if (ultPosAc !== null && o.pos - ultPosAc < 6) colAc++; else colAc = 0;
            ultPosAc = o.pos;
            const minDesl = ordem.some(q => q.desl && !cima) ? wCab : 0;
            const xa = xCab - minDesl - (G[nomeAc].w + 0.25) * sp - colAc * 1.1 * sp;
            partesEv.push(glifo(nomeAc, xa, yPos(yT, o.pos), sp, 'acidente'));
          });
          // cabeças
          ordem.forEach(o => {
            const dx = o.desl ? (cima ? wCab - 0.12 * sp : -(wCab - 0.12 * sp)) : 0;
            const yN = yPos(yT, o.pos);
            const cor = opt.cores ? T.CORES[o.p.s] : null;
            if (cor && cab !== 'noteheadBlack') partesEv.push(`<ellipse class="fundo-cor" cx="${f2(xCab + dx + wCab / 2)}" cy="${f2(yN)}" rx="${f2(wCab / 2)}" ry="${f2(sp * 0.48)}" style="fill:${cor};opacity:.35"/>`);
            partesEv.push(glifo(cab, xCab + dx, yN, sp, 'cabeca', cor ? `fill:${cor}` : ''));
            // ponto de aumento
            if (fig.ponto) {
              const yp = o.pos % 2 === 0 ? yN - sp / 2 : yN;
              const xd = xCab + Math.max(dx, 0) + wCab + 0.3 * sp + (fig.fig.bandeiras && cima && !fx ? 0.6 * sp : 0);
              partesEv.push(glifo('augmentationDot', xd, yp, sp, 'ponto'));
            }
          });
          // haste
          if (fig.fig.haste) {
            const ext = cima ? minP : maxP;
            const base = cima ? maxP : minP;
            const yBase = yPos(yT, base) + (cima ? -0.168 : 0.168) * sp;
            let yFim = yPos(yT, ext) + (cima ? -3.5 : 3.5) * sp;
            if (fig.fig.bandeiras === 2) yFim += (cima ? -0.5 : 0.5) * sp;
            // hastes alcançam a linha do meio quando a nota está muito longe
            if (cima && yFim > yPos(yT, 4)) yFim = yPos(yT, 4);
            if (!cima && yFim < yPos(yT, 4)) yFim = yPos(yT, 4);
            const xh = cima ? xCab + wCab - 0.06 * sp : xCab + 0.06 * sp;
            hastes.set(sg, { x: xh, yBase, yFim, cima, ext: yPos(yT, ext), bandeiras: fig.fig.bandeiras, cls });
            if (!fx) {
              partesEv.push(linha(xh, yBase, xh, yFim, 0.12 * sp, 'haste'));
              if (fig.fig.bandeiras) {
                const nomeB = (fig.fig.bandeiras === 1 ? 'flag8th' : 'flag16th') + (cima ? 'Up' : 'Down');
                partesEv.push(glifo(nomeB, xh - 0.06 * sp, yFim, sp, 'bandeira'));
              }
            }
          }
          out.push(`<g class="${cls}" data-ev="${ev.id}" data-si="${si}">${partesEv.join('')}</g>`);
          if (sg.primeiro) posicoesEv.set(ev.id, { x: xCab, y: yPos(yT, minP), sis: k, si });
          regiao.cabecas.push({ id: ev.id, i: sg.i, x: xCab, w: wCab });

          // nomes das notas (ajuda)
          if (opt.nomes && sg.primeiro) {
            const yN = (pp.yTop + L.ext[si].yNome) * sp;
            ev.p.slice().map((p, k2) => ({ p, pos: poss[k2] })).sort((a, b) => a.pos - b.pos).forEach((o, k2) => {
              const cor = opt.cores ? T.CORES[o.p.s] : '#555';
              out.push(`<text class="nome-nota" x="${f2(xCab + wCab / 2)}" y="${f2(yN + k2 * 1.15 * sp)}" text-anchor="middle" font-size="${f2(sp * 1.05)}" style="fill:${cor}">${esc(T.nome(o.p, opt.sistemaNomes))}</text>`);
            });
          }
          // ligadura de prolongamento
          ordem.forEach(o => {
            const chave = ev.id + ':' + o.k;
            const yN = yPos(yT, o.pos);
            const acimaLig = ev.p.length > 1 ? (o.pos <= Math.min(...poss) && ev.p.length > 1 ? true : o.pos < 4) : !cima;
            if (pendentes.has(chave)) {
              const pd = pendentes.get(chave);
              if (pd.sis === k) out.push(curvaLig(pd.x, xCab - 0.15 * sp, pd.y, pd.acima, sp));
              else {
                out.push(curvaLig(pd.x, pd.xFimSis, pd.y, pd.acima, sp));
                out.push(curvaLig(regiao.fimCab - 0.3 * sp, xCab - 0.15 * sp, yN + (acimaLig ? -0.55 : 0.55) * sp, acimaLig, sp));
              }
              pendentes.delete(chave);
            }
            if (sg.liga) pendentes.set(chave, { x: xCab + wCab + 0.15 * sp, y: yN + (acimaLig ? -0.55 : 0.55) * sp, acima: acimaLig, sis: k, xFimSis: X1 - 0.3 * sp });
          });
        });

        // desenha os feixes
        feixes.forEach(fx => {
          const hs = fx.segs.map(sg => hastes.get(sg)).filter(Boolean);
          if (hs.length < 2) return;
          const cima = fx.cima;
          const x1 = hs[0].x, x2 = hs[hs.length - 1].x;
          const dir = cima ? -1 : 1;
          const ideal = hs.map(h => h.ext + dir * 3.5 * sp);
          let incl = (ideal[ideal.length - 1] - ideal[0]) / Math.max(1, x2 - x1);
          const maxIncl = (1.0 * sp) / Math.max(1, x2 - x1);
          incl = Math.max(-maxIncl, Math.min(maxIncl, incl * 0.5));
          const tem16 = fx.segs.some(sg => T.figura(sg.d).fig.bandeiras === 2);
          const minHaste = (tem16 ? 3.25 : 3.0) * sp;
          let b;
          if (cima) b = Math.min(...hs.map(h => h.ext - minHaste - incl * (h.x - x1)));
          else b = Math.max(...hs.map(h => h.ext + minHaste - incl * (h.x - x1)));
          const yF = x => b + incl * (x - x1);
          const esp = 0.5 * sp, off = 0.75 * sp;
          hs.forEach(h => out.push(`<g class="${h.cls}">${linha(h.x, h.yBase, h.x, yF(h.x), 0.12 * sp, 'haste')}</g>`));
          const poly = (xa, xb, desl) => {
            const ya = yF(xa) - dir * desl, yb = yF(xb) - dir * desl;
            const t = -dir * esp;
            return `<path class="feixe" d="M${f2(xa)} ${f2(ya)} L${f2(xb)} ${f2(yb)} L${f2(xb)} ${f2(yb + t)} L${f2(xa)} ${f2(ya + t)}Z"/>`;
          };
          out.push(poly(x1 - 0.06 * sp, x2 + 0.06 * sp, 0));
          // feixes secundários
          fx.segs.forEach((sg, j) => {
            if (T.figura(sg.d).fig.bandeiras < 2) return;
            const h = hs[j];
            const prox = fx.segs[j + 1], ant = fx.segs[j - 1];
            if (prox && T.figura(prox.d).fig.bandeiras >= 2) out.push(poly(h.x - 0.06 * sp, hs[j + 1].x + 0.06 * sp, off));
            else if (!(ant && T.figura(ant.d).fig.bandeiras >= 2)) {
              const comp = 1.1 * sp;
              if (j === fx.segs.length - 1) out.push(poly(h.x - comp, h.x + 0.06 * sp, off));
              else out.push(poly(h.x - 0.06 * sp, h.x + comp, off));
            }
          });
        });

        // letra
        if (L.letras[si]) {
          const yL = (pp.yTop + L.ext[si].yLetra) * sp;
          const mapa = L.letras[si];
          const doSis = segsSis.filter(sg => sg.primeiro && mapa.has(sg.i));
          doSis.forEach((sg, j) => {
            const inf = mapa.get(sg.i);
            const x = xDe(sg) + 0.59 * sp;
            if (inf.continua) return;
            out.push(`<text class="letra" data-ev="${sg.ev.id}" x="${f2(x)}" y="${f2(yL)}" text-anchor="middle" font-size="${f2(sp * 1.55)}">${esc(inf.txt)}</text>`);
            const wTxt = larguraTexto(inf.txt, FONTE_LETRA(sp));
            // hífen até a próxima sílaba
            if (inf.hifen) {
              const prox = doSis.slice(j + 1).find(s2 => !mapa.get(s2.i).continua);
              const xp = prox ? xDe(prox) + 0.59 * sp - larguraTexto(mapa.get(prox.i).txt, FONTE_LETRA(sp)) / 2 : x + wTxt / 2 + 1.5 * sp;
              const xi = x + wTxt / 2;
              if (xp - xi > 0.6 * sp) out.push(linha((xi + xp) / 2 - 0.35 * sp, yL - 0.45 * sp, (xi + xp) / 2 + 0.35 * sp, yL - 0.45 * sp, 0.12 * sp, 'hifen'));
            } else if (inf.melismaAte > inf.i) {
              // linha de extensão do melisma
              const fimSeg = segsSis.filter(s2 => s2.i === inf.melismaAte).pop();
              if (fimSeg) {
                const xf = xDe(fimSeg) + 1.18 * sp;
                const xi = x + wTxt / 2 + 0.2 * sp;
                if (xf > xi) out.push(linha(xi, yL + 0.1 * sp, xf, yL + 0.1 * sp, 0.12 * sp, 'extensao'));
              }
            }
          });
        }

        // lacunas (onde o clique insere uma nota)
        const primeiros = segsSis.filter(sg => sg.primeiro).map(sg => ({ sg, x: xDe(sg) }));
        const nEv = pt.eventos.length;
        let xAnt = regiao.fimCab;
        primeiros.forEach(({ sg, x }) => {
          regiao.lacunas.push({ x: Math.max(regiao.fimCab + 0.3 * sp, (xAnt + x) / 2 - 0.3 * sp), indice: sg.i });
          xAnt = x + 1.4 * sp;
        });
        const ultimoNoSis = primeiros.length ? primeiros[primeiros.length - 1] : null;
        const ultimoSeg = segsSis[segsSis.length - 1];
        const mFimPauta = Math.floor(parte.total / L.MT); // compasso onde a pauta termina (ou continua)
        if (ultimoSeg && ultimoSeg.i === nEv - 1 && ultimoSeg.ultimo) {
          const c = compDe(ultimoSeg.m);
          const prox = c.porTick && [...c.porTick.values()].find(cc => cc.tick === ultimoSeg.tick + ultimoSeg.d);
          const xNovo = prox ? prox.xa * sp : (ultimoSeg.tick + ultimoSeg.d >= L.MT ? null : xDe(ultimoSeg) + 2.6 * sp);
          if (xNovo !== null && xNovo < c.x1 * sp) regiao.lacunas.push({ x: xNovo, indice: nEv, fimPauta: true });
        } else if (ultimoNoSis && ultimoSeg && ultimoSeg.i < nEv - 1) {
          regiao.lacunas.push({ x: X1 - 1.5 * sp, indice: ultimoSeg.i + 1 });
        }
        sis.comp.forEach(c => {
          if (c.m >= mFimPauta && !segsSis.some(sg => sg.m === c.m)) {
            // dentro da música (outras pautas já chegaram aqui): completa com pausas até este compasso;
            // nos compassos em branco do fim, apenas acrescenta no fim da pauta.
            regiao.lacunas.push({ x: c.x0 * sp + 1.3 * sp, indice: nEv, compasso: c.m < L.compConteudo ? c.m : undefined, fimPauta: true });
          }
        });
        if (nEv === 0 && !regiao.lacunas.length && sis.comp.length) regiao.lacunas.push({ x: sis.comp[0].x0 * sp + 1.3 * sp, indice: 0, compasso: sis.comp[0].m < L.compConteudo ? sis.comp[0].m : undefined });
        regiao.lacunas.sort((a, b) => a.x - b.x);
        regiao.compassos = sis.comp.map(c => ({ m: c.m, x0: c.x0 * sp, x1: c.x1 * sp }));
        regioes.push(regiao);
      });
    });

    const W = opt.largura, H = L.alturaTotal * sp;
    return { svg: out.join(''), largura: W, altura: H, regioes, posicoesEv, layout: L };
  }

  function desenhaPausa(fig, x, yT, sp, cls) {
    const nome = fig.fig.resto;
    const y = nome === 'restWhole' ? yT + sp : yT + 2 * sp;
    let s = glifo(nome, x, y, sp, 'pausa ' + cls);
    if (fig.ponto) s += glifo('augmentationDot', x + (PV.GLYPHS[nome].w + 0.3) * sp, yT + 1.5 * sp, sp, 'ponto ' + cls);
    return s;
  }

  function curvaLig(xa, xb, y, acima, sp) {
    const w = xb - xa;
    if (w < 2) return '';
    const h = Math.min(1.2 * sp, Math.max(0.5 * sp, w * 0.12)) * (acima ? -1 : 1);
    const t = 0.18 * sp * (acima ? -1 : 1);
    const c1 = xa + w * 0.25, c2 = xa + w * 0.75;
    return `<path class="ligadura" d="M${f2(xa)} ${f2(y)} C${f2(c1)} ${f2(y + h)} ${f2(c2)} ${f2(y + h)} ${f2(xb)} ${f2(y)} C${f2(c2)} ${f2(y + h + t)} ${f2(c1)} ${f2(y + h + t)} ${f2(xa)} ${f2(y)}Z"/>`;
  }

  return { desenhar, glifo, linha, larguraTexto, f2, esc };
})();

/* Lūdī: jogos de fixação. Todos usam o corpus anotado; nenhuma resposta é inventada. */
window.SC = window.SC || {};

SC.JOGOS = (() => {
  const C = SC.CORPUS, LA = SC.LA, GR = SC.GR, P = SC.PROG;
  const esc = C.esc;
  const emb = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const sorteia = a => a[Math.floor(Math.random() * a.length)];
  const norm = (l, s) => (l === 'la' ? LA.norm(s) : GR.tiraAcentos(s));
  const lang = l => (l === 'gr' ? 'grc' : 'la');
  const cabeca = e => e.h.split(/,\s|\s\(/)[0];

  const LISTA = {
    cartoes: { nome: 'Vocābula', gr: 'Λέξεις', desc: 'Cartões com repetição espaçada: as palavras voltam no dia certo para não serem esquecidas.' },
    par: { nome: 'Pār', gr: 'Ζεῦγος', desc: 'Ligue cada palavra ao seu significado, contra o relógio.' },
    terminacoes: { nome: 'Terminātiōnēs', gr: 'Καταλήξεις', desc: 'Escolha a forma certa para completar o versículo.' },
    morfologia: { nome: 'Morphologia', gr: 'Μορφολογία', desc: 'Analise a palavra destacada: caso, tempo, pessoa.' },
    ordo: { nome: 'Ōrdō verbōrum', gr: 'Τάξις', desc: 'Reconstrua o versículo na ordem do original.' },
    litterae: { nome: 'Litterae', gr: 'Γράμματα', desc: 'Treine o alfabeto grego e a leitura das palavras.', so: 'gr' },
  };

  /* ---------- moldura comum de rodadas ---------- */
  function rodadas(el, { total, titulo, proxima, aoFim, compacto }) {
    let feitas = 0, acertos = 0;
    el.innerHTML = `${compacto ? '' : `<h3>${esc(titulo)}</h3>`}<div class="medidor"><i style="width:0%"></i></div><div class="placar-j pequeno"></div><div class="palco"></div>`;
    const palco = el.querySelector('.palco');
    const atualizar = () => { el.querySelector('.medidor i').style.width = (100 * feitas / total) + '%'; el.querySelector('.placar-j').textContent = `${acertos} de ${feitas} · rodada ${Math.min(feitas + 1, total)} de ${total}`; };
    const seguir = (acertou) => {
      feitas++; if (acertou) acertos++;
      atualizar();
      if (feitas >= total) {
        palco.innerHTML = `<div class="cartao"><div class="frente">${acertos} / ${total}</div><p>${acertos === total ? 'Optimē! ✦ Perfeito.' : acertos >= total * 0.7 ? 'Bene! Muito bem.' : 'Repetītiō māter studiōrum — a repetição é a mãe dos estudos.'}</p><button class="bt primario" data-denovo>De novo</button></div>`;
        palco.querySelector('[data-denovo]').onclick = () => rodadas(el, { total, titulo, proxima, aoFim, compacto });
        if (aoFim) aoFim(acertos, total);
        return;
      }
      proxima(palco, seguir);
    };
    atualizar();
    proxima(palco, seguir);
  }
  function opcoes(palco, lista, certa, aoResponder, l) {
    const box = document.createElement('div'); box.className = 'opcoes';
    lista.forEach((op, k) => {
      const b = document.createElement('button');
      b.className = 'opcao'; b.innerHTML = op.html || esc(op.txt); if (l) b.lang = lang(l);
      b.onclick = () => {
        if (box.dataset.feito) return;
        box.dataset.feito = 1;
        const ok = k === certa;
        b.classList.add(ok ? 'certa' : 'errada');
        if (!ok) box.children[certa].classList.add('certa');
        aoResponder(ok, k);
      };
      box.appendChild(b);
    });
    palco.appendChild(box);
  }
  function retornoEProxima(palco, ok, html, seguir) {
    const r = document.createElement('div');
    r.className = 'retorno ' + (ok ? 'ok' : 'nao');
    r.innerHTML = (ok ? '✓ Rēctē! ' : '✗ ') + html + ' <button class="bt" style="margin-left:8px">Seguinte →</button>';
    palco.appendChild(r);
    if (ok) P.ganhar(5);
    const bt = r.querySelector('button'); bt.focus();
    bt.onclick = () => seguir(ok);
  }
  function versoHtml(l, verso, alvo, lacuna) {
    return verso.toks.map(t => {
      const txt = l === 'la' && t.macr ? t.macr : t.txt;
      if (t === alvo) return lacuna ? `<span class="lacuna">${esc(txt.replace(/[^.,:;·?!]+/, '____'))}</span>` : `<span class="alvo">${esc(txt)}</span>`;
      return esc(txt);
    }).join(' ');
  }

  /* ---------- 1. cartões com repetição espaçada ---------- */
  function cartoes(el, { lingua: l, caps, aoFim }) {
    const pool = C.lemasDe(l, caps);
    const devidos = P.devidos(l).filter(x => pool.includes(x));
    const novos = emb(pool.filter(x => !P.cartao(l, x))).slice(0, Math.max(0, 12 - devidos.length));
    const fila = emb(devidos).concat(novos).slice(0, 15);
    if (!fila.length) { el.innerHTML = '<div class="cartao"><p>Nenhum cartão para hoje nestes capítulos. Volte amanhã — ou escolha outros capítulos.</p></div>'; return; }
    rodadas(el, {
      total: fila.length, titulo: LISTA.cartoes.nome, aoFim,
      proxima(palco, seguir) {
        const lema = fila.shift();
        const e = C.lex(l)[lema];
        const oc = C.indice(l).ocorr[lema][0];
        const c = C.cap(l, oc.ref.cap);
        const verso = C.versos(l, c).find(v => v.v === oc.ref.v);
        palco.innerHTML = `<div class="cartao"><div class="frente" lang="${lang(l)}">${esc(cabeca(e))}</div>
          <div class="ex" lang="${lang(l)}">${versoHtml(l, verso, verso.toks[oc.ref.i])} <span class="pequeno">(${esc(c.ref)})</span></div>
          <div class="verso" hidden><b>${esc(e.pt)}</b><div class="pequeno">${esc(e.h)}</div>${e.m ? `<div class="margo-g" lang="${lang(l)}">${esc(e.m)}</div>` : ''}</div>
          <div class="acoes" style="margin-top:16px"><button class="bt primario" data-mostrar>Mostrar significado</button></div></div>`;
        const ac = palco.querySelector('.acoes');
        palco.querySelector('[data-mostrar]').onclick = () => {
          palco.querySelector('.verso').hidden = false;
          ac.innerHTML = '<button class="bt" data-n="0">De novo</button> <button class="bt" data-n="1">Difícil</button> <button class="bt primario" data-n="2">Sabia</button>';
          ac.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { const n = +b.dataset.n; P.responder(l, lema, n); if (n === 2) P.ganhar(2); seguir(n === 2); });
        };
      },
    });
  }

  /* ---------- 2. pares ---------- */
  function par(el, { lingua: l, caps, aoFim }) {
    const pool = emb(C.lemasDe(l, caps));
    const vistos = new Set(), escolha = [];
    for (const x of pool) { const g = C.glosaCurta(C.lex(l)[x]); if (!vistos.has(g) && C.lex(l)[x].p !== 'np') { vistos.add(g); escolha.push(x); } if (escolha.length === 6) break; }
    const t0 = Date.now();
    let erros = 0, feitos = 0;
    el.innerHTML = `<h3>${LISTA.par.nome}</h3><p class="pequeno">Clique numa palavra e depois no seu significado.</p><div class="par-grade"><div class="col-a"></div><div class="col-b"></div></div><div class="fim"></div>`;
    const A = el.querySelector('.col-a'), B = el.querySelector('.col-b');
    let ativo = null;
    emb(escolha).forEach(x => { const b = document.createElement('button'); b.className = 'opcao'; b.lang = lang(l); b.textContent = cabeca(C.lex(l)[x]); b.dataset.k = x; A.appendChild(b); });
    emb(escolha).forEach(x => { const b = document.createElement('button'); b.className = 'opcao'; b.textContent = C.glosaCurta(C.lex(l)[x]); b.dataset.k = x; B.appendChild(b); });
    A.querySelectorAll('button').forEach(b => b.onclick = () => { A.querySelectorAll('.ativo').forEach(x => x.classList.remove('ativo')); b.classList.add('ativo'); ativo = b; });
    B.querySelectorAll('button').forEach(b => b.onclick = () => {
      if (!ativo) return;
      if (ativo.dataset.k === b.dataset.k) {
        ativo.classList.add('feito'); b.classList.add('feito'); ativo.classList.remove('ativo'); ativo = null; feitos++; P.ganhar(1);
        if (feitos === escolha.length) {
          const s = ((Date.now() - t0) / 1000).toFixed(0);
          el.querySelector('.fim').innerHTML = `<div class="cartao"><div class="frente">${s} s</div><p>${erros} ${erros === 1 ? 'erro' : 'erros'}.</p><button class="bt primario">Outra rodada</button></div>`;
          el.querySelector('.fim button').onclick = () => par(el, { lingua: l, caps, aoFim });
          if (aoFim) aoFim(escolha.length - Math.min(erros, escolha.length), escolha.length);
        }
      } else { erros++; b.classList.add('errada'); setTimeout(() => b.classList.remove('errada'), 500); }
    });
  }

  /* ---------- 3. terminações ---------- */
  function candidatosTerm(l, caps) {
    return C.tokensDe(l, caps).filter(({ t }) => {
      if (!t.lex || !t.cod || /^-+$/.test(t.cod) || t.encl) return false;
      if (l === 'la' && !t.macr) return false;
      const fs = new Set(C.formasDe(t).map(x => norm(l, x.f)));
      return fs.size >= 4;
    });
  }
  function terminacoes(el, { lingua: l, caps, rodadas: n = 8, aoFim, compacto }) {
    const pool = emb(candidatosTerm(l, caps));
    if (!pool.length) { el.innerHTML = '<p>Não há palavras flexionadas suficientes nestes capítulos.</p>'; return; }
    rodadas(el, {
      total: Math.min(n, pool.length), titulo: LISTA.terminacoes.nome, aoFim, compacto,
      proxima(palco, seguir) {
        const { t, verso, cap } = pool.shift();
        const certaTxt = l === 'la' ? t.macr.replace(/[.,:;?!]/g, '') : C.limpo(t);
        const alvoN = norm(l, certaTxt);
        const outras = emb(C.formasDe(t).filter(x => norm(l, x.f) !== alvoN));
        const dist = []; const vistos = new Set([alvoN]);
        for (const o of outras) { const k = norm(l, o.f); if (!vistos.has(k)) { vistos.add(k); dist.push(o); } if (dist.length === 3) break; }
        const ops = emb([{ txt: certaTxt, cod: t.cod, certa: true }].concat(dist.map(d => ({ txt: l === 'la' ? d.f : d.f, cod: d.cod }))));
        const k = ops.findIndex(o => o.certa);
        palco.innerHTML = `<p class="pequeno">${esc(cap.ref)}, v. ${verso.v} · ${esc(C.glosaCurta(t.lex))}</p><div class="trecho-jogo" lang="${lang(l)}">${versoHtml(l, verso, t, true)}</div>`;
        opcoes(palco, ops, k, (ok, esc2) => {
          const desc = `<b lang="${lang(l)}">${esc(certaTxt)}</b>: ${esc(C.morf(t))}.` + (ok ? '' : ` A forma que você escolheu é ${esc(LA.descrever(ops[esc2].cod))}.`);
          retornoEProxima(palco, ok, desc, seguir);
        }, l);
      },
    });
  }

  /* ---------- 4. morfologia ---------- */
  const PERG = {
    caso: { q: 'Qual é o caso?', pos: 4, op: l => (l === 'la' ? 'NGDABV' : 'NGDAV').split(''), nome: c => LA.NOMES.caso[c] },
    numero: { q: 'Singular ou plural?', pos: 5, op: () => ['S', 'P'], nome: c => LA.NOMES.numero[c] },
    tempo: { q: 'Qual é o tempo?', pos: 1, op: l => (l === 'la' ? 'PIFXYZ' : 'PIFAXY').split(''), nome: c => LA.NOMES.tempo[c] },
    pessoa: { q: 'Qual é a pessoa?', pos: 0, op: () => ['1', '2', '3'], nome: c => LA.NOMES.pessoa[c] },
    modo: { q: 'Qual é o modo?', pos: 3, op: l => (l === 'la' ? 'ISDNP' : 'ISDNPO').split(''), nome: c => LA.NOMES.modo[c] },
  };
  function morfologia(el, { lingua: l, caps, rodadas: n = 8, aoFim, compacto }) {
    const pool = emb(C.tokensDe(l, caps).filter(({ t }) => t.cod && /[NGDABV]/.test(t.cod[4]) || (t.cod && /[ISDO]/.test(t.cod[3]))));
    if (!pool.length) { el.innerHTML = '<p>Nada para analisar aqui.</p>'; return; }
    rodadas(el, {
      total: Math.min(n, pool.length), titulo: LISTA.morfologia.nome, aoFim, compacto,
      proxima(palco, seguir) {
        const { t, verso, cap } = pool.shift();
        const aplicaveis = Object.keys(PERG).filter(k => t.cod[PERG[k].pos] && t.cod[PERG[k].pos] !== '-' && PERG[k].op(l).includes(t.cod[PERG[k].pos]));
        const tipo = sorteia(aplicaveis.filter(k => k !== 'numero').concat(aplicaveis.includes('numero') && aplicaveis.length === 1 ? ['numero'] : []).filter(Boolean)) || aplicaveis[0];
        if (!tipo) { seguir(true); return; }
        const pg = PERG[tipo];
        const certo = t.cod[pg.pos];
        let ops = pg.op(l);
        if (ops.length > 4) ops = emb(ops.filter(x => x !== certo)).slice(0, 3).concat(certo);
        ops = emb(ops);
        palco.innerHTML = `<p class="pequeno">${esc(cap.ref)}, v. ${verso.v}</p><div class="trecho-jogo" lang="${lang(l)}">${versoHtml(l, verso, t)}</div><p><b lang="${lang(l)}">${esc(C.limpo(t))}</b> (${esc(cabeca(t.lex))}) — ${pg.q}</p>`;
        opcoes(palco, ops.map(o => ({ txt: pg.nome(o) })), ops.indexOf(certo), ok => {
          retornoEProxima(palco, ok, `Análise completa: ${esc(C.morf(t))}.`, seguir);
        });
      },
    });
  }

  /* ---------- 5. ordem das palavras ---------- */
  function ordo(el, { lingua: l, caps, rodadas: n = 5, aoFim, compacto }) {
    const versos = [];
    C.caps(l).filter(c => c.trecho && (!caps || caps.includes(c.id))).forEach(c => C.versos(l, c).forEach(v => { if (v.toks.length >= 4 && v.toks.length <= 12) versos.push({ v, c }); }));
    const pool = emb(versos);
    if (!pool.length) { el.innerHTML = '<p>Sem versículos curtos nestes capítulos.</p>'; return; }
    rodadas(el, {
      total: Math.min(n, pool.length), titulo: LISTA.ordo.nome, aoFim, compacto,
      proxima(palco, seguir) {
        const { v, c } = pool.shift();
        const palavras = v.toks.map(t => C.limpo(t));
        const trad = (c.trad || {})[v.v];
        let ordem = [];
        palco.innerHTML = `<p class="pequeno">${esc(c.ref)}, v. ${v.v}${trad ? ' — <i>' + esc(trad) + '</i>' : ''}</p><div class="ordo-res" lang="${lang(l)}"></div><div class="opcoes fichas" lang="${lang(l)}"></div><div class="acoes" style="margin-top:8px"><button class="bt" data-limpar>Recomeçar</button></div>`;
        const res = palco.querySelector('.ordo-res'), fichas = palco.querySelector('.fichas');
        const idx = emb(palavras.map((_, i) => i));
        const desenhar = () => {
          res.innerHTML = ordem.map(i => `<span class="ficha">${esc(palavras[i])}</span>`).join('');
          fichas.innerHTML = idx.map(i => `<button class="ficha${ordem.includes(i) ? ' usada' : ''}" data-i="${i}">${esc(palavras[i])}</button>`).join('');
          fichas.querySelectorAll('[data-i]').forEach(b => b.onclick = () => {
            ordem.push(+b.dataset.i); desenhar();
            if (ordem.length === palavras.length) {
              const ok = ordem.map(i => norm(l, palavras[i])).join(' ') === palavras.map(p => norm(l, p)).join(' ');
              palco.querySelector('.acoes').remove();
              retornoEProxima(palco, ok, ok ? '' : `Ordem original: <span lang="${lang(l)}">${esc(v.toks.map(t => t.txt).join(' '))}</span>`, seguir);
            }
          });
        };
        palco.querySelector('[data-limpar]').onclick = () => { ordem = []; desenhar(); };
        desenhar();
      },
    });
  }

  /* ---------- 6. alfabeto grego ---------- */
  function litterae(el, { rodadas: n = 12, aoFim }) {
    const A = SC.ALFABETO;
    const palavras = Object.keys(SC.LEX_GR).filter(x => x.length <= 7 && /^[\p{L}]+$/u.test(x));
    rodadas(el, {
      total: n, titulo: LISTA.litterae.nome, aoFim,
      proxima(palco, seguir) {
        const modo = sorteia(['nome', 'letra', 'palavra', 'palavra']);
        if (modo === 'palavra') {
          const w = sorteia(palavras);
          const ops = emb([w].concat(emb(palavras.filter(x => x !== w)).slice(0, 3)));
          palco.innerHTML = `<div class="letra-grande" lang="grc" style="font-size:64px">${esc(w)}</div><p>Como se translitera?</p>`;
          opcoes(palco, ops.map(o => ({ txt: GR.translit(o) })), ops.indexOf(w), ok => {
            retornoEProxima(palco, ok, `<span lang="grc">${esc(w)}</span> = <i>${esc(GR.translit(w))}</i> — ${esc(SC.LEX_GR[w].pt)}`, seguir);
            SC.FALA.falar(w, 'gr');
          });
          return;
        }
        const a = sorteia(A);
        const outras = emb(A.filter(x => x !== a)).slice(0, 3);
        const ops = emb([a].concat(outras));
        if (modo === 'nome') {
          const maius = Math.random() < 0.4;
          palco.innerHTML = `<div class="letra-grande" lang="grc">${maius ? a[0] : a[1].split(' ')[0]}</div><p>Qual é o nome desta letra?</p>`;
          opcoes(palco, ops.map(o => ({ txt: o[3] + ' (' + o[4] + ')' })), ops.indexOf(a), ok => retornoEProxima(palco, ok, `${a[0]} ${a[1]}: <b>${a[3]}</b> (<span lang="grc">${a[2]}</span>), transliteração <i>${esc(a[4])}</i>.`, seguir));
        } else {
          palco.innerHTML = `<div class="letra-grande" style="font-size:44px">${a[3]}</div><p>Qual é a letra?</p>`;
          opcoes(palco, ops.map(o => ({ txt: o[0] + ' ' + o[1] })), ops.indexOf(a), ok => retornoEProxima(palco, ok, `${a[3]} = <span lang="grc">${a[0]} ${a[1]}</span>.`, seguir), 'gr');
        }
      },
    });
  }

  const IMPL = { cartoes, par, terminacoes, morfologia, ordo, litterae };
  function iniciar(nome, el, op) { IMPL[nome](el, op); }
  return { LISTA, iniciar };
})();

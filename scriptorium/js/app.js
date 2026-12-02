/* Scriptorium — interface. */
(() => {
  const C = SC.CORPUS, LA = SC.LA, GR = SC.GR, P = SC.PROG, J = SC.JOGOS, F = SC.FALA;
  const esc = C.esc;
  const $ = s => document.querySelector(s);
  const mesa = $('#mesa'), glossa = $('#glossa');
  const lang = l => (l === 'gr' ? 'grc' : 'la');
  const NOME_LINGUA = { la: 'Latīna', gr: 'Ἑλληνική' };
  const opc = { macra: !!P.pref('macra'), inter: !!P.pref('inter'), trad: !!P.pref('trad'), syn: !!P.pref('syn'), translit: !!P.pref('translit') };
  let lingua = P.pref('lingua') || 'la';

  /* ---------- avisos e placar ---------- */
  function aviso(t) { const a = $('#aviso'); a.textContent = t; a.hidden = false; clearTimeout(aviso.t); aviso.t = setTimeout(() => { a.hidden = true; }, 2600); }
  function placar() {
    const s = P.sequencia();
    $('#placar').innerHTML = `✦ <b>${P.dados.xp}</b> pontos · <b>${s}</b> ${s === 1 ? 'dia' : 'dias'} seguidos · <b>${P.devidos(lingua).length}</b> para revisar`;
  }
  P.ouvir(placar);

  /* ---------- índice ---------- */
  function indice(rota) {
    const caps = C.caps(lingua);
    const lidos = P.dados.lidos;
    const ex = lingua === 'la' ? 'Capitula' : 'Κεφάλαια';
    $('#indice').innerHTML = `
      <h2>${ex}</h2>
      ${caps.map(c => `<a href="#${lingua}-${c.id}" class="${rota === lingua + '-' + c.id ? 'atual' : ''}"><span class="num">${c.n}</span><span class="tit" lang="${lang(lingua)}">${esc(c.titulo)}<small>${esc(c.ref)} · ${esc(c.sub)}</small></span><span class="ok">${lidos[lingua + '-' + c.id] ? '✓' : ''}</span></a>`).join('')}
      <h2>${lingua === 'la' ? 'Exercitātiō' : 'Ἄσκησις'}</h2>
      <a href="#ludi-${lingua}" class="${rota.startsWith('ludi') ? 'atual' : ''}"><span class="num">✦</span><span class="tit">Lūdī — jogos<small>cartões, pares, terminações, análise…</small></span><span></span></a>
      <a href="#vocab-${lingua}" class="${rota.startsWith('vocab') ? 'atual' : ''}"><span class="num">❡</span><span class="tit">Vocabulārium<small>todas as palavras do curso</small></span><span></span></a>
      <a href="#gramm-${lingua}" class="${rota.startsWith('gramm') ? 'atual' : ''}"><span class="num">§</span><span class="tit">Grammatica<small>tabelas de flexão</small></span><span></span></a>
      <a href="#pron-${lingua}" class="${rota.startsWith('pron') ? 'atual' : ''}"><span class="num">♪</span><span class="tit">Pronūntiātiō<small>como ler em voz alta</small></span><span></span></a>
      <h2>Liber</h2>
      <a href="#inicio" class="${rota === 'inicio' ? 'atual' : ''}"><span class="num">⌂</span><span class="tit">Início<small>o método natural</small></span><span></span></a>
      <a href="#fontes" class="${rota === 'fontes' ? 'atual' : ''}"><span class="num">✠</span><span class="tit">Fontēs<small>edições, licenças e créditos</small></span><span></span></a>`;
    document.querySelectorAll('.lingua').forEach(b => b.classList.toggle('ativa', b.dataset.lingua === lingua));
  }

  /* ---------- rotas ---------- */
  function rotear() {
    const r = (location.hash || '#inicio').slice(1);
    fecharGlossa(); F.parar();
    let m;
    if ((m = /^(la|gr)-(.+)$/.exec(r)) && C.cap(m[1], m[2])) { lingua = m[1]; paginaCapitulo(C.cap(lingua, m[2])); }
    else if ((m = /^(ludi|vocab|gramm|pron)-(la|gr)$/.exec(r))) { lingua = m[2]; ({ ludi: paginaLudi, vocab: paginaVocab, gramm: paginaGramm, pron: paginaPron })[m[1]](); }
    else if (r === 'fontes') paginaFontes();
    else paginaInicio();
    P.pref('lingua', lingua);
    document.documentElement.lang = 'pt-BR';
    indice(r); placar();
    mesa.scrollTop = 0;
    $('#indice').classList.remove('aberto');
  }
  window.addEventListener('hashchange', rotear);
  document.querySelectorAll('.lingua').forEach(b => b.onclick = () => {
    const nova = b.dataset.lingua;
    if (nova === lingua) return;
    const r = (location.hash || '#inicio').slice(1);
    const m = /^(ludi|vocab|gramm|pron)-/.exec(r);
    if (m) location.hash = `#${m[1]}-${nova}`;
    else if (/^(la|gr)-/.test(r)) location.hash = `#${nova}-${C.caps(nova)[nova === 'gr' ? 1 : 0].id}`;
    else { lingua = nova; P.pref('lingua', nova); rotear(); }
  });
  $('#btMenu').onclick = () => { const i = $('#indice'); i.classList.toggle('aberto'); $('#btMenu').setAttribute('aria-expanded', i.classList.contains('aberto')); };

  /* ---------- início ---------- */
  function paginaInicio() {
    const la = C.versos('la', C.cap('la', 'gn1a'))[0], gr = C.versos('gr', C.cap('gr', 'jo1a'))[0];
    const amostra = (l, v) => { const t = v.toks.map(x => x.txt).join(' '); return `<span class="inicial">${esc(t[0])}</span>${esc(t.slice(1))}`; };
    mesa.innerHTML = `<article class="folio">
      <div class="abertura">
        <div>
          <div class="rubrica">Incipit liber</div>
          <h1>Latim e grego pelos textos sagrados</h1>
          <p class="intro">Aprenda como as crianças aprendem a primeira língua: <b>lendo e entendendo</b>, não decorando regras. Cada capítulo traz um texto autêntico — a <b>Vulgata</b> latina ou o <b>Novo Testamento grego</b> —, notas na margem que explicam as palavras <i>na própria língua</i>, perguntas simples na própria língua e, só então, a gramática que você acabou de ver funcionando.</p>
          <p class="intro">Clique em qualquer palavra: ela se abre como um verbete, com o significado, a análise de cada forma e todas as ocorrências.</p>
          <div class="controles"><a class="bt primario" href="#la-gn1a">Começar o latim</a><a class="bt primario" href="#gr-alfa">Começar o grego</a>${P.devidos(lingua).length ? `<a class="bt ouro" href="#ludi-${lingua}">Revisar ${P.devidos(lingua).length} palavras</a>` : ''}</div>
        </div>
        <div>
          <p class="grande" lang="la">${amostra('la', la)}</p>
          <p class="pequeno">Gn 1,1 — Vulgata Clementina</p>
          <p class="grande" lang="grc">${amostra('gr', gr)}</p>
          <p class="pequeno">Jo 1,1 — SBLGNT</p>
        </div>
      </div>
      <div class="fleuron">❦ ❦ ❦</div>
      <h3>O método natural</h3>
      <div class="gram">
        <p>Este curso segue o espírito do <b>método natural</b> (ou indutivo) de Hans H. Ørberg, autor de <i>Lingua Latina per se illustrata</i> (1955): o sentido de cada palavra nova deve poder ser deduzido do contexto, de imagens, de opostos (<i>lūx ≠ tenebrae</i>) e de palavras já conhecidas. Por isso as notas da margem estão em latim e em grego, e as perguntas de compreensão também.</p>
        <p>A diferença é que aqui os textos não foram escritos para o curso: são os próprios textos bíblicos, escolhidos do mais simples ao mais complexo. O Gênesis e a Primeira Carta de João repetem muito; as narrativas de Lucas pedem mais. A tradução portuguesa fica escondida e só aparece quando você pede.</p>
        <p><b>Como estudar:</b> (1) leia o capítulo em voz alta, tentando entender; (2) consulte a margem; (3) clique nas palavras que resistirem; (4) responda às perguntas; (5) leia a gramática; (6) faça o <i>pēnsum</i> e, nos dias seguintes, os cartões de revisão.</p>
      </div>
      <h3>Codex Latinus</h3>
      <div class="capitula">${C.caps('la').map(c => cartaoCap('la', c)).join('')}</div>
      <h3>Codex Graecus</h3>
      <div class="capitula">${C.caps('gr').map(c => cartaoCap('gr', c)).join('')}</div>
    </article>`;
  }
  const cartaoCap = (l, c) => `<a href="#${l}-${c.id}"><div class="cn">${c.n}${P.dados.lidos[l + '-' + c.id] ? ' ✓' : ''}</div><div class="ct" lang="${lang(l)}">${esc(c.titulo)}</div><div class="cr">${esc(c.ref)} · ${esc(c.sub)}</div></a>`;

  /* ---------- capítulo ---------- */
  function paginaCapitulo(c) {
    const l = lingua;
    const caps = C.caps(l), k = caps.indexOf(c);
    const ant = caps[k - 1], prox = caps[k + 1];
    const temTexto = !!c.trecho;
    const temSyn = temTexto && C.paralelo(l, c.trecho, SC.TEXTOS[l][c.trecho][0].v);
    mesa.innerHTML = `<article class="folio" id="folio">
      <div class="rubrica">${l === 'la' ? 'Capitulum' : 'Κεφάλαιον'} ${c.n} · ${esc(c.ref)}</div>
      <h2 class="titulo" lang="${lang(l)}">${esc(c.titulo)}</h2>
      <p class="sub">${esc(c.sub)}</p>
      <div class="intro">${c.intro}</div>
      ${temTexto ? `<div class="controles" role="toolbar" aria-label="Opções de leitura">
        <button class="bt" id="btOuvir">▶ Ouvir</button>
        ${l === 'la' ? `<button class="bt" data-op="macra" aria-pressed="${opc.macra}" title="Mostrar as vogais longas (ā, ē, ī, ō, ū)">Quantidades</button>` : `<button class="bt" data-op="translit" aria-pressed="${opc.translit}" title="Transliteração em letras latinas">Transliteração</button>`}
        <button class="bt" data-op="inter" aria-pressed="${opc.inter}" title="Significado e análise sob cada palavra">Interlinear</button>
        <button class="bt" data-op="trad" aria-pressed="${opc.trad}" title="Tradução literal de estudo">Tradução</button>
        ${temSyn ? `<button class="bt" data-op="syn" aria-pressed="${opc.syn}" title="Ver o mesmo versículo na outra língua">${l === 'la' ? 'Grego ao lado' : 'Latim ao lado'}</button>` : ''}
      </div>
      <div class="textus-wrap"><aside class="margo margo-esq" aria-hidden="true"></aside><div class="textus" lang="${lang(l)}" id="textus"></div><aside class="margo margo-dir" aria-hidden="true"></aside></div>` : ''}
      ${c.quaest.length ? `<h3>${l === 'la' ? 'Quaestiōnēs' : 'Ἐρωτήσεις'}</h3><p class="pequeno">Responda na própria língua, olhando o texto.</p><div id="quaest"></div>` : ''}
      <h3>${l === 'la' ? 'Grammatica' : 'Γραμματική'}</h3>
      <div class="gram" id="gramCap">${c.gram.map(g => `<h4>${esc(g.t)}</h4>${C.expandir(g.h)}`).join('')}</div>
      ${temTexto ? `<h3>Pēnsum</h3><p class="pequeno">Exercícios com as palavras deste capítulo.</p><div class="controles"><button class="bt" data-pensum="terminacoes">Terminações</button><button class="bt" data-pensum="morfologia">Análise</button><button class="bt" data-pensum="ordo">Ordem das palavras</button><button class="bt" data-pensum="par">Pares</button></div><div id="pensum" class="arena"></div>` : `<h3>Exercício</h3><div class="controles"><button class="bt primario" data-pensum="litterae">Treinar o alfabeto</button></div><div id="pensum" class="arena"></div>`}
      <div class="controles" style="margin-top:28px"><button class="bt ouro" id="btLido">${P.dados.lidos[l + '-' + c.id] ? '✓ Lido' : 'Legī! Marcar como lido'}</button></div>
      <div class="nav-cap">${ant ? `<a class="bt" href="#${l}-${ant.id}">← ${esc(ant.titulo)}</a>` : '<span></span>'}${prox ? `<a class="bt primario" href="#${l}-${prox.id}">${esc(prox.titulo)} →</a>` : ''}</div>
    </article>`;
    if (temTexto) desenharTexto(c);
    document.querySelectorAll('[data-op]').forEach(b => b.onclick = () => { const k2 = b.dataset.op; opc[k2] = !opc[k2]; P.pref(k2, opc[k2]); b.setAttribute('aria-pressed', opc[k2]); desenharTexto(c); });
    if ($('#btOuvir')) $('#btOuvir').onclick = () => ouvir(c);
    if (c.quaest.length) desenharQuaest(c);
    document.querySelectorAll('[data-pensum]').forEach(b => b.onclick = () => {
      document.querySelectorAll('[data-pensum]').forEach(x => x.setAttribute('aria-pressed', x === b));
      J.iniciar(b.dataset.pensum, $('#pensum'), { lingua: l, caps: [c.id], rodadas: 5, compacto: true, aoFim: (a, t) => { if (a / t >= 0.6) { P.marcar('pensum', l + '-' + c.id); } } });
    });
    $('#btLido').onclick = () => { P.marcar('lidos', l + '-' + c.id); P.ganhar(10); C.lemasDe(l, [c.id]).forEach(x => P.adicionar(l, x)); $('#btLido').textContent = '✓ Lido'; indice(l + '-' + c.id); aviso('Capítulo lido. Suas palavras foram para os cartões de revisão.'); };
    document.querySelectorAll('#gramCap [data-letra]').forEach(b => b.onclick = () => F.falar(b.dataset.letra, 'gr') || aviso('Este aparelho não tem voz grega instalada.'));
  }

  function desenharTexto(c) {
    const l = lingua;
    const el = $('#textus'); if (!el) return;
    const idx = C.indice(l);
    const versos = C.versos(l, c);
    const conhecidas = new Set(P.conhecidas(l));
    let html = '';
    const notas = [];
    versos.forEach((v, kv) => {
      html += `<span class="versus" id="v${v.v}" data-v="${v.v}"><span class="vn">${v.v}</span>`;
      v.toks.forEach((t, i) => {
        let txt = l === 'la' && opc.macra && t.macr ? t.macr : t.txt;
        const pr = idx.primeiro[t.lema];
        const primeira = pr && pr.cap === c.id && pr.v === v.v && pr.i === i;
        // como no método natural, a margem explica as palavras de conteúdo novas (não as partículas)
        const conteudo = t.lex && (l === 'la' ? ['n', 'a', 'v', 'adv', 'num'].includes(t.lex.p) : ['N', 'A', 'V', 'D'].includes(t.pos));
        const nova = primeira && conteudo && !!t.lex.m;
        if (nova) notas.push({ v: v.v, h: C.limpo(t), m: t.lex.m });
        let ini = '';
        if (kv === 0 && i === 0 && !opc.inter) { ini = `<span class="inicial" aria-hidden="true">${esc(txt[0])}</span>`; txt = txt.slice(1); }
        const cls = 'w' + (nova ? ' nova' : '') + (conhecidas.has(t.lema) ? ' conhecida' : '');
        if (opc.inter) {
          html += `<span class="${cls}" tabindex="0" data-v="${v.v}" data-i="${i}"><span>${esc(txt)}</span><span class="gl">${esc(C.glosaCurta(t.lex))}</span><span class="mf">${esc(C.morfCurta(t.cod))}</span></span> `;
        } else {
          html += `${ini}<span class="${cls}" tabindex="0" data-v="${v.v}" data-i="${i}">${esc(txt)}</span> `;
        }
      });
      html += '</span>';
      const extra = [];
      if (l === 'gr' && opc.translit) extra.push(`<span class="syn" lang="la-Latn" style="color:var(--tinta-suave)">${esc(v.toks.map(t => GR.translit(t.txt)).join(' '))}</span>`);
      if (opc.trad && c.trad[v.v]) extra.push(`<span class="trad">${esc(c.trad[v.v])}</span>`);
      if (c.notas && c.notas[v.v] && opc.trad) extra.push(`<span class="vnota">✠ ${esc(c.notas[v.v])}</span>`);
      if (opc.syn) { const p = C.paralelo(l, c.trecho, v.v); if (p) extra.push(`<span class="syn" lang="${lang(p.l)}">${esc(p.texto)}</span>`); }
      const ni = notas.filter(n => n.v === v.v);
      if (ni.length) extra.push(`<span class="nota-inline">${ni.map(n => `<b>${esc(n.h)}</b>: ${esc(n.m)}`).join(' · ')}</span>`);
      if (extra.length) html += extra.join('');
    });
    el.innerHTML = html;
    el.classList.toggle('inter', opc.inter);
    // notas marginais alinhadas ao versículo
    const esq = document.querySelector('.margo-esq'), dir = document.querySelector('.margo-dir');
    esq.innerHTML = ''; dir.innerHTML = '';
    requestAnimationFrame(() => {
      const ocup = { esq: 0, dir: 0 };
      const topoTexto = el.getBoundingClientRect().top;
      notas.forEach((n, k) => {
        const lado = k % 2 ? 'dir' : 'esq';
        const alvo = el.querySelector(`.w.nova[data-v="${n.v}"]`) || el.querySelector(`#v${n.v}`);
        const y = Math.max(ocup[lado], alvo.getBoundingClientRect().top - topoTexto);
        const d = document.createElement('div');
        d.className = 'nota'; d.style.top = y + 'px';
        d.innerHTML = `<b lang="${lang(l)}">${esc(n.h)}</b> <span lang="${lang(l)}">${esc(n.m)}</span>`;
        (lado === 'esq' ? esq : dir).appendChild(d);
        ocup[lado] = y + d.offsetHeight + 6;
      });
    });
    el.onclick = e => { const w = e.target.closest('.w'); if (w) abrirGlossa(c, w); };
    el.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { const w = e.target.closest('.w'); if (w) { e.preventDefault(); abrirGlossa(c, w); } } };
  }

  function ouvir(c) {
    const l = lingua;
    const bt = $('#btOuvir');
    if (bt.dataset.tocando) { F.parar(); bt.dataset.tocando = ''; bt.textContent = '▶ Ouvir'; document.querySelectorAll('.fala-viva').forEach(x => x.classList.remove('fala-viva')); return; }
    if (!F.disponivel(l)) { aviso(l === 'la' ? 'Não há voz italiana ou latina neste aparelho.' : 'Não há voz grega neste aparelho.'); return; }
    const versos = C.versos(l, c);
    let k = 0;
    bt.dataset.tocando = 1; bt.textContent = '■ Parar';
    const prox = () => {
      document.querySelectorAll('.fala-viva').forEach(x => x.classList.remove('fala-viva'));
      if (k >= versos.length || !bt.dataset.tocando) { bt.dataset.tocando = ''; bt.textContent = '▶ Ouvir'; return; }
      const v = versos[k++];
      const el = document.getElementById('v' + v.v);
      if (el) { el.classList.add('fala-viva'); el.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
      F.falar(v.toks.map(t => t.txt).join(' '), l, { aoFim: prox });
    };
    prox();
  }

  function desenharQuaest(c) {
    const l = lingua;
    const el = $('#quaest');
    el.innerHTML = '';
    let certas = 0;
    c.quaest.forEach((q, n) => {
      const d = document.createElement('div'); d.className = 'quaestio';
      const ordem = q.op.map((_, i) => i).sort(() => Math.random() - 0.5);
      d.innerHTML = `<div class="q" lang="${lang(l)}">${n + 1}. ${esc(q.q)}</div><div class="opcoes">${ordem.map(i => `<button class="opcao" lang="${lang(l)}" data-i="${i}">${esc(q.op[i])}</button>`).join('')}</div><div class="retorno"></div>`;
      d.querySelectorAll('.opcao').forEach(b => b.onclick = () => {
        if (d.dataset.ok) return;
        const ok = +b.dataset.i === q.r;
        b.classList.add(ok ? 'certa' : 'errada');
        if (ok) {
          d.dataset.ok = 1; certas++; P.ganhar(d.dataset.errou ? 2 : 5);
          d.querySelector('.retorno').className = 'retorno ok'; d.querySelector('.retorno').textContent = l === 'la' ? 'Rēctē!' : 'Ὀρθῶς!';
          if (certas === c.quaest.length) { P.marcar('quaest', l + '-' + c.id); aviso(l === 'la' ? 'Optimē! Todas as perguntas respondidas.' : 'Καλῶς! Todas as perguntas respondidas.'); }
        } else { d.dataset.errou = 1; d.querySelector('.retorno').className = 'retorno nao'; d.querySelector('.retorno').textContent = 'Releia o versículo e tente outra vez.'; }
      });
      el.appendChild(d);
    });
  }

  /* ---------- glossa (verbete) ---------- */
  let selAtual = null;
  function abrirGlossa(c, w) {
    const l = lingua;
    const v = C.versos(l, c).find(x => x.v === +w.dataset.v);
    const t = v.toks[+w.dataset.i];
    if (selAtual) selAtual.classList.remove('sel');
    selAtual = w; w.classList.add('sel');
    const e = t.lex || { h: t.lema, pt: '' };
    const ocorr = C.indice(l).ocorr[t.lema] || [];
    const cartao = P.cartao(l, t.lema);
    const formaVista = C.limpo(t);
    glossa.innerHTML = `<button class="fechar" aria-label="Fechar">×</button>
      <div class="forma" lang="${lang(l)}">${esc(formaVista)} ${l === 'la' && t.macr && LA.tira(t.macr) !== t.macr ? `<small>${esc(t.macr.replace(/[.,:;?!]/g, ''))}</small>` : ''}${l === 'gr' ? ` <small>${esc(GR.translit(formaVista))}</small>` : ''}</div>
      <div class="cat">${esc(C.categoria(t))}</div>
      <div class="lemma" lang="${lang(l)}">${esc(e.h)}</div>
      ${t.cod && !/^-+$/.test(t.cod) ? `<div class="morf">${esc(C.morf(t))}${t.encl ? ` + enclítico <b>-${esc(t.encl)}</b> (${t.encl === 'que' ? '“e”' : t.encl === 'cum' ? '“com”' : ''})` : ''}</div>` : (t.encl ? `<div class="morf">+ enclítico -${esc(t.encl)}</div>` : '')}
      <div class="pt">${esc(e.pt)}</div>
      ${e.m ? `<div class="margo-g" lang="${lang(l)}">☞ ${esc(e.m)}</div>` : ''}
      ${e.n ? `<p class="nota-g">${esc(e.n)}</p>` : ''}
      <p class="pequeno">${ocorr.length} ${ocorr.length === 1 ? 'ocorrência' : 'ocorrências'} no curso${cartao ? ` · nos cartões (caixa ${cartao.b} de 5)` : ''}.</p>
      <div class="acoes">
        <button class="bt" data-g="ouvir">🔊 Ouvir</button>
        ${cartao ? '' : '<button class="bt" data-g="add">+ Cartões</button>'}
        ${(l === 'la' ? Object.keys(LA.formas(e)).length > 1 : Object.keys((SC.FORMAS_GR || {})[t.lema] || {}).length > 1) ? `<button class="bt" data-g="formas">${l === 'la' ? 'Todas as formas' : 'Formas no NT'}</button>` : ''}
        <button class="bt" data-g="conc">Concordância</button>
      </div><div class="extra"></div>`;
    glossa.hidden = false;
    posicionar(w);
    glossa.querySelector('.fechar').onclick = fecharGlossa;
    glossa.querySelector('[data-g=ouvir]').onclick = () => F.falar(formaVista, l) || aviso('Sem voz para esta língua neste aparelho.');
    const add = glossa.querySelector('[data-g=add]');
    if (add) add.onclick = () => { P.adicionar(l, t.lema); add.remove(); aviso('Palavra adicionada aos cartões.'); };
    const extra = glossa.querySelector('.extra');
    const btF = glossa.querySelector('[data-g=formas]');
    if (btF) btF.onclick = () => { extra.innerHTML = formasHtml(t); posicionar(w); };
    glossa.querySelector('[data-g=conc]').onclick = () => { extra.innerHTML = concordancia(l, t.lema, ocorr); posicionar(w); };
  }
  function formasHtml(t) {
    if (t.l === 'la') {
      const e = t.lex;
      if (!e || !Object.keys(LA.formas(e)).length) return '<p class="pequeno">Palavra invariável.</p>';
      if (e.p === 'v') return C.tabelaConj(t.lema, ['PAI', 'IAI', 'FAI', 'XAI']) + C.tabelaConj(t.lema, ['PAS', 'IAS', 'PPI']);
      return C.tabelaDecl(t.lema);
    }
    const Fm = (SC.FORMAS_GR || {})[t.lema] || {};
    const ls = Object.entries(Fm).sort((a, b) => a[0].localeCompare(b[0]));
    if (!ls.length) return '<p class="pequeno">Sem outras formas.</p>';
    return `<p class="pequeno">Formas atestadas em Mt, Mc, Lc, Jo e 1Jo (SBLGNT):</p><table class="par" lang="grc">${ls.map(([cod, f]) => `<tr><td>${esc(f)}</td><th>${esc(LA.descrever(cod) || '—')}</th></tr>`).join('')}</table>`;
  }
  function concordancia(l, lema, ocorr) {
    return `<div class="pequeno">${ocorr.slice(0, 40).map(t => {
      const c = C.cap(l, t.ref.cap);
      const v = C.versos(l, c).find(x => x.v === t.ref.v);
      const txt = v.toks.map((x, i) => i === t.ref.i ? `<b>${esc(x.txt)}</b>` : esc(x.txt)).join(' ');
      return `<p><a href="#${l}-${c.id}">${esc(c.ref.split(',')[0])},${t.ref.v}</a> <span lang="${lang(l)}">${txt}</span></p>`;
    }).join('')}</div>`;
  }
  function posicionar(w) {
    if (window.matchMedia('(max-width: 860px)').matches) { glossa.style.left = ''; glossa.style.top = ''; return; }
    const r = w.getBoundingClientRect(), g = glossa.getBoundingClientRect();
    let x = Math.min(window.innerWidth - g.width - 12, Math.max(12, r.left));
    let y = r.bottom + 10;
    if (y + g.height > window.innerHeight - 10) y = Math.max(10, r.top - g.height - 10);
    glossa.style.left = x + 'px'; glossa.style.top = y + 'px';
  }
  function fecharGlossa() { glossa.hidden = true; if (selAtual) selAtual.classList.remove('sel'); selAtual = null; }
  document.addEventListener('keydown', e => { if (e.key === 'Escape') fecharGlossa(); });
  document.addEventListener('pointerdown', e => { if (!glossa.hidden && !glossa.contains(e.target) && !e.target.closest('.w')) fecharGlossa(); });
  mesa.addEventListener('scroll', () => { if (!glossa.hidden && selAtual && !window.matchMedia('(max-width: 860px)').matches) posicionar(selAtual); });

  /* ---------- jogos ---------- */
  function paginaLudi() {
    const l = lingua;
    const caps = C.caps(l).filter(c => c.trecho);
    const lidos = caps.filter(c => P.dados.lidos[l + '-' + c.id]).map(c => c.id);
    mesa.innerHTML = `<article class="folio">
      <div class="rubrica">${NOME_LINGUA[l]}</div><h2 class="titulo">Lūdī</h2><p class="sub">Jogos para fixar o que você leu</p>
      <p><label>Capítulos: <select id="selCaps"><option value="lidos">${lidos.length ? `os que já li (${lidos.length})` : 'todos (nenhum marcado como lido)'}</option><option value="todos">todos</option>${caps.map(c => `<option value="${c.id}">${c.n}. ${esc(c.titulo)}</option>`).join('')}</select></label>
      <span class="pequeno">· ${P.devidos(l).length} cartões para revisar hoje</span></p>
      <div class="ludi">${Object.entries(J.LISTA).filter(([, j]) => !j.so || j.so === l).map(([k, j]) => `<button class="ludus" data-j="${k}"><span class="tl">${l === 'gr' ? j.gr : j.nome}</span><span>${j.desc}</span></button>`).join('')}</div>
      <div class="arena" id="arena"></div></article>`;
    const escopo = () => { const v = $('#selCaps').value; if (v === 'todos' || (v === 'lidos' && !lidos.length)) return null; if (v === 'lidos') return lidos; return [v]; };
    document.querySelectorAll('[data-j]').forEach(b => b.onclick = () => { J.iniciar(b.dataset.j, $('#arena'), { lingua: l, caps: escopo(), rodadas: 10 }); $('#arena').scrollIntoView({ behavior: 'smooth' }); });
  }

  /* ---------- vocabulário ---------- */
  function paginaVocab() {
    const l = lingua;
    const idx = C.indice(l);
    const lex = C.lex(l);
    const lemas = Object.keys(lex).filter(x => idx.freq[x]).sort((a, b) => idx.freq[b] - idx.freq[a]);
    mesa.innerHTML = `<article class="folio"><div class="rubrica">${NOME_LINGUA[l]}</div><h2 class="titulo">Vocabulārium</h2>
      <p class="sub">${lemas.length} palavras, das mais frequentes às mais raras</p>
      <p><input class="busca" id="busca" placeholder="Buscar em ${l === 'la' ? 'latim' : 'grego'} ou em português" aria-label="Buscar"></p>
      <div class="lista-vocab" id="lista"></div><div class="extra" id="vocabExtra"></div></article>`;
    const desenhar = (q = '') => {
      const nq = q.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
      const ok = x => !nq || (lex[x].h + ' ' + lex[x].pt + ' ' + x).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').includes(nq);
      $('#lista').innerHTML = lemas.filter(ok).map(x => {
        const c = P.cartao(l, x);
        return `<div class="item" data-l="${esc(x)}"><div class="lh" lang="${lang(l)}">${esc(lex[x].h)} ${c && c.b >= 3 ? '✓' : ''}</div><div class="lp">${esc(lex[x].pt)} · ${idx.freq[x]}×</div></div>`;
      }).join('');
      document.querySelectorAll('#lista .item').forEach(it => it.onclick = () => {
        const x = it.dataset.l; const pr = idx.primeiro[x];
        location.hash = `#${l}-${pr.cap}`;
        setTimeout(() => { const w = document.querySelector(`.w[data-v="${pr.v}"][data-i="${pr.i}"]`); if (w) { w.scrollIntoView({ block: 'center' }); abrirGlossa(C.cap(l, pr.cap), w); } }, 80);
      });
    };
    $('#busca').oninput = e => desenhar(e.target.value);
    desenhar();
  }

  /* ---------- gramática ---------- */
  function paginaGramm() {
    const l = lingua;
    let html;
    if (l === 'la') {
      html = `<h3>As cinco declinações</h3><p>Cada substantivo pertence a uma declinação, reconhecível pelo genitivo singular: <b>-ae</b> (1ª), <b>-ī</b> (2ª), <b>-is</b> (3ª), <b>-ūs</b> (4ª), <b>-ēī</b> (5ª). As formas abaixo são geradas a partir do léxico do curso e mostram as vogais longas.</p>
        <div class="tabelas">${['terra', 'dominus', 'verbum', 'lux', 'nomen', 'mare', 'spiritus', 'dies'].map(x => C.tabelaDecl(x)).join('')}</div>
        <h3>Adjetivos</h3><p>Os da 1ª e 2ª declinação (<i>bonus, -a, -um</i>) e os da 3ª (<i>omnis, -e</i>) concordam com o substantivo em gênero, número e caso.</p>${C.tabelaDecl('bonus')}${C.tabelaDecl('omnis')}
        <h3>Pronomes</h3>${C.tabelaDecl('ego')}${C.tabelaDecl('tu')}${C.tabelaDecl('is')}${C.tabelaDecl('hic')}${C.tabelaDecl('ille')}${C.tabelaDecl('qui')}
        <h3>As conjugações</h3><p>Quatro modelos regulares — <i>creāre</i> (1ª), <i>vidēre</i> (2ª), <i>dīcere</i> (3ª), <i>venīre</i> (4ª) — e os irregulares <i>esse</i>, <i>īre</i>, <i>ferre</i>, <i>fierī</i>.</p>
        ${['creo', 'video', 'dico', 'facio', 'venio'].map(x => C.tabelaConj(x, ['PAI', 'IAI', 'FAI', 'XAI', 'PAS', 'IAS'])).join('')}
        <h4>A voz passiva</h4>${C.tabelaConj('voco', ['PPI', 'IPI', 'FPI', 'PPS'])}
        <h4>Verbos irregulares</h4>${['sum', 'eo', 'fero', 'fio'].map(x => C.tabelaConj(x, ['PAI', 'IAI', 'FAI', 'XAI', 'PAS'])).join('')}
        <h4>Particípio presente</h4>${C.tabelaDecl('vivo', 'ptc')}`;
    } else {
      html = `<h3>O alfabeto</h3>${C.tabelaGr('alfabeto')}
        <h3>O artigo</h3>${C.tabelaGr('artigo')}
        <h3>As declinações</h3><p>2ª declinação (λόγος), 1ª declinação (ἀρχή, δόξα) e 3ª declinação (φῶς, σάρξ, ὄνομα).</p>${C.tabelaGr('logos')}${C.tabelaGr('arche')}${C.tabelaGr('phos')}
        <h3>Pronomes pessoais</h3>${C.tabelaGr('pronomes')}
        <h3>O verbo εἰμί</h3>${C.tabelaGr('eimi')}
        <h3>O verbo λύω (modelo regular)</h3>${C.tabelaGr('luo')}
        <p class="pequeno">Para ver as formas que cada palavra realmente tem nos Evangelhos e em 1Jo, abra o verbete e toque em “Formas no NT”.</p>`;
    }
    mesa.innerHTML = `<article class="folio"><div class="rubrica">${NOME_LINGUA[l]}</div><h2 class="titulo">Grammatica</h2><p class="sub">Tabelas de flexão para consulta</p><div class="gram" style="max-width:none">${html}</div></article>`;
    document.querySelectorAll('[data-letra]').forEach(b => b.onclick = () => F.falar(b.dataset.letra, 'gr') || aviso('Este aparelho não tem voz grega instalada.'));
  }

  /* ---------- pronúncia ---------- */
  function paginaPron() {
    const l = lingua;
    const html = l === 'la' ? `
      <p>O latim tem duas pronúncias de uso corrente. A <b>eclesiástica</b> (ou italiana) é a da liturgia e do canto, e a que você ouve no botão ▶. A <b>clássica restaurada</b> reconstrói a pronúncia da Roma do séc. I a.C., a partir de gramáticos antigos, de transcrições em grego e da métrica.</p>
      <div class="scroll"><table class="par"><tr><th>escrita</th><th>eclesiástica</th><th>clássica</th><th>exemplo</th></tr>
        <tr><td>c antes de e, i, ae, oe</td><td>tch</td><td>k</td><td lang="la">caelum, Cicerō</td></tr>
        <tr><td>g antes de e, i</td><td>dj</td><td>g (de “gato”)</td><td lang="la">genus</td></tr>
        <tr><td>ae, oe (æ, œ)</td><td>é</td><td>ai, oi</td><td lang="la">tenebræ, cœpit</td></tr>
        <tr><td>v</td><td>v</td><td>u (como o w inglês)</td><td lang="la">vīta, verbum</td></tr>
        <tr><td>ti + vogal</td><td>tsi</td><td>ti</td><td lang="la">congregātiō</td></tr>
        <tr><td>gn</td><td>nh</td><td>ngn</td><td lang="la">rēgnum, Agnus</td></tr>
        <tr><td>h</td><td>mudo</td><td>aspirado, fraco</td><td lang="la">homō, hodiē</td></tr>
        <tr><td>sc antes de e, i</td><td>ch</td><td>sk</td><td lang="la">dēscendere</td></tr></table></div>
      <h3>Quantidade e acento</h3><p>As vogais podem ser longas (ā, ē, ī, ō, ū) ou breves. A quantidade decide o acento: em palavras de mais de duas sílabas, acentua-se a penúltima se for longa (<i>creā́vit</i>), senão a antepenúltima (<i>dóminus</i>). Ative <b>Quantidades</b> nos capítulos para ver as vogais longas.</p>
      <h3>A grafia da Vulgata Clementina</h3><p>A edição usada (Colunga e Turrado, 1946) escreve <b>æ</b> e <b>œ</b> como ligaduras (<i>cælum, cœpit</i>), usa <b>j</b> para o i consonantal (<i>ejus, justitia</i>) e mantém algumas grafias medievais (<i>tentatio</i>, <i>adolescens</i>, <i>annulus</i>). Com <b>Quantidades</b> ligado, o texto passa à grafia clássica.</p>`
      : `
      <p>Três tradições disputam a leitura do grego bíblico:</p>
      <p><b>Erasmiana</b> — sistema escolar do Renascimento (Erasmo, 1528): cada letra, um som. É a base das transliterações deste curso.</p>
      <p><b>Moderna</b> — a dos gregos de hoje, usada também na liturgia ortodoxa: β = v, η = ι = υ = ει = οι = i, αι = e, φ = f. É a da voz sintética do botão ▶.</p>
      <p><b>Coiné reconstruído</b> — a pronúncia provável do séc. I d.C., já com várias mudanças da moderna (αι = e, ει = i, perda da aspiração inicial), mas com distinções que depois se perderam.</p>
      ${C.tabelaGr('alfabeto')}
      <h3>Ditongos</h3><div class="scroll"><table class="par"><tr><th>escrita</th><th>transliteração</th><th>erasmiana</th><th>moderna</th></tr>
        <tr><td lang="grc">αι</td><td>ai</td><td>ai</td><td>é</td></tr><tr><td lang="grc">ει</td><td>ei</td><td>ei</td><td>i</td></tr>
        <tr><td lang="grc">οι</td><td>oi</td><td>oi</td><td>i</td></tr><tr><td lang="grc">υι</td><td>ui</td><td>üi</td><td>i</td></tr>
        <tr><td lang="grc">αυ</td><td>au</td><td>au</td><td>av / af</td></tr><tr><td lang="grc">ευ</td><td>eu</td><td>eu</td><td>ev / ef</td></tr>
        <tr><td lang="grc">ου</td><td>ou</td><td>u</td><td>u</td></tr></table></div>`;
    mesa.innerHTML = `<article class="folio"><div class="rubrica">${NOME_LINGUA[l]}</div><h2 class="titulo">Pronūntiātiō</h2><p class="sub">Como ler em voz alta</p><div class="gram">${html}</div></article>`;
    document.querySelectorAll('[data-letra]').forEach(b => b.onclick = () => F.falar(b.dataset.letra, 'gr') || aviso('Este aparelho não tem voz grega instalada.'));
  }

  /* ---------- fontes ---------- */
  function paginaFontes() {
    mesa.innerHTML = `<article class="folio"><div class="rubrica">Colophon</div><h2 class="titulo">Fontēs</h2><p class="sub">De onde vem cada texto e cada dado</p><div class="gram">
      <h3>Textos</h3>
      <p><b>Vulgata Clementina</b> — <i>Biblia Sacra iuxta Vulgatam Clementinam</i>, ed. A. Colunga e L. Turrado (Madri, BAC, 1946), na transcrição do Clementine Vulgate Project distribuída pela CrossWire Bible Society (módulo VulgClementine). Domínio público. O Saltério é o Galicano, numerado como na Septuaginta.</p>
      <p><b>SBL Greek New Testament</b> (SBLGNT), ed. M. W. Holmes © 2010 Society of Biblical Literature e Logos Bible Software, sob licença Creative Commons Atribuição 4.0. Os sinais do aparato crítico (⸀ ⸂ ⸃) foram omitidos.</p>
      <p><b>MorphGNT</b> — lemas e análises morfológicas do grego: J. K. Tauber (ed.), <i>MorphGNT: SBLGNT Edition</i>, versão 6.12 (2017), doi:10.5281/zenodo.376200, sob licença CC BY-SA 3.0.</p>
      <h3>Feito para este curso</h3>
      <p>A <b>anotação morfológica do latim</b> (lema e análise de cada uma das 1.384 palavras) foi feita para este curso e conferida automaticamente: cada forma flexionada é gerada pelo motor de paradigmas do próprio aplicativo a partir do verbete e comparada com o texto. Os <b>léxicos</b> (glosas em português e notas marginais em latim e grego), as <b>traduções literais</b>, as <b>perguntas</b> e as <b>notas de gramática</b> também foram escritos para o curso. Esse material, junto com os dados derivados do MorphGNT, é distribuído sob CC BY-SA.</p>
      <h3>Referências citadas</h3>
      <p>H. H. Ørberg, <i>Lingua Latina per se illustrata</i> (1955), modelo do método natural. · E. C. Colwell, “A Definite Rule for the Use of the Article in the Greek New Testament”, <i>JBL</i> 52 (1933). · Orígenes, <i>Sobre a oração</i> 27,7, sobre ἐπιούσιος. · Erasmo, <i>De recta Latini Graecique sermonis pronuntiatione</i> (1528).</p>
      <h3>Tipografia</h3>
      <p>Cardo (D. J. Perry) e Uncial Antiqua (Astigmatic), via Google Fonts, sob a SIL Open Font License.</p></div></article>`;
  }

  /* ---------- início ---------- */
  rotear();
})();

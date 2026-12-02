/* Cāsūs: página para aprender de uma vez os casos e as declinações.
   Teoria curta, exemplos tirados do próprio corpus (com referência), quadro comparativo das cinco
   declinações gerado pelo motor morfológico, declinador com autoteste e exercícios com registro de acertos. */
window.SC = window.SC || {};

SC.CASUS = (() => {
  const C = SC.CORPUS, LA = SC.LA, P = SC.PROG;
  const esc = C.esc;
  const prim = f => (f ? String(f).split('|')[0] : '');
  const embaralhar = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const sorteio = a => a[Math.floor(Math.random() * a.length)];
  const normGr = s => s.normalize('NFD').replace(/[̀-ͯ͂̓ͅ]/g, '').toLowerCase().replace(/ς/g, 'σ').replace(/[^α-ω]/g, '');
  const normLa = s => LA.norm(s).replace(/[^a-z]/g, '');

  const NOMES = {
    la: { N: 'Nominātīvus', G: 'Genitīvus', D: 'Datīvus', A: 'Accūsātīvus', B: 'Ablātīvus', V: 'Vocātīvus' },
    gr: { N: 'Ὀνομαστική', G: 'Γενική', D: 'Δοτική', A: 'Αἰτιατική', V: 'Κλητική' },
  };
  const PT = { N: 'nominativo', G: 'genitivo', D: 'dativo', A: 'acusativo', B: 'ablativo', V: 'vocativo' };

  /* Exemplos escolhidos: [trecho, versículo, palavra, função]. A palavra é localizada no corpus em tempo de execução. */
  const TEORIA = {
    la: [
      { k: 'N', perg: 'Quem? O quê? (sujeito)', fun: ['sujeito do verbo', 'predicativo do sujeito, com esse, fierī, vocārī'],
        ex: [['gn1a', 1, 'Deus', 'sujeito de creāvit'], ['hier1', 6, 'monachus', 'predicativo: Hierōnymus monachus est'], ['hier2', 5, 'Baraninas', 'predicativo com vocātur']] },
      { k: 'G', perg: 'De quem? De quê?', fun: ['posse, pertença', 'especificação', 'genitivo objetivo: o objeto da ação contida num substantivo', 'partitivo: o todo de que se toma uma parte'],
        ex: [['hier1', 11, 'Hieronymi', 'posse: os livros de Jerônimo'], ['gn1b', 14, 'caeli', 'especificação: o firmamento do céu'], ['hier1', 13, 'Scripturarum', 'objetivo: ignorar as Escrituras'], ['hier1', 7, 'feminarum', 'o mosteiro das mulheres']] },
      { k: 'D', perg: 'A quem? Para quem?', fun: ['objeto indireto de dar, dizer, mostrar', 'com verbos como praeesse, ignōscere, benedīcere', 'com obviam e com adjetivos (similis, cārus…)', 'de posse: est mihi liber, “tenho um livro”'],
        ex: [['mart', 7, 'pauperi', 'objeto indireto de dedit'], ['hier3', 6, 'Hieronymo', 'a quem o leão mostra a pata'], ['gn1b', 16, 'diei', 'com praeesset'], ['hier4', 13, 'eis', 'com ignōvit'], ['hier3', 5, 'leoni', 'com obviam']] },
      { k: 'A', perg: 'O quê? Para onde? Por quanto tempo?', fun: ['objeto direto', 'direção, com ad e in', 'extensão no tempo e no espaço', 'sujeito do infinitivo'],
        ex: [['gn1a', 1, 'caelum', 'objeto de creāvit'], ['hier3', 2, 'monasterium', 'in + acusativo: para dentro'], ['mart', 2, 'portam', 'ad + acusativo: direção'], ['hier4', 9, 'dies', 'post multōs diēs: tempo']] },
      { k: 'B', perg: 'Onde? Quando? Com quê? De onde? Por quê? Como?', fun: ['lugar, com in e sub', 'tempo: quando', 'instrumento e meio', 'causa', 'modo', 'separação e origem, com ā, ē/ex, dē', 'companhia, com cum', 'agente da passiva, com ā/ab', 'ablativo absoluto'],
        ex: [['hier1', 9, 'cella', 'in + ablativo: onde'], ['hier2', 6, 'nocte', 'tempo: de noite'], ['mart', 3, 'frigore', 'causa: tremia de frio'], ['mart', 11, 'voce', 'modo: clārā vōce'], ['gn1a', 4, 'tenebris', 'separação: ā tenebrīs'], ['hier3', 1, 'fratribus', 'companhia: cum frātribus'], ['mart', 7, 'Gladio', 'ablativo absoluto: gladiō arreptō']] },
      { k: 'V', perg: 'Ó…! (chamamento)', fun: ['a pessoa a quem se fala'],
        ex: [['mt6', 9, 'Pater', 'Pater noster'], ['lc15', 18, 'Pater', 'Pater, peccāvī']] },
    ],
    gr: [
      { k: 'N', perg: 'Quem? O quê? (sujeito)', fun: ['sujeito', 'predicativo, com εἰμί e γίνομαι'],
        ex: [['jo1a', 1, 'λογος', 'sujeito: ὁ λόγος'], ['sim1', 7, 'αλιεις', 'predicativo: ἁλιεῖς εἰσιν']] },
      { k: 'G', perg: 'De quem? De onde?', fun: ['posse e especificação', 'separação e origem, com ἐκ, ἀπό, παρά', 'tempo dentro do qual (νυκτός, “de noite”)', 'com verbos como κρατέω, ἄρχω, ἀκούω'],
        ex: [['jo1a', 4, 'ανθρωπων', 'τὸ φῶς τῶν ἀνθρώπων'], ['sim2', 9, 'πλοιου', 'ἐκ τοῦ πλοίου: origem'], ['nic', 7, 'νυκτος', 'tempo: “de noite”'], ['sim3', 8, 'χειρος', 'com κρατήσας']] },
      { k: 'D', perg: 'A quem? Com quê? Onde? Quando?', fun: ['objeto indireto', 'instrumento e meio', 'lugar, com ἐν', 'tempo em que', 'posse (ἦσαν αὐτῷ, “ele tinha”)'],
        ex: [['jo1a', 1, 'αρχη', 'ἐν ἀρχῇ: tempo e lugar'], ['sim3', 4, 'αυτοις', 'objeto indireto de λέγει'], ['nic', 4, 'αυτω', 'dativo de posse'], ['ps22lxx', 5, 'ελαιω', 'ἐν ἐλαίῳ: instrumento']] },
      { k: 'A', perg: 'O quê? Para onde? Por quanto tempo?', fun: ['objeto direto', 'direção, com εἰς e πρός', 'extensão no tempo', 'sujeito do infinitivo'],
        ex: [['jo1a', 1, 'θεον', 'πρὸς τὸν θεόν'], ['sim2', 2, 'θαλασσαν', 'εἰς τὴν θάλασσαν: direção'], ['sim2', 5, 'νυκτα', 'ὅλην τὴν νύκτα: duração']] },
      { k: 'V', perg: 'Ó…!', fun: ['chamamento'],
        ex: [['mt6', 9, 'πατερ', 'Πάτερ ἡμῶν']] },
    ],
  };

  function acharEx(l, tr, v, palavra) {
    const c = C.caps(l).find(x => x.trecho === tr);
    if (!c) return null;
    const verso = C.versos(l, c).find(x => x.v === v);
    if (!verso) return null;
    const alvo = l === 'la' ? normLa(palavra) : normGr(palavra);
    const i = verso.toks.findIndex(t => (l === 'la' ? normLa(t.txt) : normGr(t.txt)) === alvo);
    if (i < 0) return null;
    return { c, verso, i };
  }
  const versoHtml = (l, verso, i) => verso.toks.map((t, k) => k === i ? `<b class="alvo">${esc(t.txt)}</b>` : esc(t.txt)).join(' ');
  const refCap = (l, c, v) => `<a href="#${l}-${c.id}">${esc(c.narr ? c.titulo + ' ' + v : c.ref.split(',')[0].replace(/ \(LXX\)$/, '') + ',' + v + (/LXX/.test(c.ref) ? ' LXX' : ''))}</a>`;

  /* ---------- quadro comparativo (latim) ---------- */
  const MODELOS = [['terra', '1ª'], ['dominus', '2ª'], ['liber', '2ª (-er)'], ['verbum', '2ª neutro'], ['homo', '3ª'], ['pars', '3ª (tema em -i)'], ['nomen', '3ª neutro'], ['fructus', '4ª'], ['dies', '5ª']];
  function tema(e) {
    const g = prim(e.f[1]);
    return e.d === 1 ? g.slice(0, -2) : e.d === 2 ? g.slice(0, -1) : e.d === 3 ? g.slice(0, -2) : e.d === 4 ? g.slice(0, -2) : g.slice(0, -2).replace(/[eē]$/, '');
  }
  function quadro() {
    const cols = MODELOS.map(([lema, nome]) => ({ lema, nome, e: SC.LEX_LA[lema] })).filter(x => x.e);
    const cel = (x, k) => {
      const g = x.e.g === 'c' ? 'M' : x.e.g.toUpperCase();
      const f = prim(LA.formas(x.e)['----' + k + g + '-']);
      const t = tema(x.e);
      return f && f.startsWith(t) && f.length > t.length ? `${esc(t)}<b>${esc(f.slice(t.length))}</b>` : esc(f || '—');
    };
    const linhas = num => 'NGDABV'.split('').map(c => `<tr><th>${PT[c]}</th>${cols.map(x => `<td>${cel(x, c + num)}</td>`).join('')}</tr>`).join('');
    return `<div class="scroll"><table class="par quadro"><tr><th></th>${cols.map(x => `<th>${x.nome}<br><small>${esc(x.e.h.split(' ')[0].replace(',', ''))}</small></th>`).join('')}</tr>
      <tr><th colspan="${cols.length + 1}" class="sep">singular</th></tr>${linhas('S')}
      <tr><th colspan="${cols.length + 1}" class="sep">plural</th></tr>${linhas('P')}</table></div>`;
  }

  /* ---------- maestria ---------- */
  function maestria(l) {
    const st = (P.dados.stats || {})['casus-' + l] || {};
    const ks = l === 'la' ? 'NGDABV' : 'NGDAV';
    return `<div class="maestria">${ks.split('').map(k => {
      const x = st[k] || { a: 0, t: 0 };
      const p = x.t ? Math.round(100 * x.a / x.t) : 0;
      return `<div class="barra" title="${x.a} de ${x.t} acertos"><span>${PT[k]}</span><div class="trilho"><div class="cheio" style="width:${p}%"></div></div><small>${x.t ? p + '%' : '—'}</small></div>`;
    }).join('')}</div>`;
  }

  /* ---------- exercícios ---------- */
  function tokensComCaso(l) {
    return C.tokensDe(l).filter(({ t }) => t.cod && /[NGDABV]/.test(t.cod[4]) && t.lex && !(l === 'gr' && t.pos === 'RA'));
  }
  function exQualCaso(l, el, fim) {
    const todos = tokensComCaso(l);
    const ks = l === 'la' ? 'NGDABV' : 'NGDAV';
    let rodada = 0, acertos = 0;
    const prox = () => {
      if (rodada >= 10) { el.innerHTML = `<p class="resultado">${acertos} de 10. ${acertos >= 8 ? (l === 'la' ? 'Optimē!' : 'Καλῶς!') : 'Continue praticando: os casos se aprendem lendo.'}</p><button class="bt primario" data-de-novo>De novo</button>`; el.querySelector('[data-de-novo]').onclick = () => exQualCaso(l, el, fim); fim(); return; }
      rodada++;
      const { t, verso, cap } = sorteio(todos);
      const i = verso.toks.indexOf(t);
      const certo = t.cod[4];
      el.innerHTML = `<p class="pequeno">${rodada}/10 · ${refCap(l, cap, verso.v)}</p>
        <p class="frase" lang="${l === 'gr' ? 'grc' : 'la'}">${versoHtml(l, verso, i)}</p>
        <p>Em que caso está <b lang="${l === 'gr' ? 'grc' : 'la'}">${esc(C.limpo(t))}</b> nesta frase?</p>
        <div class="opcoes">${ks.split('').map(k => `<button class="bt" data-k="${k}">${PT[k]}</button>`).join('')}</div><div class="explic"></div>`;
      el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => {
        const ok = b.dataset.k === certo;
        if (ok) { acertos++; P.ganhar(2); }
        P.registrar('casus-' + l, certo, ok);
        el.querySelectorAll('[data-k]').forEach(x => { x.disabled = true; if (x.dataset.k === certo) x.classList.add('certo'); else if (x === b) x.classList.add('errado'); });
        const ant = verso.toks[i - 1];
        const prep = ant && ((l === 'la' && ant.lex && ant.lex.p === 'praep') || (l === 'gr' && ant.pos === 'P')) ? ` Repare na preposição <b>${esc(C.limpo(ant))}</b>, que pede este caso.` : '';
        el.querySelector('.explic').innerHTML = `<p>${ok ? '✓' : '✗'} <b>${esc(C.limpo(t))}</b>: ${esc(C.morf(t))}, de <i>${esc(t.lex.h)}</i>.${prep}${l === 'la' && /^(DP|BP)$/.test(t.cod[4] + t.cod[5]) ? ' No plural, dativo e ablativo têm sempre a mesma forma: quem decide é a frase.' : ''}</p><button class="bt primario">Próxima →</button>`;
        el.querySelector('.explic button').onclick = prox;
      });
    };
    prox();
  }
  function exForme(el, fim) {
    const nomes = Object.entries(SC.LEX_LA).filter(([k, e]) => e.p === 'n' && C.indice('la').ocorr[k] && Object.keys(LA.formas(e)).length >= 10);
    let rodada = 0, acertos = 0;
    const prox = () => {
      if (rodada >= 10) { el.innerHTML = `<p class="resultado">${acertos} de 10.</p><button class="bt primario" data-de-novo>De novo</button>`; el.querySelector('[data-de-novo]').onclick = () => exForme(el, fim); fim(); return; }
      rodada++;
      const [lema, e] = sorteio(nomes);
      const F = LA.formas(e);
      const chaves = Object.keys(F).filter(k => k[4] !== 'V');
      const k = sorteio(chaves);
      const certa = prim(F[k]);
      const outras = embaralhar([...new Set(Object.values(F).map(prim))].filter(f => LA.norm(f) !== LA.norm(certa))).slice(0, 3);
      const ops = embaralhar([certa, ...outras]);
      el.innerHTML = `<p class="pequeno">${rodada}/10</p><p><i lang="la">${esc(e.h)}</i> — ${esc(e.pt)}</p>
        <p>Qual é o <b>${PT[k[4]]} ${k[5] === 'S' ? 'singular' : 'plural'}</b>?</p>
        <div class="opcoes">${ops.map(f => `<button class="bt" lang="la" data-f="${esc(f)}">${esc(f)}</button>`).join('')}</div><div class="explic"></div>`;
      el.querySelectorAll('[data-f]').forEach(b => b.onclick = () => {
        const ok = b.dataset.f === certa;
        if (ok) { acertos++; P.ganhar(2); }
        P.registrar('casus-la', k[4], ok);
        el.querySelectorAll('[data-f]').forEach(x => { x.disabled = true; if (x.dataset.f === certa) x.classList.add('certo'); else if (x === b) x.classList.add('errado'); });
        el.querySelector('.explic').innerHTML = `${C.tabelaDecl(lema)}<button class="bt primario">Próxima →</button>`;
        el.querySelector('.explic button').onclick = prox;
      });
    };
    prox();
  }

  /* ---------- declinador ---------- */
  function declinador(el) {
    const nomes = Object.entries(SC.LEX_LA).filter(([, e]) => (e.p === 'n' || e.p === 'a' || e.p === 'pr') && Object.keys(LA.formas(e)).length > 3)
      .sort((a, b) => LA.norm(a[1].h).localeCompare(LA.norm(b[1].h)));
    el.innerHTML = `<div class="controles"><select id="selDecl" aria-label="Palavra">${nomes.map(([k, e]) => `<option value="${k}">${esc(e.h)}</option>`).join('')}</select>
      <button class="bt" id="btTeste" aria-pressed="false">Esconder as formas e testar-me</button><button class="bt" id="btAcaso">Ao acaso</button></div><div id="tabDecl"></div>`;
    const sel = el.querySelector('#selDecl'), tab = el.querySelector('#tabDecl'), bt = el.querySelector('#btTeste');
    sel.value = 'dominus';
    const desenhar = () => {
      tab.innerHTML = C.tabelaDecl(sel.value);
      if (bt.getAttribute('aria-pressed') === 'true') {
        tab.querySelectorAll('td.term').forEach(td => {
          const certo = td.textContent;
          if (!certo || certo === '—') return;
          td.dataset.certo = certo;
          td.innerHTML = `<input aria-label="forma" autocomplete="off" autocapitalize="off" spellcheck="false" lang="la">`;
        });
        tab.insertAdjacentHTML('beforeend', '<p class="pequeno">Escreva as formas; as vogais longas podem ficar sem mácron.</p><button class="bt primario" id="btConf">Conferir</button>');
        tab.querySelector('#btConf').onclick = () => {
          let a = 0, n = 0;
          tab.querySelectorAll('td[data-certo]').forEach(td => {
            const i = td.querySelector('input'); if (!i) return;
            n++;
            const ok = LA.norm(i.value.trim()) === LA.norm(td.dataset.certo);
            if (ok) a++;
            td.classList.toggle('certo', ok); td.classList.toggle('errado', !ok);
            if (!ok) td.title = td.dataset.certo;
          });
          tab.querySelectorAll('td.errado').forEach(td => td.insertAdjacentHTML('beforeend', `<small class="resposta">${esc(td.dataset.certo)}</small>`));
          if (a === n && n) P.ganhar(10);
          tab.querySelector('#btConf').replaceWith(Object.assign(document.createElement('p'), { className: 'resultado', textContent: `${a} de ${n} formas certas.` }));
        };
      }
    };
    sel.onchange = desenhar;
    bt.onclick = () => { bt.setAttribute('aria-pressed', bt.getAttribute('aria-pressed') !== 'true'); desenhar(); };
    el.querySelector('#btAcaso').onclick = () => { sel.value = sorteio(nomes)[0]; desenhar(); };
    desenhar();
  }

  /* ---------- página ---------- */
  function pagina(l, mesa) {
    const T = TEORIA[l];
    const cartoes = T.map(x => {
      const exs = x.ex.map(([tr, v, p, f]) => { const r = acharEx(l, tr, v, p); return r ? `<li><span lang="${l === 'gr' ? 'grc' : 'la'}">${versoHtml(l, r.verso, r.i)}</span> <span class="pequeno">— ${esc(f)} (${refCap(l, r.c, v)})</span></li>` : ''; }).join('');
      return `<section class="caso"><h4><span class="nome-caso" lang="${l === 'gr' ? 'grc' : 'la'}">${NOMES[l][x.k]}</span> · ${PT[x.k]} <small>${esc(x.perg)}</small></h4>
        <ul class="funcoes">${x.fun.map(f => `<li>${esc(f)}</li>`).join('')}</ul><ul class="exemplos">${exs}</ul></section>`;
    }).join('');
    const intro = l === 'la'
      ? `<p>Em português, quem faz e quem sofre a ação se reconhece pela <b>ordem</b> das palavras e pelas <b>preposições</b> (“o cão morde o homem”, “dei o livro <i>ao</i> irmão”). O latim diz isso com a <b>terminação</b>: <i>Deus terram creāvit</i> = <i>terram creāvit Deus</i>. Cada função tem a sua forma, e cada uma dessas formas é um <b>caso</b>. São seis: nominativo, genitivo, dativo, acusativo, ablativo e vocativo. Há ainda resquícios de um sétimo, o locativo (<i>Rōmae</i>, “em Roma”; <i>domī</i>, “em casa”; <i>humī</i>, “no chão”).</p>
        <p>Os substantivos se agrupam em <b>cinco declinações</b>, cinco jogos de terminações, que se reconhecem pelo <b>genitivo singular</b>: <i>-ae</i> (1ª), <i>-ī</i> (2ª), <i>-is</i> (3ª), <i>-ūs</i> (4ª), <i>-ēī</i> (5ª). Por isso os dicionários dão sempre o nominativo e o genitivo: <i>lūx, lūcis</i>.</p>
        <p>O caminho para dominá-los é o mesmo do resto do curso: <b>ver cada caso funcionando</b> em frases que você já leu, depois comparar as terminações e, por fim, exercitar até ficar automático. Cada resposta dos exercícios alimenta as barras de domínio abaixo.</p>`
      : `<p>O grego tem <b>cinco casos</b>: nominativo, genitivo, dativo, acusativo e vocativo. Não tem ablativo. O que o latim diz com o ablativo, o grego reparte entre o <b>genitivo</b> (separação, origem: ἐκ τοῦ πλοίου, “do barco”) e o <b>dativo</b> (instrumento, lugar, tempo: ἐν ἀρχῇ, ἐν ἐλαίῳ).</p>
        <p>A grande ajuda é o <b>artigo</b>, que muda de forma em cada caso e quase sempre acompanha o nome: τοῦ, τῆς, τῶν são genitivos; τῷ, τῇ, τοῖς, ταῖς, dativos; τόν, τήν, τούς, τάς, acusativos.</p>`;
    mesa.innerHTML = `<article class="folio"><div class="rubrica">${l === 'la' ? 'Latīna' : 'Ἑλληνική'}</div><h2 class="titulo">${l === 'la' ? 'Cāsūs' : 'Πτώσεις'}</h2><p class="sub">Os casos e as declinações, de uma vez por todas</p>
      <div class="gram">${intro}</div>
      <h3>Domínio</h3>${maestria(l)}
      <h3>${l === 'la' ? 'Os seis casos' : 'Os cinco casos'} no texto</h3><p class="pequeno">Exemplos tirados dos capítulos do curso; clique na referência para ler o contexto.</p>
      <div class="casos">${cartoes}</div>
      ${l === 'la' ? `<h3>As cinco declinações num só quadro</h3><p class="pequeno">Formas geradas pelo motor morfológico do curso. Em negrito, a terminação depois do tema.</p>${quadro()}
      <h3>Regularidades que poupam memória</h3><div class="gram"><ul>
        <li><b>Neutros:</b> o nominativo, o acusativo e o vocativo são sempre iguais; no plural terminam em <b>-a</b> (<i>verba, nōmina, maria</i>).</li>
        <li><b>Dativo e ablativo plural</b> são sempre iguais: <i>-īs</i> (1ª e 2ª) ou <i>-ibus</i> (3ª, 4ª e 5ª, <i>-ēbus</i>). Quem decide é a frase.</li>
        <li><b>Acusativo singular</b> termina em <b>-m</b> (<i>-am, -um, -em, -um, -em</i>) e o <b>plural</b> masculino e feminino em <b>-s</b> (<i>-ās, -ōs, -ēs, -ūs, -ēs</i>).</li>
        <li><b>Genitivo plural:</b> <i>-ārum, -ōrum, -ērum</i> (1ª, 2ª, 5ª) e <i>-um</i> (3ª e 4ª; <i>-ium</i> nos temas em -i).</li>
        <li><b>Vocativo</b> = nominativo, exceto na 2ª em <i>-us</i>: <i>Domine</i>; e em <i>-ius</i>: <i>fīlī</i>.</li>
        <li>Na 1ª declinação, só a <b>quantidade</b> distingue o nominativo <i>terra</i> do ablativo <i>terrā</i>. Ligue <b>Quantidades</b> nos capítulos.</li>
      </ul></div>
      <h3>Declīnātor</h3><p class="pequeno">Escolha qualquer substantivo, adjetivo ou pronome do curso e veja (ou adivinhe) todas as formas.</p><div id="declinador"></div>`
      : `<h3>O artigo, chave dos casos</h3>${C.tabelaGr('artigo')}<h3>As três declinações</h3>${C.tabelaGr('logos')}${C.tabelaGr('arche')}${C.tabelaGr('phos')}`}
      <h3>Exercitātiōnēs</h3><div class="controles"><button class="bt" data-ex="caso">Qual é o caso?</button>${l === 'la' ? '<button class="bt" data-ex="forme">Forme a palavra</button>' : ''}</div><div id="arenaCasus" class="arena"></div>
    </article>`;
    if (l === 'la') declinador(mesa.querySelector('#declinador'));
    const arena = mesa.querySelector('#arenaCasus');
    const atualizar = () => { const m = mesa.querySelector('.maestria'); if (m) m.outerHTML = maestria(l); };
    mesa.querySelectorAll('[data-ex]').forEach(b => b.onclick = () => {
      mesa.querySelectorAll('[data-ex]').forEach(x => x.setAttribute('aria-pressed', x === b));
      if (b.dataset.ex === 'caso') exQualCaso(l, arena, atualizar); else exForme(arena, atualizar);
    });
  }

  // Verificação usada nos testes: todos os exemplos escolhidos existem no corpus?
  const conferirExemplos = () => ['la', 'gr'].flatMap(l => TEORIA[l].flatMap(x => x.ex.filter(([tr, v, p]) => !acharEx(l, tr, v, p)).map(e => l + ':' + e.join(' '))));
  return { pagina, conferirExemplos };
})();

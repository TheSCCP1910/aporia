/* Aprender: aulas guiadas (com objetivos verificados automaticamente), dicas que aparecem
   no momento certo e um glossário. */
window.PV = window.PV || {};

PV.L = (() => {
  const T = PV.T, M = PV.M;

  const notas = (score, si = 0) => (score.pautas[si] ? score.pautas[si].eventos : []).filter(e => e.p.length && !e.div);
  const total = (score, si = 0) => (score.pautas[si] ? score.pautas[si].eventos.reduce((a, e) => a + (e.div ? 0 : e.d), 0) : 0);
  function temSequencia(score, seq) { // seq: lista de [s, deltaDia]
    const ns = notas(score);
    for (let i = 0; i + seq.length <= ns.length; i++) {
      let ok = true;
      for (let k = 0; k < seq.length; k++) {
        const p = ns[i + k].p[0], p0 = ns[i].p[0];
        if (p.s !== seq[k][0] || T.dia(p) - T.dia(p0) !== seq[k][1] || p.a !== 0) { ok = false; break; }
      }
      if (ok) return true;
    }
    return false;
  }

  const AULAS = [
    {
      id: 'altura', estilo: 'melodia', titulo: 'Grave e agudo',
      resumo: 'A pauta é um mapa da altura do som.',
      texto: `<p>A <b>pauta</b> (ou pentagrama) tem <b>5 linhas</b> e <b>4 espaços</b>. Cada linha e cada espaço é um degrau de altura: quanto <b>mais alto</b> na pauta, mais <b>agudo</b> o som; quanto mais baixo, mais <b>grave</b>.</p>
      <p>Passe o mouse sobre a pauta: aparece uma nota-fantasma com o nome dela. Clique para escrevê-la e ouvi-la.</p>
      <p class="pequeno">Acima e abaixo da pauta, as <b>linhas suplementares</b> (pequenos traços) prolongam o mapa para notas mais extremas.</p>`,
      objetivo: 'Escreva pelo menos 3 notas: uma grave, uma média e uma aguda, separadas por mais de uma oitava ao todo.',
      ok: s => { const ns = notas(s); if (ns.length < 3) return false; const ds = ns.map(e => T.dia(e.p[0])); return Math.max(...ds) - Math.min(...ds) >= 7; },
      parabens: 'Você percorreu mais de uma <b>oitava</b> — a distância entre duas notas de mesmo nome, em que a frequência dobra.',
    },
    {
      id: 'nomes', estilo: 'melodia', titulo: 'O nome das notas',
      resumo: 'Dó, Ré, Mi, Fá, Sol, Lá, Si — e de onde vêm esses nomes.',
      texto: `<p>Na <b>clave de Sol</b>, a espiral do símbolo envolve a 2ª linha (contando de baixo): ali está o <b>Sol</b>. A partir dele, cada linha e espaço segue a ordem <b>Dó Ré Mi Fá Sol Lá Si</b>, que recomeça a cada oitava.</p>
      <p>O <b>Dó central</b> fica numa linha suplementar logo abaixo da pauta.</p>
      <p class="citacao">Os nomes vêm do hino a São João Batista <i>Ut queant laxis</i>: Guido d’Arezzo (c. 991–após 1033) notou que cada verso começa um degrau acima — <b>UT</b> queant laxis, <b>RE</b>sonare fibris, <b>MI</b>ra gestorum, <b>FA</b>muli tuorum, <b>SOL</b>ve polluti, <b>LA</b>bii reatum — e usou essas sílabas para ensinar os cantores. O “Si” (de <b>S</b>ancte <b>I</b>ohannes) foi acrescentado depois, e o “Ut” virou “Dó” no séc. XVII. O hino está em <i>Abrir → Exemplos</i>.</p>`,
      objetivo: 'Escreva, em ordem, Dó Ré Mi Fá Sol (subindo, a partir de qualquer Dó).',
      ok: s => temSequencia(s, [[0, 0], [1, 1], [2, 2], [3, 3], [4, 4]]),
      parabens: 'Você escreveu os cinco primeiros graus da escala: um <b>pentacorde</b>.',
    },
    {
      id: 'duracao', estilo: 'melodia', titulo: 'Quanto dura o som',
      resumo: 'Semibreve, mínima, semínima: as figuras.',
      texto: `<p>A <b>forma</b> da nota (a <b>figura</b>) diz quanto ela dura. Cada figura vale metade da anterior:</p>
      <p><b>Semibreve</b> (oca, sem haste) = 2 mínimas = 4 semínimas.<br><b>Mínima</b> (oca, com haste) = 2 semínimas.<br><b>Semínima</b> (cheia, com haste) = 1 tempo no compasso 4/4.</p>
      <p>Escolha a figura na barra de ferramentas <i>antes</i> de clicar na pauta — ou selecione uma nota já escrita e troque a figura dela.</p>`,
      objetivo: 'Use pelo menos uma semibreve, uma mínima e uma semínima.',
      ok: s => { const d = new Set(notas(s).map(e => e.d)); return d.has(16) && d.has(8) && d.has(4); },
      parabens: 'Repare que a altura (onde a nota está) e a duração (qual figura) são independentes: são dois parâmetros do som.',
    },
    {
      id: 'compasso', estilo: 'melodia', titulo: 'O compasso',
      resumo: 'Como a música se organiza em pulsos.',
      texto: `<p>A música tem uma <b>pulsação</b>, como um coração. Os pulsos se agrupam em <b>compassos</b>, separados por <b>barras</b> verticais.</p>
      <p>A <b>fórmula de compasso</b> 4/4 diz: <b>4</b> tempos por compasso, e cada tempo vale uma semínima (o <b>4</b> de baixo). O primeiro tempo é o <b>forte</b>.</p>
      <p>A Pauta Viva desenha as barras sozinha. Se uma nota não cabe no fim de um compasso, ela é dividida e as partes são unidas por uma <b>ligadura</b>: ouve-se um som só. Ligue o metrônomo (⏱) para sentir os tempos.</p>`,
      objetivo: 'Complete 3 compassos de 4/4 (12 tempos).',
      ok: s => s.time && total(s) >= 3 * T.ticksCompasso(s.time),
      parabens: 'Em <b>Peça</b>, experimente trocar a fórmula para 3/4 — o compasso da valsa e do minueto — e veja as barras se reorganizarem.',
    },
    {
      id: 'pausa', estilo: 'melodia', titulo: 'O silêncio também é música',
      resumo: 'As pausas.',
      texto: `<p>Cada figura tem uma <b>pausa</b> de mesma duração: um silêncio medido. A pausa de semínima parece um raio; a de semibreve é um retângulo pendurado na 4ª linha; a de mínima, um retângulo apoiado na 3ª.</p>
      <p>Ative o botão <b>𝄽 Pausa</b> (ou tecle <kbd>0</kbd>) e clique na pauta.</p>`,
      objetivo: 'Coloque pelo menos uma pausa entre as notas.',
      ok: s => s.pautas[0].eventos.some((e, i, a) => !e.p.length && !e.div && a.slice(0, i).some(x => x.p.length) && a.slice(i + 1).some(x => x.p.length)),
      parabens: 'O silêncio dá forma à frase, como a respiração na fala.',
    },
    {
      id: 'colcheias', estilo: 'melodia', titulo: 'Dividindo o tempo',
      resumo: 'Colcheias e a barra que as une.',
      texto: `<p>A <b>colcheia</b> vale meio tempo (metade da semínima) e tem uma bandeirinha. Quando há várias seguidas, as bandeirinhas viram uma <b>barra</b> (ou feixe) que as agrupa <b>por tempo</b> — assim os olhos encontram a pulsação.</p>
      <p>A <b>semicolcheia</b> vale ¼ de tempo e tem duas barras.</p>`,
      objetivo: 'Escreva 4 colcheias seguidas.',
      ok: s => { const ev = s.pautas[0].eventos; for (let i = 0; i + 4 <= ev.length; i++) if (ev.slice(i, i + 4).every(e => e.d === 2 && e.p.length)) return true; return false; },
      parabens: 'Quatro colcheias = dois tempos. A barra mostra os dois grupos de dois.',
    },
    {
      id: 'escala', estilo: 'melodia', titulo: 'A escala maior',
      resumo: 'Tons e semitons.',
      texto: `<p>Uma <b>escala</b> é uma sequência ordenada de notas. A escala de <b>Dó maior</b> usa só as teclas brancas: Dó Ré Mi Fá Sol Lá Si Dó.</p>
      <p>Os degraus não são todos iguais: entre <b>Mi–Fá</b> e <b>Si–Dó</b> há só um <b>semitom</b> (não existe tecla preta entre elas); os demais são <b>tons</b> (dois semitons). O padrão da escala maior é <b>T T S T T T S</b>.</p>`,
      objetivo: 'Escreva a escala de Dó maior subindo, de um Dó ao Dó seguinte.',
      ok: s => temSequencia(s, [[0, 0], [1, 1], [2, 2], [3, 3], [4, 4], [5, 5], [6, 6], [0, 7]]),
      parabens: 'Observe o teclado: os semitons Mi–Fá e Si–Dó são as teclas brancas vizinhas sem preta no meio.',
    },
    {
      id: 'acidentes', estilo: 'melodia', titulo: 'Sustenidos e bemóis',
      resumo: 'As teclas pretas.',
      texto: `<p>O <b>sustenido</b> (♯) sobe a nota um semitom; o <b>bemol</b> (♭) desce um semitom; o <b>bequadro</b> (♮) cancela os dois. O acidente vale até o fim do compasso.</p>
      <p>Selecione uma nota e clique em ♯ ou ♭ (ou clique numa tecla preta do teclado).</p>
      <p class="pequeno">No piano, Fá♯ e Sol♭ são a mesma tecla (<b>enarmonia</b>), graças ao temperamento igual. Na afinação <b>pitagórica</b> medieval, elas diferem pela coma pitagórica (≈ 23,5 cents) — troque a afinação em <i>Peça</i> e confira as frequências na aba <i>Nota</i>.</p>`,
      objetivo: 'Use pelo menos um sustenido ou um bemol.',
      ok: s => notas(s).some(e => e.p.some(p => p.a !== T.alteracaoArmadura(s.key.fifths, p.s))),
      parabens: 'Com os acidentes você tem as 12 notas da escala cromática.',
    },
    {
      id: 'frase', estilo: 'melodia', titulo: 'Sua primeira melodia',
      resumo: 'Frase, tônica e cadência.',
      texto: `<p>Numa tonalidade maior, a <b>tônica</b> (em Dó maior, o próprio Dó) soa como “casa”. Uma melodia costuma sair de casa, passear e <b>voltar</b> — esse pouso final é a <b>cadência</b>.</p>
      <p>Dica: frases de 4 compassos soam naturais. Termine com uma nota longa na tônica.</p>`,
      objetivo: 'Escreva ao menos 4 compassos completos terminando num Dó longo (mínima ou mais).',
      ok: s => { const ns = notas(s); if (!ns.length || !s.time) return false; const u = s.pautas[0].eventos[s.pautas[0].eventos.length - 1]; return total(s) >= 4 * T.ticksCompasso(s.time) && u.p.length && u.p[0].s === T.tonica(s.key).s && u.d >= 8; },
      parabens: 'Isso é uma frase completa! Toque-a e repare na sensação de conclusão do final.',
    },
    {
      id: 'harmonia', estilo: 'piano', titulo: 'Acordes e acompanhamento',
      resumo: 'Tríades e funções harmônicas.',
      texto: `<p>Um <b>acorde</b> são três ou mais notas soando juntas. A <b>tríade</b> empilha terças sobre uma fundamental: Dó–Mi–Sol é o acorde de Dó maior (I).</p>
      <p>Os acordes têm <b>funções</b>: <span class="funcao T">T</span> tônica (repouso), <span class="funcao S">S</span> subdominante (afastamento) e <span class="funcao D">D</span> dominante (tensão que pede a tônica). A sequência V → I é a <b>cadência perfeita</b>.</p>
      <p>Escreva uma melodia na mão direita e abra a aba <b>Harmonia</b>: o assistente sugere acordes e escreve a mão esquerda.</p>`,
      objetivo: 'Escolha acordes para pelo menos 2 compassos e escreva o acompanhamento na mão esquerda.',
      ok: s => Object.keys(s.harmonia || {}).length >= 2 && s.pautas[1] && notas(s, 1).length > 0,
      parabens: 'Experimente outros padrões de acompanhamento: o mesmo acorde muda de caráter conforme o ritmo.',
    },
    {
      id: 'gregoriano', estilo: 'gregoriano', titulo: 'Canto gregoriano',
      resumo: 'Modos, neumas e a palavra cantada.',
      texto: `<p>O <b>canto gregoriano</b> é a monodia litúrgica latina da Igreja do Ocidente: uma só linha melódica, sem acompanhamento, com <b>ritmo livre</b> que nasce do texto.</p>
      <p>Escreve-se num <b>tetragrama</b> (4 linhas) com notas quadradas. A clave de Dó (ou de Fá) mostra qual linha é o Dó (ou o Fá). Várias notas na mesma sílaba formam um <b>neuma</b>; muitas notas numa sílaba, um <b>melisma</b>.</p>
      <p>Cada <b>modo</b> tem uma <b>finalis</b> (nota de repouso, faixa vermelha) e uma <b>dominante</b> ou tenor (nota de recitação, faixa azul).</p>
      <p>Comece pela aba <b>Letra</b>: escreva um texto latino, separe as sílabas e clique em <i>Criar recitação</i>. Depois mova as notas e enriqueça algumas sílabas com melismas.</p>`,
      objetivo: 'Escreva um canto com letra (6+ sílabas), pelo menos um melisma, terminando na finalis com a divisio finalis (‖).',
      ok: s => { const ev = s.pautas[0].eventos; const ns = ev.filter(e => e.p.length && !e.div); if (ns.length < 6) return false; const u = ev[ev.length - 1]; const ultNota = ns[ns.length - 1]; const md = T.modoAlturas(s.modo || 1); const fin = (md.finalis + (s.transposicao || 0)) % 7; return M.silabas(s.pautas[0].letra).length >= 6 && ns.some(e => e.m) && u && u.div === 'finalis' && T.dia(ultNota.p[0]) % 7 === fin; },
      parabens: 'Ouça como a melodia repousa na finalis. Troque o modo e escute o novo caráter — os medievais atribuíam um <i>ethos</i> a cada modo.',
    },
    {
      id: 'aria', estilo: 'opera', titulo: 'Uma ária de ópera',
      resumo: 'Voz, palavra e orquestra.',
      texto: `<p>Na ópera, a <b>ária</b> é o momento em que a ação para e a personagem expressa um afeto em melodia ampla; o <b>recitativo</b>, mais próximo da fala, faz a ação avançar.</p>
      <p>Escreva a melodia do soprano, dê-lhe uma letra (aba <b>Letra</b>) — a voz sintetizada canta as vogais! — e peça à aba <b>Harmonia</b> que escreva a orquestra.</p>
      <p class="pequeno">Prolongar uma vogal sobre várias notas (melisma) é típico do <i>bel canto</i>: selecione a nota e marque “mesma sílaba”.</p>`,
      objetivo: 'Soprano com letra (6+ sílabas), ao menos 2 compassos, e orquestra escrita.',
      ok: s => M.silabas(s.pautas[0].letra).length >= 6 && s.time && total(s) >= 2 * T.ticksCompasso(s.time) && (notas(s, 1).length + notas(s, 2).length) > 0,
      parabens: 'Bravo! Experimente a afinação, o andamento e o espaço (teatro, igreja) em <b>Peça</b>.',
    },
  ];

  /* -------- dicas contextuais (cada uma aparece uma vez) -------- */
  const DICAS = {
    inicio: 'Clique em qualquer lugar da pauta para escrever uma nota. <b>Mais alto = mais agudo.</b> Passe o mouse para ver o nome antes de clicar.',
    primeiraNota: n => `Você escreveu um <b>${n}</b>! Cada linha e cada espaço é uma nota diferente. Escreva outras e toque ▶.`,
    suplementar: 'Essa nota está fora das 5 linhas: os tracinhos são <b>linhas suplementares</b>, que estendem a pauta.',
    compassoCompleto: 'Compasso completo! A <b>barra</b> separa os compassos; em 4/4 cabem 4 semínimas (ou o equivalente).',
    ligadura: 'A nota não coube no fim do compasso: foi dividida e ligada por uma <b>ligadura</b>. Ouve-se um som só, com a duração total.',
    acidente: '♯ sobe meio tom, ♭ desce meio tom. O acidente vale até o fim do compasso; o ♮ (bequadro) o cancela.',
    pausa: 'Uma <b>pausa</b>: silêncio com duração exata. Cada figura tem a sua pausa.',
    acorde: 'Um <b>acorde</b>: notas no mesmo instante, empilhadas na mesma haste.',
    selecao: 'Nota selecionada: arraste para cima/baixo, use as setas <kbd>↑</kbd> <kbd>↓</kbd>, troque a figura ou apague com <kbd>Delete</kbd>. A aba <b>Nota</b> explica tudo sobre ela.',
    gregoriano: 'Bem-vindo ao <b>canto gregoriano</b>: 4 linhas, notas quadradas e ritmo livre. A faixa vermelha é a <b>finalis</b> do modo; a azul, a <b>dominante</b>. As linhas coloridas seguem Guido d’Arezzo: Fá vermelho, Dó amarelo.',
    melisma: 'Clicar <i>dentro</i> de um neuma (logo depois de uma nota) acrescenta outra nota à <b>mesma sílaba</b>: um melisma.',
    letra: 'Para cantar com palavras, escreva a <b>letra</b> na aba Letra, com hífens entre as sílabas: <i>Ky-ri-e e-le-i-son</i>.',
    tecladoPreto: 'Tecla preta: é a nota vizinha com ♯ (ou ♭). Repare no acidente que apareceu na pauta.',
  };

  const GLOSSARIO = [
    ['Altura', 'Qualidade do som que o faz grave ou agudo; corresponde à frequência fundamental da vibração (em hertz).'],
    ['Andamento', 'Velocidade da pulsação, em batidas por minuto (BPM). O metrônomo de Mälzel (1815) popularizou essa medida.'],
    ['Acorde', 'Três ou mais alturas simultâneas. A tríade é formada por fundamental, terça e quinta.'],
    ['Armadura de clave', 'Sustenidos ou bemóis no início de cada pauta, que valem para toda a peça e indicam a tonalidade.'],
    ['Ária', 'Peça vocal solista, de melodia ampla e expressão de um afeto, em ópera, oratório ou cantata.'],
    ['Barra de compasso', 'Linha vertical que separa os compassos. A barra dupla final encerra a peça.'],
    ['Cadência', 'Fórmula de conclusão de uma frase. A cadência perfeita (autêntica) vai da dominante (V) à tônica (I).'],
    ['Clave', 'Sinal no início da pauta que fixa o nome de uma linha e, por consequência, de todas as outras: Sol (2ª linha), Fá (4ª linha), Dó (linha variável).'],
    ['Compasso', 'Agrupamento regular de tempos; a fórmula de compasso (ex.: 3/4) indica quantos tempos e qual figura vale um tempo.'],
    ['Consonância e dissonância', 'Na teoria clássica, uníssono, oitava e quinta são consonâncias perfeitas; terças e sextas, imperfeitas; segundas, sétimas e o trítono, dissonâncias. A quarta é consonante, mas tratada como dissonância sobre o baixo no contraponto.'],
    ['Divisio', 'No gregoriano, traço vertical que marca as respirações: minima (quarto de barra), minor (meia barra), maior (barra inteira) e finalis (barra dupla).'],
    ['Dominante', 'Na tonalidade, o 5º grau e o acorde sobre ele, de função tensiva. Nos modos gregorianos, a nota de recitação (tenor) de cada modo.'],
    ['Escala', 'Sucessão ordenada de alturas dentro de uma oitava. A maior segue o padrão tom-tom-semitom-tom-tom-tom-semitom.'],
    ['Figura', 'Sinal que representa a duração relativa: semibreve, mínima, semínima, colcheia, semicolcheia… Cada uma vale metade da anterior.'],
    ['Finalis', 'Nota de repouso final de um modo eclesiástico: Ré (protus), Mi (deuterus), Fá (tritus) ou Sol (tetrardus).'],
    ['Intervalo', 'Distância entre duas alturas, medida em graus (segunda, terça…) e qualificada (maior, menor, justa, aumentada, diminuta).'],
    ['Ligadura de prolongamento', 'Curva que une duas notas de mesma altura, somando suas durações num só som.'],
    ['Melisma', 'Várias notas cantadas sobre uma única sílaba. Opõe-se ao canto silábico (uma nota por sílaba).'],
    ['Modo eclesiástico', 'Cada uma das oito escalas do canto medieval (octoechos), definidas pela finalis, pela dominante e pelo âmbito. Os autênticos (I, III, V, VII) sobem da finalis; os plagais (II, IV, VI, VIII) descem uma quarta abaixo dela. Os nomes gregos (dórico, frígio…) foram aplicados tardiamente, no tratado anônimo <i>Alia musica</i> (séc. IX–X), e não coincidem com as harmonias da Grécia antiga.'],
    ['Monodia e polifonia', 'Monodia: uma só linha melódica (como o gregoriano). Polifonia: várias linhas independentes simultâneas (como o coral a 4 vozes).'],
    ['Neuma', 'Sinal da notação do canto que representa uma ou mais notas sobre uma sílaba: punctum (uma nota), pes ou podatus (duas, subindo), clivis (duas, descendo) etc.'],
    ['Oitava', 'Intervalo entre uma nota e a de mesmo nome seguinte; a frequência dobra (razão 2:1).'],
    ['Pauta (pentagrama)', 'Cinco linhas e quatro espaços onde se escrevem as notas. O gregoriano usa o tetragrama, de quatro linhas.'],
    ['Pausa', 'Sinal de silêncio com duração determinada; cada figura tem a sua.'],
    ['Ponto de aumento', 'Ponto à direita da nota que lhe acrescenta metade do valor: semínima pontuada = 1 tempo e meio.'],
    ['Semitom e tom', 'O semitom é o menor intervalo do sistema temperado (1/12 da oitava, 100 cents); o tom vale dois semitons.'],
    ['Solmização', 'Sistema de nomear as notas por sílabas (ut, re, mi, fa, sol, la), associado a Guido d’Arezzo e ao hino <i>Ut queant laxis</i>.'],
    ['Sustenido, bemol, bequadro', 'Acidentes: ♯ eleva um semitom, ♭ abaixa um semitom, ♮ anula a alteração.'],
    ['Temperamento', 'Ajuste das afinações das notas para acomodar os intervalos. O igual divide a oitava em 12 semitons idênticos; o pitagórico usa quintas puras 3:2; o mesotônico, terças puras 5:4.'],
    ['Tonalidade', 'Organização das alturas em torno de uma tônica, num modo maior ou menor.'],
    ['Tônica', 'O 1º grau da escala e o acorde sobre ele: o ponto de repouso da tonalidade.'],
  ];

  const vistas = () => { try { return JSON.parse(localStorage.getItem('pv-dicas') || '{}'); } catch (e) { return {}; } };
  function jaVista(chave) { return !!vistas()[chave]; }
  function marcarVista(chave) { const v = vistas(); v[chave] = 1; try { localStorage.setItem('pv-dicas', JSON.stringify(v)); } catch (e) { /* armazenamento indisponível */ } }
  const feitas = () => { try { return JSON.parse(localStorage.getItem('pv-aulas') || '{}'); } catch (e) { return {}; } };
  function marcarFeita(id) { const f = feitas(); f[id] = 1; try { localStorage.setItem('pv-aulas', JSON.stringify(f)); } catch (e) { /* idem */ } }

  return { AULAS, DICAS, GLOSSARIO, jaVista, marcarVista, feitas, marcarFeita };
})();

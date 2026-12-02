/* Exemplos para ouvir, estudar e modificar. As fontes estão indicadas em cada um. */
window.PV = window.PV || {};

PV.X = (() => {
  const T = PV.T, M = PV.M;

  // "C4/4 D#4/2 [C4 E4 G4]/8 r/4" -> eventos (duração em semicolcheias; sufixo ~ = mesma sílaba)
  function seq(txt) {
    const res = [];
    const re = /(\[[^\]]+\]|r|[A-G][#b]?\d)\/(\d+)(~?)/g;
    let m;
    const alt = (p) => { const x = /^([A-G])([#b]?)(\d)$/.exec(p); return { s: 'CDEFGAB'.indexOf(x[1]), o: +x[3], a: x[2] === '#' ? 1 : x[2] === 'b' ? -1 : 0 }; };
    while ((m = re.exec(txt))) {
      const d = +m[2];
      if (m[1] === 'r') { res.push(M.pausa(d)); continue; }
      const ps = m[1].startsWith('[') ? m[1].slice(1, -1).trim().split(/\s+/).map(alt) : [alt(m[1])];
      const ev = M.nota(ps, d);
      if (m[3]) ev.m = true;
      res.push(ev);
    }
    return res;
  }

  const GABC = {
    // GregoBase id 2539, transcrição de Andrew Hinkley; Liber Usualis (1961), p. 1504 — 1ª estrofe.
    utQueant: `name:Ut queant laxis;
office-part:Hymnus;
mode:2;
book:Liber Usualis (1961), p. 1504 — transcrição GABC: GregoBase n.º 2539;
%%
(f3) UT(e) que(f')ant(h)
la(fg)xis(f.) (,)
re(f')so(f)ná(e')re(f) fi(g)bris(g.) (;)
Mi(g!hwi)ra(g) ge(f)stó(ge)rum(f.) (,)
fá(h')mu(i)li(j) tu(i)ó(hf)rum,(f.) (:)
Sol(iji)ve(hg) pol(h)lú(i)ti(f.) (,)
lá(j')bi(i)i(j) re(hi)á(j)tum,(j.) (,)
San(ih)cte(gf) Jo(e)án(g)nes.(f.) (::)`,
    // GregoBase id 2435, transcrição de Andrew Hinkley; Liber Usualis (1961), p. 279.
    salve: `name:Salve Regina (tom simples);
office-part:Antiphona;
mode:5;
book:Liber Usualis (1961), p. 279 — transcrição GABC: GregoBase n.º 2435;
%%
(c4) SAl(c)ve,(e) Re(g')gí(h)na,(g.) *() ma(h)ter(j') mi(i)se(h)ri(g)cór(h')di(g)ae :(g.) (;) Vi(j)ta,(g') dul(h)cé(ff)do,(d.) (;) et(e) spes(f) no(g')stra,(e) sal(e[ll:1]d)ve.(c.) (::) Ad(g) te(h) cla(i')má(j)mus,(g.) (;) éx(h)su(i)les,(j) fí(i')li(h)i(g') He(h)vae.(g.) (::) Ad(j) te(g') sus(h)pi(f')rá(d)mus,(e'_[oh:h]) (;) ge(e)mén(g')tes(h) et(j') flen(h)tes(g'_[oh:h]) (;) in(h) hac(g') la(f)cri(e')má(d)rum(e') val(d)le.(c.) (::) E(g){ia}(h') er(i)go,(j'_) Ad(g)vo(h')cá(j)ta(i') no(h)stra,(g.) (;) il(j)los(g') tu(h)os(f'_) mi(d)se(e')ri(f)cór(g')des(f) ó(h')cu(g)los(g'_[oh:h]) (\`) ad(f) nos(e') con(d)vér(e[ll:1]d)te.(c.) (::) Et(g) Je(hi)sum,(jj) be(i)ne(g')dí(h)ctum(g') fru(g)ctum(h') ven(j)tris(i') tu(h)i,(g.) (;) no(c)bis(g'_[oh:h]) post(h) hoc(j') ex(i)sí(h')li(g)um(e'_[oh:h]) os(f)tén(e[ll:1]d)de.(c.) (::) O(e!fwg) cle(ee)mens :(c.) (::) O(g!hwi/ji) pi(hg)a :(g.) (::) O(jjj//ghf'fd) dul(ef)cis(g'_[oh:h]) *(;) Vir(c)go(f') Ma(e)rí(dc)a.(c.) (::)`,
  };

  const EXEMPLOS = [
    {
      id: 'estrelinha', titulo: 'Brilha, brilha, estrelinha', estilo: 'melodia', nivel: 'Primeiros passos',
      fonte: 'Melodia tradicional francesa (“Ah! vous dirai-je, maman”, impressa em 1761), tema das 12 Variações K. 265 de Mozart.',
      criar() {
        const s = M.criar('melodia', this.titulo); s.tempo = 100;
        s.pautas[0].eventos = seq('C4/4 C4/4 G4/4 G4/4 A4/4 A4/4 G4/8 F4/4 F4/4 E4/4 E4/4 D4/4 D4/4 C4/8 G4/4 G4/4 F4/4 F4/4 E4/4 E4/4 D4/8 G4/4 G4/4 F4/4 F4/4 E4/4 E4/4 D4/8 C4/4 C4/4 G4/4 G4/4 A4/4 A4/4 G4/8 F4/4 F4/4 E4/4 E4/4 D4/4 D4/4 C4/8');
        return s;
      },
    },
    {
      id: 'ode', titulo: 'Ode à Alegria', estilo: 'opera', nivel: 'Voz e orquestra',
      fonte: 'L. van Beethoven, Sinfonia n.º 9, op. 125 (1824), 4º mov., tema (simplificado, sem a antecipação do c. 12); texto de F. Schiller, “An die Freude”. Orquestra escrita pelo assistente de harmonia.',
      criar() {
        const s = M.criar('opera', this.titulo); s.autor = 'L. van Beethoven (1770–1827)';
        s.key = { fifths: 2, mode: 'major' }; s.tempo = 104;
        s.pautas[0].eventos = seq('F#4/4 F#4/4 G4/4 A4/4 A4/4 G4/4 F#4/4 E4/4 D4/4 D4/4 E4/4 F#4/4 F#4/6 E4/2 E4/8 F#4/4 F#4/4 G4/4 A4/4 A4/4 G4/4 F#4/4 E4/4 D4/4 D4/4 E4/4 F#4/4 E4/6 D4/2 D4/8');
        s.pautas[0].letra = 'Freu-de, schö-ner Göt-ter-fun-ken, Toch-ter aus E-ly-si-um, wir be-tre-ten feu-er-trun-ken, Himm-li-sche, dein Hei-lig-tum!';
        s.harmonia = { 0: { grau: 0 }, 1: { grau: 4 }, 2: { grau: 0 }, 3: { grau: 4 }, 4: { grau: 0 }, 5: { grau: 4 }, 6: { grau: 0 }, 7: { grau: 0 } };
        s.pautas[1].eventos = PV.H.gerar(s, s.harmonia, 8, 'tempos', 'agudo');
        s.pautas[2].eventos = PV.H.gerar(s, s.harmonia, 8, 'bloco', 'grave');
        return s;
      },
    },
    {
      id: 'minueto', titulo: 'Minueto em Sol maior', estilo: 'piano', nivel: 'Piano',
      fonte: 'BWV Anh. 114, do Caderno de Anna Magdalena Bach (1725), hoje atribuído a Christian Petzold. Mão direita completa; mão esquerda simplificada (só os baixos).',
      criar() {
        const s = M.criar('piano', this.titulo); s.autor = 'Christian Petzold (1677–1733), atrib.';
        s.key = { fifths: 1, mode: 'major' }; s.time = [3, 4]; s.tempo = 116;
        const a = 'D5/4 G4/2 A4/2 B4/2 C5/2 D5/4 G4/4 G4/4 E5/4 C5/2 D5/2 E5/2 F#5/2 G5/4 G4/4 G4/4 C5/4 D5/2 C5/2 B4/2 A4/2 B4/4 C5/2 B4/2 A4/2 G4/2 ';
        s.pautas[0].eventos = seq(a + 'F#4/4 G4/2 A4/2 B4/2 G4/2 A4/12 ' + a + 'A4/4 B4/2 A4/2 G4/2 F#4/2 G4/12');
        const b = 'G3/12 B3/12 C4/12 B3/12 A3/12 G3/12 ';
        s.pautas[1].eventos = seq(b + 'D4/4 B3/4 G3/4 D3/12 ' + b + 'C4/4 D4/4 D3/4 G2/12');
        return s;
      },
    },
    {
      id: 'ut', titulo: 'Ut queant laxis', estilo: 'gregoriano', nivel: 'Canto gregoriano',
      fonte: 'Hino de Vésperas de São João Batista (texto atribuído a Paulo Diácono, séc. VIII). Guido d’Arezzo usou-o para ensinar as notas: cada verso começa um grau acima — ut, re, mi, fa, sol, la. Liber Usualis (1961), p. 1504; GABC do GregoBase (n.º 2539).',
      criar() { const s = PV.IO.importarGabc(GABC.utQueant); s.titulo = this.titulo; s.tempo = 132; return s; },
    },
    {
      id: 'salve', titulo: 'Salve Regina (tom simples)', estilo: 'gregoriano', nivel: 'Canto gregoriano',
      fonte: 'Antífona mariana, modo V, escrita na confinalis Dó (uma quinta acima do Fá, dispensando o Si bemol). Liber Usualis (1961), p. 279; GABC do GregoBase (n.º 2435).',
      criar() { const s = PV.IO.importarGabc(GABC.salve); s.titulo = this.titulo; s.transposicao = 4; s.tempo = 138; return s; },
    },
    {
      id: 'cadencia', titulo: 'Coral: cadência perfeita', estilo: 'coral', nivel: 'Harmonia a 4 vozes',
      fonte: 'Exemplo didático original: I–IV–V–I e vi–ii–V–I, com fundamental dobrada, sensível resolvendo na tônica e sem quintas ou oitavas paralelas.',
      criar() {
        const s = M.criar('coral', this.titulo); s.tempo = 66;
        s.pautas[0].eventos = seq('C5/8 C5/8 B4/8 C5/8 C5/8 D5/8 B4/8 C5/8');
        s.pautas[1].eventos = seq('E4/8 F4/8 D4/8 E4/8 E4/8 F4/8 D4/8 E4/8');
        s.pautas[2].eventos = seq('G3/8 A3/8 G3/8 G3/8 A3/8 A3/8 G3/8 G3/8');
        s.pautas[3].eventos = seq('C3/8 F2/8 G2/8 C3/8 A2/8 D3/8 G2/8 C3/8');
        s.pautas[0].letra = 'Lou-va-do se-ja o Se-nhor';
        return s;
      },
    },
    {
      id: 'aria', titulo: 'Canta, o mio cuore', estilo: 'opera', nivel: 'Ária',
      fonte: 'Ária-exemplo original, em Fá maior: melodia silábica com um pequeno melisma final, sinalefa (o‿mio) e cadência V7–I. Orquestra escrita pelo assistente de harmonia.',
      criar() {
        const s = M.criar('opera', this.titulo); s.autor = 'Exemplo da Pauta Viva';
        s.tempo = 66;
        s.pautas[0].eventos = seq('C5/8 A4/8 D5/8 Bb4/4 C5/4 F5/12 E5/4 D5/4 C5/4 Bb4/4 A4/4 G4/4 A4/2~ G4/2~ F4/8~');
        s.pautas[0].letra = 'Can-ta, can-ta, o_mio cuo-re, can-ta_il tuo do-lor.';
        s.harmonia = { 0: { grau: 0 }, 1: { grau: 3 }, 2: { grau: 0 }, 3: { grau: 4, setima: true }, 4: { grau: 0 } };
        s.pautas[1].eventos = PV.H.gerar(s, s.harmonia, 5, 'arpejo', 'agudo');
        s.pautas[2].eventos = PV.H.gerar(s, s.harmonia, 5, 'bloco', 'grave');
        return s;
      },
    },
  ];

  return { EXEMPLOS, seq, GABC };
})();

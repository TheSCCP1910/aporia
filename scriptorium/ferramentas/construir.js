#!/usr/bin/env node
/* Constrói js/dados/textos.js a partir das fontes e confere cada análise latina com o gerador de paradigmas.
   Uso: node ferramentas/construir.js   (sai com erro se alguma análise não conferir) */
const fs = require('fs');
const path = require('path');
global.window = global;
const raiz = path.resolve(__dirname, '..');
require(path.join(raiz, 'js/latim.js'));
require(path.join(raiz, 'js/dados/lexico_la.js'));
require(path.join(raiz, 'js/dados/lexico_gr.js'));
const LA = SC.LA;

const lat = JSON.parse(fs.readFileSync(path.join(__dirname, 'fontes/vulgata_clementina_trechos.json'), 'utf8'));
const grc = JSON.parse(fs.readFileSync(path.join(__dirname, 'fontes/sblgnt_morphgnt_trechos.json'), 'utf8'));
const formasGr = JSON.parse(fs.readFileSync(path.join(__dirname, 'fontes/formas_gr.json'), 'utf8'));

/* ---------- latim ---------- */
const anot = {};
const lerAnot = arq => fs.readFileSync(path.join(__dirname, arq), 'utf8').split('\n').forEach(l => {
  const m = /^@(\w+) (\d+): (.*)$/.exec(l.trim());
  if (m) anot[m[1] + ':' + m[2]] = m[3].trim().split(/\s+/);
  const t = /^=(\w+) (\d+): (.*)$/.exec(l.trim()); // narrativas do curso: texto na mesma fonte
  if (t) (lat[t[1]] = lat[t[1]] || []).push({ v: +t[2], t: t[3].trim() });
});
lerAnot('anotacoes_la.txt');
lerAnot('originais_la.txt');

const ENCL = ['que', 'cum', 'ne', 've'];
const erros = [];
let conferidas = 0, invariaveis = 0;
const usados = new Set();
const saidaLa = {};
for (const [trecho, vs] of Object.entries(lat)) {
  saidaLa[trecho] = vs.map(({ v, t }) => {
    const palavras = t.split(/\s+/).filter(Boolean);
    const an = anot[trecho + ':' + v];
    if (!an) { erros.push(`${trecho} ${v}: sem anotação`); return { v, w: palavras.map(p => [p]) }; }
    if (an.length !== palavras.length) erros.push(`${trecho} ${v}: ${palavras.length} palavras × ${an.length} análises\n   ${palavras.join(' ')}\n   ${an.join(' ')}`);
    const w = palavras.map((pal, i) => {
      const a = an[i] || '';
      const [lemaAb, encl] = a.split('+');
      const [lema, ab] = lemaAb.split(':');
      const e = SC.LEX_LA[lema];
      usados.add(lema);
      const limpo = pal.replace(/[.,:;?!()]/g, '');
      if (!e) { erros.push(`${trecho} ${v}: lema desconhecido “${lema}” (${pal})`); return [pal, lema, '']; }
      let cod = '';
      try { cod = ab ? LA.codigo(ab, e) : ''; } catch (err) { erros.push(`${trecho} ${v}: ${err.message}`); }
      let base = limpo;
      if (encl) {
        if (!ENCL.includes(encl) || !LA.norm(limpo).endsWith(encl)) erros.push(`${trecho} ${v}: enclítico ${encl} não confere com ${pal}`);
        base = limpo.slice(0, limpo.length - encl.length);
      }
      let macr = '';
      const temFormas = Object.keys(LA.formas(e)).length > 0;
      if (temFormas && cod) {
        const r = LA.confere(e, cod, base);
        if (r === null) erros.push(`${trecho} ${v}: ${lema} não tem a forma ${cod} (${ab}) — token ${pal}`);
        else if (r === false) erros.push(`${trecho} ${v}: ${pal} ≠ ${lema} ${ab} = ${LA.formas(e)[cod] || '?'}`);
        else { macr = r; conferidas++; }
      } else {
        invariaveis++;
        if (LA.norm(e.h.split(/[ ,(]/)[0]) !== LA.norm(base) && e.p !== 'np' && !e.h.includes(base.toLowerCase())) {
          // invariáveis: o verbete deve conter a forma (ex.: "ā, ab")
          const formasH = e.h.toLowerCase().split(/[ ,()]+/).map(LA.norm);
          if (!formasH.includes(LA.norm(base))) erros.push(`${trecho} ${v}: ${pal} não confere com o verbete ${e.h}`);
        }
        if (!macr) macr = e.h.split(/[ ,(]/)[0].toLowerCase() === LA.norm(base) ? '' : '';
      }
      // forma com quantidades: recoloca maiúscula, enclítico e pontuação
      let comMacr = macr || (temFormas ? '' : (e.h.split(/[ ,(]/).find(x => LA.norm(x) === LA.norm(base)) || ''));
      if (comMacr) {
        if (/^[A-ZÆŒ]/.test(limpo)) comMacr = comMacr[0].toUpperCase() + comMacr.slice(1);
        if (encl) comMacr += encl;
        comMacr = pal.replace(limpo, comMacr);
      }
      return [pal, lema + (encl ? '+' + encl : ''), cod, comMacr];
    });
    return { v, w };
  });
}
const naoUsados = Object.keys(SC.LEX_LA).filter(k => !usados.has(k));

/* ---------- grego ---------- */
const faltamGr = new Set();
const saidaGr = {};
const MARCAS = /[⸀⸁⸂⸃⸄⸅]/g;
for (const [trecho, vs] of Object.entries(grc)) {
  saidaGr[trecho] = vs.map(({ v, w }) => ({
    v, w: w.map(([texto, palavra, lema, pos, parse]) => {
      if (!SC.LEX_GR[lema]) faltamGr.add(lema);
      return [texto.replace(MARCAS, ''), lema, pos, parse];
    }),
  }));
}
// Septuaginta (Rahlfs, com análise do lxx-morph revista) e narrativas do curso (conferidas com o NT e a LXX)
for (const arq of ['lxx_trechos.json', 'originais_gr.json']) {
  const d = JSON.parse(fs.readFileSync(path.join(__dirname, 'fontes', arq), 'utf8'));
  for (const [trecho, vs] of Object.entries(d)) {
    saidaGr[trecho] = vs.map(({ v, w }) => ({
      v, w: w.map(t => { if (!SC.LEX_GR[t[1]]) faltamGr.add(t[1]); return t.slice(0, arq === 'originais_gr.json' ? 5 : 4); }),
    }));
  }
}
// inventário de formas gregas atestadas (tabelas e jogos): NT e, na falta, Gênesis grego; só lemas do léxico
const invGr = {};
for (const l of Object.keys(formasGr)) invGr[l] = formasGr[l];

console.log(`Latim: ${conferidas} formas conferidas com o gerador, ${invariaveis} invariáveis; ${Object.keys(SC.LEX_LA).length} lemas (${naoUsados.length} não usados: ${naoUsados.join(', ')})`);
console.log(`Grego: ${Object.keys(SC.LEX_GR).length} lemas no léxico; faltam ${faltamGr.size}${faltamGr.size ? ': ' + [...faltamGr].join(' ') : ''}`);
if (erros.length) { console.error(erros.length + ' problemas:\n' + erros.join('\n')); }
const js = `/* Gerado por ferramentas/construir.js. Não edite à mão.
   Latim: Vulgata Clementina (domínio público), anotação morfológica própria conferida por gerador de paradigmas.
   Grego: SBLGNT (CC BY 4.0, Society of Biblical Literature e Logos), com lemas e análises do MorphGNT
   (J. K. Tauber, CC BY-SA 3.0). Estes dados derivados são distribuídos sob CC BY-SA. */
window.SC = window.SC || {};
SC.TEXTOS = ${JSON.stringify({ la: saidaLa, gr: saidaGr })};
SC.FORMAS_GR = ${JSON.stringify(invGr)};
`;
fs.writeFileSync(path.join(raiz, 'js/dados/textos.js'), js);
console.log(`js/dados/textos.js: ${(js.length / 1024).toFixed(0)} KB`);
if (erros.length || faltamGr.size) process.exit(1);

/* Grego: transliteração acadêmica (padrão do SBL Handbook), normalização e nomes das classes de palavras. */
window.SC = window.SC || {};

SC.GR = (() => {
  const MAPA = { α: 'a', β: 'b', γ: 'g', δ: 'd', ε: 'e', ζ: 'z', η: 'ē', θ: 'th', ι: 'i', κ: 'k', λ: 'l', μ: 'm', ν: 'n', ξ: 'x', ο: 'o', π: 'p', ρ: 'r', σ: 's', ς: 's', τ: 't', υ: 'y', φ: 'ph', χ: 'ch', ψ: 'ps', ω: 'ō' };
  const VOGAIS = 'αεηιουω';

  // Decompõe a palavra em letras com seus diacríticos.
  function letras(palavra) {
    const res = [];
    for (const ch of palavra.normalize('NFD')) {
      const cp = ch.codePointAt(0);
      if (cp >= 0x300 && cp <= 0x36f) {
        const l = res[res.length - 1];
        if (!l) continue;
        if (cp === 0x314) l.aspero = true;
        else if (cp === 0x345) l.sub = true;
        else if (cp === 0x308) l.trema = true;
        continue;
      }
      const min = ch.toLowerCase();
      if (MAPA[min] === undefined) { res.push({ b: ch, outro: true }); continue; }
      res.push({ b: min, mai: ch !== min });
    }
    return res;
  }

  function translit(palavra) {
    const L = letras(palavra);
    let out = '';
    for (let i = 0; i < L.length; i++) {
      const l = L[i];
      if (l.outro) { out += l.b; continue; }
      const prox = L[i + 1];
      let t = MAPA[l.b];
      const ditongo = prox && !prox.outro && !prox.trema && ((('αεηο'.includes(l.b)) && prox.b === 'υ') || ('αεου'.includes(l.b) && prox.b === 'ι'));
      if (l.b === 'γ' && prox && 'γκξχ'.includes(prox.b)) t = 'n';
      if (l.b === 'υ' && ((i > 0 && 'αεηο'.includes(L[i - 1].b) && !l.trema) || (prox && prox.b === 'ι'))) t = 'u';
      if (l.sub) t += { α: '̨', η: '̧', ω: '̧' }[l.b] || 'i';
      const aspero = l.aspero || (ditongo && prox.aspero);
      if (aspero) t = l.b === 'ρ' ? 'rh' : 'h' + t;
      if (ditongo) {
        let t2 = prox.b === 'υ' ? 'u' : 'i';
        t += t2; i++;
      }
      if (l.mai) t = t[0].toUpperCase() + t.slice(1);
      out += t;
    }
    return out.normalize('NFC');
  }
  const tiraAcentos = s => s.normalize('NFD').replace(/[̀́͂̓̔̈ͅ]/g, '').normalize('NFC').toLowerCase();
  const POS = { A: 'adjetivo', C: 'conjunção', D: 'advérbio', I: 'interjeição', N: 'substantivo', P: 'preposição', RA: 'artigo', RD: 'pronome demonstrativo', RI: 'pronome interrogativo/indefinido', RP: 'pronome pessoal', RR: 'pronome relativo', V: 'verbo', X: 'partícula' };
  return { translit, tiraAcentos, POS };
})();
if (typeof module !== 'undefined') module.exports = SC.GR;

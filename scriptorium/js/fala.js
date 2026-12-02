/* Leitura em voz alta pela síntese de fala do aparelho.
   Latim: voz italiana (aproxima a pronúncia eclesiástica). Grego: voz grega (pronúncia moderna). */
window.SC = window.SC || {};

SC.FALA = (() => {
  const s = typeof window !== 'undefined' ? window.speechSynthesis : null;
  let vozes = [];
  const carregar = () => { vozes = s ? s.getVoices() : []; };
  if (s) { carregar(); s.onvoiceschanged = carregar; }
  const LINGUA = { la: ['it', 'la', 'es'], gr: ['el'] };
  function voz(lingua) {
    for (const pref of LINGUA[lingua]) {
      const v = vozes.find(x => x.lang && x.lang.toLowerCase().startsWith(pref));
      if (v) return v;
    }
    return null;
  }
  const disponivel = lingua => !!(s && voz(lingua));
  // Ajustes de grafia para a voz: æ, œ > e (pronúncia eclesiástica); j > i.
  const preparar = (t, lingua) => lingua === 'la' ? t.replace(/[æœ]/g, 'e').replace(/[ÆŒ]/g, 'E').replace(/j/g, 'i').replace(/J/g, 'I') : t;
  function falar(texto, lingua, { taxa = 0.85, aoFim, aoPalavra } = {}) {
    if (!s) return false;
    const v = voz(lingua);
    if (!v) return false;
    s.cancel();
    const u = new SpeechSynthesisUtterance(preparar(texto, lingua));
    u.voice = v; u.lang = v.lang; u.rate = taxa;
    if (aoFim) u.onend = aoFim;
    if (aoPalavra) u.onboundary = e => { if (e.name === 'word' || e.name === undefined) aoPalavra(e.charIndex); };
    s.speak(u);
    return true;
  }
  const parar = () => { if (s) s.cancel(); };
  return { falar, parar, disponivel };
})();

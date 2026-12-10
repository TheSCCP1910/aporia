# Estúdio do canal

Linha de produção de vídeos: roteiro (`roteiros/<slug>.md`) → voz (`npm run narrar`, Chatterbox) → trilha (`npm run trilha`) → Remotion (`src/`) → `npm run conferir` → `npm run render -- <slug>`. Detalhes no README.

- O dono do canal é o Pedro. Escreva para ele em português do Brasil, objetivo, separando fato de estimativa.
- Estilo: `GUIA-DE-ESTILO.md` (base Ampulheta, humor "calvosférico" moderado, visual de impacto, CTA "comenta <palavra> e compartilha").
- Rigor acadêmico acima de tudo: nada de datas, números ou citações sem fonte. Veja a skill `roteiro-video`.
- Para um vídeo novo use a skill `produzir-video`. Para cenas, `animar-video`. Para dúvidas de Remotion, `remotion-best-practices`.
- Narração primeiro: feche o roteiro, narre e ouça antes de animar. Depois de narrar, rode `npm run ouvir -- <slug>`; frases `ATENÇÃO`/`??` precisam ser ouvidas ou regravadas com `--refazer "trecho"`.
- Não altere `src/marca/` nem `src/Video.tsx` por causa de um único vídeo.
- Python: `.venv` (Kokoro, ferramentas) e `.venv-chatterbox` (voz do canal). Rode os scripts pelo `npm run …`, que escolhe o ambiente.
- Antes de renderizar, rode `npm run conferir -- <slug>` e olhe as duas folhas de contato em `out/qc/`.

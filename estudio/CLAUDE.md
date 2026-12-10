# Estúdio do canal

Linha de produção de vídeos: roteiro (`roteiros/<slug>.md`) → Kokoro (`npm run narrar`) → Remotion (`src/`) → `npm run render -- <slug>`. Detalhes no README.

- O dono do canal é o Pedro. Escreva para ele em português do Brasil, objetivo, separando fato de estimativa.
- Estilo: `GUIA-DE-ESTILO.md` (base Ampulheta, didático e bem-humorado, personagens do `elenco`).
- Rigor acadêmico acima de tudo: nada de datas, números ou citações sem fonte. Veja a skill `roteiro-video`.
- Para um vídeo novo use a skill `produzir-video`. Para cenas, `animar-video`. Para dúvidas de Remotion, `remotion-best-practices`.
- Não altere `src/marca/` nem `src/Video.tsx` por causa de um único vídeo.
- Python do Kokoro: `.venv` (3.10–3.12). Rode scripts Python pelo `npm run narrar`, que já escolhe o `.venv`.
- Antes de renderizar o vídeo todo, confira stills das cenas nos dois formatos (`npx remotion still <slug>-9x16 /tmp/x.png --frame=N --scale=0.5`).

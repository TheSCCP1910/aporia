---
name: produzir-video
description: Produz um vídeo do canal de ponta a ponta (roteiro → narração Kokoro → cenas Remotion → render 16:9 e 9:16). Use quando o Pedro pedir "faça o vídeo sobre X" ou /produzir-video <tema>.
---

# Produzir um vídeo do começo ao fim

Entrada: um tema (e, se houver, notas ou fontes do Pedro). Trabalhe dentro de `estudio/` e siga o `GUIA-DE-ESTILO.md`.

## Passos

1. **Slug.** Derive um slug curto do tema (`aristarco-lua`, `toda-a-escolastica-em-10-min`). Confira que `roteiros/<slug>.md` ainda não existe; se existir, pergunte se é para refazer.
2. **Roteiro.** Siga a skill `roteiro-video`. Mostre ao Pedro o roteiro e a lista fato/interpretação **antes** de animar, se ele estiver por perto. Se ele pediu para ir direto, siga.
3. **Narração.**
   ```bash
   npm run narrar -- roteiros/<slug>.md
   ```
   Gera `public/videos/<slug>/narracao.wav` e `cenas.json`. Na primeira vez o modelo Kokoro (~330 MB) é baixado do Hugging Face.
   Ouça trechos suspeitos (nomes gregos, latinos, siglas). Se o Kokoro pronunciar mal, ajuste a grafia **só para a fala** em `para_fala()` de `ferramentas/narrar.py` ou reescreva a frase.
4. **Trilha (opcional).** Se o Pedro mandou música, salve como `public/videos/<slug>/musica.mp3` e rode a narração de novo (ela registra a trilha no cenas.json). Só música própria ou com licença comprovada.
5. **Cenas.** Siga a skill `animar-video`. Comece pelas cenas que mais explicam; o resto pode ficar como `Cartela` no primeiro corte.
6. **Render.**
   ```bash
   npm run render -- <slug>          # 16:9 e 9:16
   npm run render -- <slug> 9x16     # só um formato
   ```
   Saída em `out/<slug>-16x9.mp4` e `out/<slug>-9x16.mp4` (a pasta `out/` não vai para o git).
7. **Entrega.** Diga ao Pedro: duração, onde estão os arquivos, as fontes (texto pronto para a descrição), 3 opções de título e uma ideia de thumb. Separe o que foi verificado do que é estimativa.

## Se algo falhar

- `Falta public/videos/<slug>/cenas.json`: rode o passo 3.
- Erro de import do `kokoro`/`spacy`: o Python precisa ser 3.10–3.12 (no 3.13 o `spacy` não compila). Veja o README.
- Render lento: `--concurrency` no `npx remotion render`, ou renderize só um formato.

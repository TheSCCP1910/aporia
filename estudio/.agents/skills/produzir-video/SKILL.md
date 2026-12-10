---
name: produzir-video
description: Produz um vídeo do canal de ponta a ponta (roteiro → narração Chatterbox → trilha → cenas Remotion → render 16:9 e 9:16). Use quando o Pedro pedir "faça o vídeo sobre X" ou /produzir-video <tema>.
---

# Produzir um vídeo do começo ao fim

Entrada: um tema (e, se houver, notas ou fontes do Pedro). Trabalhe dentro de `estudio/` e siga o `GUIA-DE-ESTILO.md`.

## Passos

1. **Slug.** Derive um slug curto do tema (`aristarco-lua`, `toda-a-escolastica-em-10-min`). Confira que `roteiros/<slug>.md` ainda não existe; se existir, pergunte se é para refazer.
2. **Roteiro.** Siga a skill `roteiro-video`. Mostre ao Pedro o roteiro e a lista fato/interpretação **antes** de animar, se ele estiver por perto. Se ele pediu para ir direto, siga.
3. **Narração primeiro.**
   ```bash
   npm run narrar -- roteiros/<slug>.md
   ```
   Gera `public/videos/<slug>/narracao.wav` e `cenas.json` com a voz do canal (Chatterbox, no `.venv-chatterbox`). Cada frase é conferida pelo Whisper e refeita se faltar palavra; linhas `ATENÇÃO` no terminal são frases para ouvir. Na primeira vez baixa ~3,5 GB de modelos.
   Ouça os nomes próprios (gregos, latinos, siglas). Se a pronúncia sair errada, ajuste a grafia **só para a fala** em `para_fala()` de `ferramentas/narrar.py` ou reescreva a frase. Rascunho rápido: `--motor kokoro`.
   Mudou só aparte, nota ou fonte: `--sem-voz` (não grava de novo). Uma frase ruim: `--refazer "trecho"` (as outras vêm do cache).
   Depois rode `npm run ouvir -- <slug>`: o Whisper ouve a narração pronta e marca `??` nas frases suspeitas. Falso alarme comum: nomes próprios ("Cleantes" → "clientes") e ligações ("quer a" → "quero"). Não use `velocidade` ≠ 1.0 com o Chatterbox.
4. **Trilha.** `npm run trilha -- <slug>` compõe a música própria do canal na duração exata (`--estilo curioso|misterio`, `--bpm`, `--semente` para variar). Música de fora só com licença comprovada, como `public/videos/<slug>/musica.mp3`.
5. **Cenas.** Siga a skill `animar-video`. Comece pelas cenas que mais explicam; o resto pode ficar como `Cartela` no primeiro corte.
6. **Conferir.** `npm run conferir -- <slug>` e olhe as duas folhas de contato (skill `animar-video`, "Conferir"). Corrija antes de renderizar.
7. **Render.**
   ```bash
   npm run render -- <slug>          # 16:9 e 9:16, volume acertado para -14 LUFS
   npm run render -- <slug> 9x16     # só um formato
   ```
   Saída em `out/<slug>-16x9.mp4` e `out/<slug>-9x16.mp4` (a pasta `out/` não vai para o git).
8. **Entrega.** Diga ao Pedro: duração, onde estão os arquivos, as fontes (texto pronto para a descrição), 3 opções de título e uma ideia de thumb. Separe o que foi verificado do que é estimativa.

## Se algo falhar

- `Falta public/videos/<slug>/cenas.json`: rode o passo 3.
- "O Chatterbox não está instalado": rode o instalador de novo (ele cria o `.venv-chatterbox`).
- Erro de import do `kokoro`/`spacy`: o Python precisa ser 3.10–3.12 (no 3.13 o `spacy` não compila). Veja o README.
- Render lento: `--concurrency` no `npx remotion render`, ou renderize só um formato.

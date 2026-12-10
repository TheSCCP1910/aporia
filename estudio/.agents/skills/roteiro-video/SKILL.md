---
name: roteiro-video
description: Escreve ou revisa o roteiro de um vídeo do canal (roteiros/<slug>.md) com rigor acadêmico e fontes verificadas. Use quando pedirem um roteiro, um gancho, ou a revisão de fatos de um vídeo.
---

# Roteiro de vídeo do canal

Saída: um arquivo `roteiros/<slug>.md` no formato de `roteiros/MODELO.md`. Leia antes o MODELO e o `GUIA-DE-ESTILO.md` (tom, humor, didática e estrutura do canal).

## Padrão editorial (não negociável)

1. **Nada inventado.** Data, número, citação ou atribuição só entra se você conferiu numa fonte. Sem fonte, corte ou escreva de modo que não afirme o que não se sabe ("por volta do século III a.C.", não "em 270 a.C.").
2. **Fonte primária primeiro.** Cite a obra antiga com o passo exato (livro, capítulo, proposição) e a edição/tradução usada. Fonte secundária séria (edição crítica, artigo revisado por pares, enciclopédia de referência como a Stanford Encyclopedia of Philosophy) para contexto. Wikipédia só como pista para achar a fonte real.
3. **Separe o que o autor disse do que nós inferimos.** "Aristarco supôs que…" ≠ "Aristarco descobriu que…". Hipótese é hipótese.
4. **Simplificação honesta.** Pode simplificar a matemática, mas não pode mudar o resultado. Se omitir um passo relevante, diga que existe ("combinando com outras observações…").
5. **Valores modernos** com a fonte (NASA, IAU etc.) na lista `fontes`.
6. Toda fonte usada vai no campo `fontes` do cabeçalho; ela aparece na cartela final e vai para a descrição do vídeo.

## Tom do canal (resumo do guia de estilo)

- Documentário bem pesquisado, narrado com firmeza e curiosidade. Humor seco: **o fato é a piada**.
- Didático: concreto antes do abstrato; todo número traduzido em linguagem comum; separar "supôs", "observou", "concluiu" e "sabemos hoje".
- Apartes (linhas `!`) para a piada ou o comentário na tela, no máximo um a cada 15–20 s. Eles também precisam ser verdadeiros.
- Uma virada a cada 20–30 s: número surpreendente, pergunta, piada ou mudança de cena.

## Forma

- Gancho nos primeiros 15 s: uma pergunta ou um paradoxo concreto, sem "neste vídeo vamos ver".
- Frases curtas e faladas (até ~25 palavras). Uma ideia por cena.
- ~150 palavras por minuto de narração com a voz `pm_alex` a 1.0.
- Para cada cena, escreva a nota `>` dizendo o que a animação deve mostrar. Isso guia a skill `animar-video`.
- Diga nas notas `>` o que o personagem faz (pose e expressão): ele atua a cada virada do texto.
- Escolha o componente: `Titulo` na abertura, `Fontes` no fim, um nome novo em PascalCase para cada cena que merece animação própria, ou nada (vira `Cartela`).
- Formato duplo: o mesmo roteiro gera 16:9 e 9:16. Cortes verticais para TikTok precisam passar de 1 minuto para monetizar.

## Checagem antes de entregar

- [ ] Cada número e data do texto tem fonte no cabeçalho.
- [ ] Nenhum nome de pessoa, obra ou lugar com grafia duvidosa (confira a forma portuguesa usual).
- [ ] Rode `python ferramentas/narrar.py roteiros/<slug>.md` e confira a duração total impressa.
- [ ] Liste para o Pedro, em 3–5 linhas, o que é **fato** (com fonte) e o que é **interpretação**.

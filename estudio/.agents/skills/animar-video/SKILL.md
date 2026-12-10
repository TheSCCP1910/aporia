---
name: animar-video
description: Cria as cenas animadas em Remotion de um vídeo do canal a partir do roteiro e do cenas.json. Use quando pedirem para animar, desenhar ou refazer uma cena.
---

# Animar as cenas de um vídeo

Pré-requisito: `public/videos/<slug>/cenas.json` existe (rode a narração antes). É ele que diz quanto dura cada cena e quando cada frase começa.

Leia também a skill oficial `remotion-best-practices` (regras do Remotion) e use `src/videos/aristarco-lua-piloto/cenas.tsx` como exemplo completo.

## Onde mexer

1. `src/videos/<slug>/cenas.tsx`: exporte `cenas = { NomeDoComponente: Componente, ... }`. O nome é o que vem depois do `|` no roteiro. Toda cena com gente deve ter um `Personagem` atuando.
2. `src/videos/index.ts`: registre o slug (uma linha). As composições `<slug>-16x9` e `<slug>-9x16` aparecem sozinhas.
3. **Não** edite `src/Video.tsx` nem `src/marca/` para um vídeo só. Mudança de identidade visual vale para todos os vídeos e precisa de ok do Pedro.

## Peças do canal (em `src/marca/`)

- `Personagem` + `elenco`: humano em vetor plano. Passe `poses` e `expressoes` como linhas do tempo (`{ t: segundos, valor }`), sincronizadas com `inicioFrase(cena, i)`. Poses: neutro, acenando, apontando, pensando, explicando, bracosAbertos, surpreso. Expressões: neutro, feliz, cetico, surpreso, convencido. Ele pisca e respira sozinho. Use `fala={falaDaCena(cena)}` **só** se o personagem estiver falando (diálogo); com narrador em terceira pessoa, boca fechada.
- `Cenario`: `noite-mar`, `crepusculo`, `interior`. Desenha em 1920×1080 e recorta pelo centro no 9:16: no vertical, mantenha o que importa entre x ≈ 660 e 1260.
- `Palco`, `Rotulo`, `PersonagemNoCanto`, `useAparece` (`palco.tsx`): cenas de diagrama com o personagem comentando no canto.
- `Aparte`: já é desenhado sozinho a partir das linhas `!` do roteiro, com som de pop. No 16:9 fica no canto superior direito; no 9:16, em cima e no centro (y ≈ 300–450): não ponha nada importante ali enquanto ele aparece.
- **Impacto (`efeitos.tsx`)**: `TextoImpacto` (frase gigante batendo palavra a palavra), `Etiqueta` (amarela, vermelha ou escura), `Carimbo`, `MarcaTexto`, `CirculoCaneta` (SVG), `Contador`, `useBatida`, `useTremor`, `Vinheta` e `Som` (efeito sonoro sincronizado: `<Som nome="batida" em={t} />`, nomes em `NomeSom`).
- Câmera viva, transições com whoosh e legenda palavra a palavra já vêm do `Video.tsx`: não refaça na cena.
- A composição `Elenco` no Studio mostra todos os personagens em todas as poses.
- Personagem novo: acrescente ao `elenco` com roupa historicamente plausível e confira na composição `Elenco`.

## Regras de animação

- Todo componente recebe `{ cena, dados, formato }` (ver `src/tipos.ts`). Dentro da cena, o frame 0 é o início da cena.
- **Sincronize com a fala, nunca com tempo fixo:** `inicioFrase(cena, i)` e `fimFrase(cena, i)` dão o início e o fim da frase `i` (segundos, relativos à cena); `quando(cena, i, "duas Luas")` estima o instante em que um trecho é dito (erro típico de 0,1–0,2 s). Se a narração mudar, a animação acompanha.
- **Antes de escrever a cena, monte a tabela frase → o que entra na tela → em que palavra → som** (exemplo no `GUIA-DE-ESTILO.md`, "Do roteiro para a tela"). Uma imagem nova a cada 2–4 s; nada de tela parada com só o personagem por mais de 2 s.
- Entradas batem (`useBatida`, `Etiqueta`), não esmaecem. Cada entrada importante tem um `Som`.
- Use `useLayout()` de `src/marca/tema.ts`: `u` é a unidade (1 u = 1 px no lado menor de 1080). Tamanhos sempre em `u`. Teste `vertical` e reorganize o layout no 9:16 (empilhar em vez de pôr lado a lado; texto ~1,5× maior).
- Reserve a faixa da legenda: no 16:9, os ~200 px de baixo; no 9:16, os ~480 px de baixo.
- Use `Fundo`, `Lua`, `useEntrada`, `useSaida` de `src/marca/componentes.tsx` e as `cores`/`fontes` do tema. Tudo determinístico: nada de `Math.random()` (use `random()` do Remotion).
- Diagramas em SVG com `viewBox` fixo dentro de um `Palco`, que escala.
- Estilo visual: siga o `GUIA-DE-ESTILO.md` (vetor plano sem contorno, um foco por quadro, paleta do tema).
- Rigor visual: proporções e números desenhados devem bater com o roteiro e com as fontes. Se for esquemático (fora de escala), escreva "fora de escala" na tela.
- Sem imagens de terceiros sem licença. Pinturas em domínio público podem ir em `public/videos/<slug>/` com a origem anotada.

## Conferir

```bash
npx tsc --noEmit && npx eslint src
npm run conferir -- <slug>        # folha de contato: out/qc/<slug>-16x9.png e out/qc/<slug>-9x16.png
```

A folha mostra começo, meio e fim de cada cena e o meio de cada transição, nos dois formatos. Olhe tudo antes de renderizar: texto cortado na borda, aparte em cima de texto, etiqueta sobre o rosto do personagem, tela vazia. Para ver um quadro em tamanho real: `npx remotion still <slug>-9x16 /tmp/b.png --frame=<n>`.

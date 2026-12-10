---
name: animar-video
description: Cria as cenas animadas em Remotion de um vídeo do canal a partir do roteiro e do cenas.json. Use quando pedirem para animar, desenhar ou refazer uma cena.
---

# Animar as cenas de um vídeo

Pré-requisito: `public/videos/<slug>/cenas.json` existe (rode a narração antes). É ele que diz quanto dura cada cena e quando cada frase começa.

Leia também a skill oficial `remotion-best-practices` (regras do Remotion) e use `src/videos/aristarco-lua-piloto/cenas.tsx` como exemplo completo.

## Onde mexer

1. `src/videos/<slug>/cenas.tsx`: exporte `cenas = { NomeDoComponente: Componente, ... }`. O nome é o que vem depois do `|` no roteiro.
2. `src/videos/index.ts`: registre o slug (uma linha). As composições `<slug>-16x9` e `<slug>-9x16` aparecem sozinhas.
3. **Não** edite `src/Video.tsx` nem `src/marca/` para um vídeo só. Mudança de identidade visual vale para todos os vídeos e precisa de ok do Pedro.

## Regras de animação

- Todo componente recebe `{ cena, dados, formato }` (ver `src/tipos.ts`). Dentro da cena, o frame 0 é o início da cena.
- **Sincronize com a fala, nunca com tempo fixo:** o início da frase `i` em segundos, relativo à cena, é `cena.frases[i].inicio - cena.inicio`. Se a narração mudar, a animação acompanha.
- Use `useLayout()` de `src/marca/tema.ts`: `u` é a unidade (1 u = 1 px no lado menor de 1080). Tamanhos sempre em `u`. Teste `vertical` e reorganize o layout no 9:16 (empilhar em vez de pôr lado a lado; texto ~1,5× maior).
- Reserve a faixa da legenda: no 16:9, os ~200 px de baixo; no 9:16, os ~480 px de baixo.
- Use `Fundo`, `Lua`, `useEntrada`, `useSaida` de `src/marca/componentes.tsx` e as `cores`/`fontes` do tema. Tudo determinístico: nada de `Math.random()` (use `random()` do Remotion).
- Diagramas em SVG com `viewBox` fixo dentro de um "palco" que escala (ver `Palco` no exemplo).
- Rigor visual: proporções e números desenhados devem bater com o roteiro e com as fontes. Se for esquemático (fora de escala), escreva "fora de escala" na tela.
- Sem imagens de terceiros sem licença. Pinturas em domínio público podem ir em `public/videos/<slug>/` com a origem anotada.

## Conferir

```bash
npx tsc --noEmit
npx remotion still <slug>-16x9 /tmp/a.png --frame=<n> --scale=0.5
npx remotion still <slug>-9x16 /tmp/b.png --frame=<n> --scale=0.5
```

Olhe os stills de cada cena nos dois formatos antes de renderizar o vídeo inteiro.

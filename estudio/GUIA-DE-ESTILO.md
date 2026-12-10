# Guia de estilo do canal

**Em uma frase:** história e ciência contadas como documentário bem pesquisado, com personagens humanos em vetor plano, uma narração que puxa o espectador até o fim e humor seco nos lugares certos, sem nunca sacrificar o fato pela piada.

A base é o **Ampulheta**: documentário do começo ao fim, personagens humanos bem proporcionados, cenários em camadas, narração que segura. Os outros sete canais entram como tempero. Tomamos **técnicas**, nunca personagens, traço, paleta, logotipo, vinheta ou bordões de ninguém.

## O que tomamos de cada referência

| Canal | Técnica que adotamos | Como aparece no estúdio |
|---|---|---|
| **Ampulheta** (base) | Documentário completo, "separando fato de lenda"; humanos em vetor plano; céus em degradê e silhuetas em camadas; narração contínua | `Personagem`, `Cenario`, regra de fontes na descrição, narração Kokoro com ritmo de documentário |
| Rick Clips | Histórias curtas com começo, virada e fim; nada de introdução | Cortes verticais de 60–90 s com arco próprio, não trechos soltos do longo |
| Kurzgesagt | Cor e composição: um foco por quadro, paleta limitada, contraste para guiar o olho | Paleta fixa em `src/marca/tema.ts`; diagramas com um elemento em destaque por vez |
| OverSimplified | História com humor: o narrador comenta, a imagem desmente ou exagera | `Aparte` (linha `!` no roteiro) e expressões dos personagens |
| Zack D. Films | Gancho que vira a cabeça nos primeiros 2–3 s | Primeira frase do roteiro é o paradoxo ou a pergunta, nunca "neste vídeo…" |
| Casually Explained | Comédia seca, entregue sem mudar o tom de voz | A piada vem no texto ou no aparte; o narrador continua sério |
| The Infographics Show | Volume e regularidade, com formato fixo que permite produzir em lote | Pipeline padronizado: roteiro → `narrar` → `render`; elenco e cenários reaproveitáveis |
| Sam O'Nella | Traço simples e roteiro absurdo que, mesmo assim, explica | Personagens simples o bastante para animar rápido; comparações absurdas e exatas |

## Visual

- **Vetor plano, sem contorno.** Volume por sombra lateral (mesma cor, mais escura), nunca por traço preto.
- **Humanos de proporção crível** (cerca de 6 cabeças), rosto simples: olhos com íris, sobrancelha que atua, boca que muda com a expressão. O personagem **atua** com pose e expressão a cada virada do texto.
- **Elenco fixo** (`elenco` em `Personagem.tsx`): o mesmo Aristarco em todos os vídeos dele. Personagem novo entra no elenco, com pele, cabelo e roupa historicamente plausíveis (quíton e himátio para gregos, toga para romanos etc.).
- **Cenário em camadas:** céu em degradê → astro → mar ou relevo → arquitetura em silhueta → chão. Cenas de explicação usam o fundo noturno do canal com diagrama.
- **Paleta:** noite índigo `#0e1130`, crepúsculo violeta, pergaminho `#ecdcb4` para texto, ouro `#d9a441` para destaque. Azul só para a Terra e para "hoje".
- **Tipografia:** EB Garamond nos títulos (o tom de livro antigo), Inter em rótulos e legendas.
- **9:16 não é 16:9 cortado.** Toda cena é conferida nos dois formatos; no vertical, empilhar e aumentar o texto.

## Narração

- Voz `pm_alex` do Kokoro, velocidade 1.0–1.05. Tom de documentário: firme, curioso, nunca de locutor de rádio.
- **Frases curtas.** Uma ideia por frase, até ~25 palavras. Perguntas retóricas para virar a cena ("E hoje?").
- **Ritmo:** a cada 20–30 s, uma virada (surpresa, número, piada, pergunta). Nada de parágrafo explicativo longo sem imagem nova.
- **Fecho com gancho para o próximo vídeo**, só quando for verdade (a ideia seguinte existe e tem fonte).

## Humor

- **O fato é a piada.** A graça vem do contraste entre o que aconteceu e como o vemos hoje ("Telescópio? Só em 1608."). Nada inventado para ser engraçado.
- **Onde:** no aparte na tela, numa expressão do personagem ou numa frase seca do narrador. No máximo um aparte a cada 15–20 s.
- **Limites:** sem humor com tragédias, vítimas, religião alheia ou grupos. Ironia com ideias e situações, não com pessoas reais vivas.

## Didática

1. Comece pelo concreto (a sombra, o eclipse) e só depois a abstração (a razão 108/43).
2. Todo número na tela vem **traduzido** em linguagem comum ("duas vezes e meia").
3. Diferencie sempre o que o autor **supôs**, **observou** e **concluiu**, e o que nós sabemos hoje.
4. Simplificar pode; mudar o resultado não. Se omitir um passo, diga que ele existe.
5. Fontes na cartela final e na descrição. Fonte primária com o passo exato.

## Estrutura padrão

| Bloco | Longo (8–15 min) | Corte vertical (60–90 s) |
|---|---|---|
| Gancho | 0–15 s: paradoxo + promessa | 0–3 s |
| Apresentação | quem, onde, quando (com "c." se a data é incerta) | 1 frase |
| Desenvolvimento | 3–5 atos, cada um com virada | 2–3 cenas |
| Hoje | o que sabemos agora, com fonte | 1 cena |
| Fecho | gancho para o próximo vídeo | gancho para o longo |
| Fontes | cartela + descrição | descrição |

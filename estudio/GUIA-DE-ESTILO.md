# Guia de estilo do canal

**Em uma frase:** história e ciência contadas como documentário bem pesquisado, com personagens humanos em vetor plano, uma narração que puxa o espectador até o fim e humor seco nos lugares certos, sem nunca sacrificar o fato pela piada.

A base é o **Ampulheta**: documentário do começo ao fim, personagens humanos bem proporcionados, cenários em camadas, narração que segura. Os outros sete canais entram como tempero. Tomamos **técnicas**, nunca personagens, traço, paleta, logotipo, vinheta ou bordões de ninguém.

## O que tomamos de cada referência

| Canal | Técnica que adotamos | Como aparece no estúdio |
|---|---|---|
| **Ampulheta** (base) | Documentário completo, "separando fato de lenda"; humanos em vetor plano; céus em degradê e silhuetas em camadas; narração contínua | `Personagem`, `Cenario`, regra de fontes na descrição, narração com ritmo de documentário |
| Rick Clips | Histórias curtas com começo, virada e fim; nada de introdução | Cortes verticais de 60–90 s com arco próprio, não trechos soltos do longo |
| Kurzgesagt | Cor e composição: um foco por quadro, paleta limitada, contraste para guiar o olho | Paleta fixa em `src/marca/tema.ts`; diagramas com um elemento em destaque por vez |
| OverSimplified | História com humor: o narrador comenta, a imagem desmente ou exagera | `Aparte` (linha `!` no roteiro) e expressões dos personagens |
| Zack D. Films | Gancho que vira a cabeça nos primeiros 2–3 s | Primeira frase do roteiro é o paradoxo ou a pergunta, nunca "neste vídeo…" |
| Casually Explained | Comédia seca, entregue sem mudar o tom de voz | A piada vem no texto ou no aparte; o narrador continua sério |
| The Infographics Show | Volume e regularidade, com formato fixo que permite produzir em lote | Pipeline padronizado: roteiro → `narrar` → `render`; elenco e cenários reaproveitáveis |
| Sam O'Nella | Traço simples e roteiro absurdo que, mesmo assim, explica | Personagens simples o bastante para animar rápido; comparações absurdas e exatas |

## Marca: Doses de Saber

- **Nome do canal:** Doses de Saber. **Selo:** Platão (retrato de Silânion) num sol de raios amarelos, aro índigo. Nome em EB Garamond ExtraBold com "SABER" na tarja amarela.
- Peças prontas em `marca/` (avatar, banner do YouTube, vertical do TikTok, logotipo): veja `marca/README.md`. Para mudar, edite `ferramentas/logo.mjs` e rode `npm run logo`.
- O Platão dos vídeos é `elenco.platao`, com as mesmas cores do selo.

## Visual

- **Vetor plano, sem contorno.** Volume por sombra lateral (mesma cor, mais escura), nunca por traço preto.
- **Humanos de proporção crível** (cerca de 6 cabeças), rosto simples: olhos com íris, sobrancelha que atua, boca que muda com a expressão. O personagem **atua** com pose e expressão a cada virada do texto.
- **Elenco fixo** (`elenco` em `Personagem.tsx`): o mesmo Aristarco em todos os vídeos dele. Personagem novo entra no elenco, com pele, cabelo e roupa historicamente plausíveis (quíton e himátio para gregos, toga para romanos etc.).
- **Cenário em camadas:** céu em degradê → astro → mar ou relevo → arquitetura em silhueta → chão. Cenas de explicação usam o fundo noturno do canal com diagrama.
- **Paleta:** noite índigo `#0e1130`, crepúsculo violeta, pergaminho `#ecdcb4` para texto, ouro `#d9a441` para acento. **Amarelo marca-texto `#ffd23f`** só para a palavra-chave da cena e **vermelho caneta `#e8343a`** só para círculo, risco e carimbo. Azul só para a Terra e para "hoje".
- **Tipografia:** EB Garamond nos títulos (o tom de livro antigo), Inter em rótulos e legendas.
- **9:16 não é 16:9 cortado.** Toda cena é conferida nos dois formatos; no vertical, empilhar e aumentar o texto.

### Impacto (o visual chamativo)

Peças prontas em `src/marca/efeitos.tsx`. Regra: **nada entra com fade lento**; entra batendo e com som.

- **A tela nunca para.** A câmera se mexe sempre (aproximação lenta, deriva, leve balanço de mão) e cada corte tem transição com som (`mergulho`, `chicote`, `deslize`), alternando o tipo. Isso já vem do `Video.tsx`.
- **Uma imagem nova a cada 2–4 s.** Se a frase é longa, algo entra no meio dela (etiqueta, contador, círculo, carimbo).
- **Entrada com batida** (escala 1,35 → 1 com leve ressalto): `TextoImpacto`, `Etiqueta`, `Carimbo`, `useBatida`.
- **Palavra-chave grifada:** `MarcaTexto` (amarelo varrendo) ou destaque amarelo no `TextoImpacto`.
- **Caneta vermelha** para apontar a coisa certa no diagrama: `CirculoCaneta`; riscar o que "não existia": risco vermelho.
- **Número que importa sobe contando** (`Contador`) e pousa com som; o número exato com casas decimais vai no aparte, não na voz.
- **Tremor** curto no impacto principal do gancho (`useTremor`), nunca mais de um por cena.
- **Legenda palavra por palavra:** blocos de até 3 palavras no vertical e 5 no horizontal, palavra falada em amarelo.
- **Vinheta escura** nas bordas para concentrar o olho no centro.

## Narração

- **Voz do canal: Chatterbox Multilingual** (Resemble AI, licença MIT), voz padrão do modelo, expressão 0,6, cfg 0,4 (escolha do Pedro em 10/12/2026). Roda local, sem custo por minuto.
- **Conferente:** cada frase gerada é ouvida pelo Whisper; se faltou ou sobrou palavra, a frase é gerada de novo (até 4 vezes). O que sobrar de erro aparece como `ATENÇÃO` no terminal: ouça essa frase antes de publicar.
- Alternativas: Kokoro (`motor: kokoro`) para rascunho rápido; Qwen3-TTS (voz desenhada por texto) e ElevenLabs (pago) como opções. O motor fica no cabeçalho do roteiro.
- **Narração primeiro.** O roteiro é fechado, narrado e ouvido antes de animar: a animação segue a voz, nunca o contrário.
- **Frases curtas.** Uma ideia por frase, até ~25 palavras. Perguntas retóricas para virar a cena ("E hoje?").
- **Ritmo:** a cada 20–30 s, uma virada (surpresa, número, piada, pergunta). Nada de parágrafo explicativo longo sem imagem nova.
- **Poucas contas na voz.** A voz diz o resultado em linguagem comum ("umas três vezes"); a fração ou o intervalo exato vai no aparte ou na tela.

### Escrever para ser falado (sem cara de texto de IA)

- Proibido: "Neste vídeo vamos ver…", "Mas afinal…", "É importante ressaltar", "Vale lembrar", "Prepare-se", "Você não vai acreditar", "Fascinante, não é?", "Em suma", trios de adjetivos.
- Sem travessão de efeito e sem frase de efeito vazia no fim de cada bloco. Um ponto final faz mais que três reticências.
- Verbo concreto, sujeito concreto: "Aristarco olhou para a sombra", não "a observação da sombra permitiu".
- Leia em voz alta. Se tropeçar, reescreva.

## Humor "calvosférico"

- **O fato é a piada.** A graça vem do contraste entre o que aconteceu e como o vemos hoje ("Telescópio? Só em 1608."). Nada inventado para ser engraçado.
- **Tom:** ácido, com humor negro sutil e moderado. Ironia seca entregue sem mudar a voz ("A recepção foi calorosa: o filósofo Cleantes achava que ele devia ser processado por impiedade.").
- **Bordão do canal:** "Então, meu nobre" (e "meu nobre" na despedida). No máximo duas vezes por vídeo, senão vira tique.
- **Anacronismo cômico** com moderação: Wi-Fi, GPS, calculadora, uma vez por bloco.
- **Onde:** no aparte na tela, num carimbo, numa expressão do personagem ou numa frase seca do narrador. No máximo um aparte a cada 15–20 s.
- **Limites:** sem humor com tragédias, vítimas, doença, religião alheia ou grupos. Ironia com ideias, instituições e situações, não com pessoas reais vivas.

## Som

- **Trilha própria, composta por código** (`npm run trilha -- <slug>`): pizzicato, marimba, baixo e percussão leve, estilos `curioso` e `misterio`. Sem dono além do canal: sem Content ID nem licença. Abaixa sozinha quando o narrador fala e sobe nas pausas.
- **Efeitos sonoros** do kit SFX by Wyzowl (CC0 1.0, `@fastmotion/sfx`), 16 escolhidos em `public/sons/` (`npm run sons`): whoosh nos cortes, pop nos apartes, batida nas etiquetas, caneta no círculo, contador nos números, carimbo, festa e fiasco nas piadas.
- Todo efeito **sincronizado com a imagem** que o justifica (`<Som nome="…" em={t} />`). Nada de som sem imagem.
- **Volume final: -14 LUFS, pico -1,5 dBTP** (o `npm run render` já acerta, em duas passadas).

## Didática

1. Comece pelo concreto (a sombra, o eclipse) e só depois a abstração (a razão 108/43).
2. Todo número na tela vem **traduzido** em linguagem comum ("duas vezes e meia").
3. Diferencie sempre o que o autor **supôs**, **observou** e **concluiu**, e o que nós sabemos hoje.
4. Simplificar pode; mudar o resultado não. Se omitir um passo, diga que ele existe.
5. Fontes na cartela final e na descrição. Fonte primária com o passo exato.

## Estrutura padrão

| Bloco | Longo (8–15 min) | Corte vertical (60–90 s) |
|---|---|---|
| Gancho | **a 1ª frase já é a promessa ou o paradoxo**, em texto gigante batendo na tela | 0–3 s, mesma regra |
| Apresentação | quem, onde, quando (com "c." se a data é incerta) | 1 frase |
| Desenvolvimento | 3–5 atos, cada um com virada | 2–3 cenas |
| Hoje | o que sabemos agora, com fonte | 1 cena |
| Chamada (CTA) | "Comenta *<palavra do vídeo>* e compartilha", amarrado ao próximo vídeo | igual |
| Fontes | cartela + descrição | descrição |

**CTA do canal:** no fim, pedir para **comentar uma palavra do vídeo** (no piloto, "Lua") e **compartilhar**, com o motivo: receber a parte dois. Na tela: caixa de comentário digitando a palavra e etiqueta "Compartilha!". Só prometa parte dois se ela existe e tem fonte.

## Short "dopaminérgico" (9:16, ~1 min)

Versão própria para Shorts/TikTok/Reels, escrita para o formato (não é o longo cortado). Exemplo: `roteiros/aristarco-lua-short.md`.

- **Duração:** 61–70 s (passar de 1 minuto conta para monetização no TikTok). O ritmo vem de frases curtas e pausas curtas (`pausa: 0.15`, `pausa_frase: 0.1`), não de acelerar a voz: esticar o áudio do Chatterbox deixa a voz metálica (testado em 10/12/2026: a 1,05 o conferente passou a errar 13 de 19 frases).
- **Falar com você:** "repara", "chuta aí", "faz a conta comigo", "manda pra quem duvida". Uma pergunta ao público no meio (com contagem regressiva na tela) e outra no fim.
- **Virada a cada 3–4 s**, visual ou sonora: etiqueta, figurinha (`Figurinha`), soco de câmera (`Soco`/`useSoco`) na palavra de impacto, troca de cena. Cada uma com som.
- **Loop:** a última frase fica em suspenso e emenda na primeira ("Porque há mais de dois mil anos…" → "Um grego mediu a Lua…"); o último quadro volta para o cenário do gancho. Sem cartela de fontes no fim: as fontes vão na descrição.
- O conteúdo e o rigor são os mesmos do longo: muda o ritmo, não o fato.

## Do roteiro para a tela

Toda frase narrada tem uma imagem que a mostra. Ao animar, monte a tabela **frase → o que entra na tela → em que palavra → som** e só depois escreva a cena. Exemplo do piloto:

| Frase | Na tela | Palavra | Som |
|---|---|---|---|
| "Um grego mediu a Lua usando só uma sombra." | texto gigante batendo palavra a palavra; tremor | "uma sombra" | impacto |
| "Sem telescópio, sem calculadora e sem Wi-Fi." | três etiquetas riscadas de vermelho | cada "sem" | batida |
| "…ela tem a largura de duas Luas." | câmera fecha na Lua; círculo de caneta; "2 Luas" | "duas Luas" | zoom, caneta |
| "O número é 3,7." | contador sobe e pousa em amarelo | "3,7" | contador, número |
| "…processado por impiedade." | carimbo "Impiedade?" | "impiedade" | carimbo |

**Antes do render:** `npm run conferir -- <slug>` monta uma folha de contato (começo, meio e fim de cada cena e o meio de cada transição) nos dois formatos. Olhe tudo: texto cortado, sobreposição, tela vazia por mais de 2 s.

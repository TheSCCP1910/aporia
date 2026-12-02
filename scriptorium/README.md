# Scriptorium

Um curso de **latim e grego bíblicos pelo método natural**, com estética de manuscrito. Você lê a **Vulgata**, a **Septuaginta** e o **Novo Testamento grego**, além de **narrativas escritas para o curso** sobre santos e personagens bíblicas. Cada palavra é clicável e se abre como um verbete: o significado em português, a análise da forma, a pronúncia (sílabas, acento e transcrição fonética), todas as formas da palavra e a concordância.

Não precisa instalar nada nem compilar. São arquivos estáticos: abra `index.html` no navegador ou hospede a pasta, por exemplo no GitHub Pages.

## O que tem

- **29 capítulos**, do mais simples ao mais complexo.
  - **Codex Latinus** (14):
    - narrativas: *Bethlehem*, *Cella Hierōnymī*, *Leō claudus*, *Asinus āmissus*, *Mārtīnus et pauper*;
    - Vulgata: Gn 1, Sl 22 (23), Mt 6 (Pai-Nosso), Mt 5 (bem-aventuranças), Jo 1, Lc 2 e Lc 15.
  - **Codex Graecus** (15):
    - o alfabeto;
    - narrativas: *Σίμων ὁ ἁλιεύς*, *Ὅλην τὴν νύκτα*, *Δεῦτε ὀπίσω μου*, *Ὁ ἅγιος Νικόλαος*;
    - NT: Jo 1, 1Jo 1, Mt 6, Mt 5, Lc 2 e Lc 15;
    - **Septuaginta**: Gn 1 e Sl 22.
- **Narrativas no estilo de Ørberg e do *Athenaze***. São textos graduados, com vocabulário que cresce aos poucos, e cada um prepara o texto bíblico seguinte. As fontes estão indicadas no próprio capítulo:
  - Jerônimo em Belém e o seu mestre de hebraico (Ep. 84,3);
  - o sonho “Ciceronianus es” (Ep. 22,30);
  - a lenda do leão, segundo a *Legenda aurea*, com a origem em S. Gerásimo;
  - a capa de S. Martinho (Sulpício Severo, *Vita Martini* 3);
  - Simão, pescador da Galileia (Mt 4; Mc 1; Lc 5; Jo 21);
  - o dote das três filhas, de S. Nicolau (*Vida* de Miguel Arquimandrita).
- **Latim e grego lado a lado** em Gn 1 e no Sl 22: a Vulgata ao lado da Septuaginta. No salmo, o latim do Saltério galicano é tradução do próprio grego. As notas mostram onde a LXX diverge do hebraico.
- **Método natural** (na linha de H. Ørberg, *Lingua Latina per se illustrata*):
  - as palavras novas têm, na margem, uma nota na própria língua;
  - as perguntas de compreensão são em latim ou em grego;
  - a gramática vem *depois* do texto.
- **Cāsūs**, uma aba para aprender de vez os casos e as declinações:
  - teoria curta de cada caso e das suas funções, com exemplos tirados do próprio corpus (com referência);
  - as cinco declinações num só quadro, geradas pelo motor morfológico;
  - as regularidades que poupam memória;
  - o **Declīnātor**, para ver ou adivinhar todas as formas de qualquer nome, adjetivo ou pronome do curso;
  - exercícios (“Qual é o caso?” no contexto e “Forme a palavra”), com barras de domínio por caso.
  - Há também uma versão grega, com os cinco casos e o artigo como chave.
- **Pronūntiātiō**:
  - divisão silábica, peso das sílabas e acento latino (penúltima pesada ou antepenúltima, enclíticos);
  - transcrição em AFI em duas pronúncias latinas, clássica restaurada e eclesiástica, e em três gregas, erasmiana, coiné do séc. I e moderna;
  - leitura em voz alta que destaca cada palavra, com velocidade ajustável;
  - para o latim, a voz segue a pronúncia escolhida, e a clássica é uma aproximação com a voz italiana do aparelho;
  - um laboratório de palavras e jogos de acento (*ubi accentus?*; tipos de acento grego).
- **Modos de leitura**: quantidades vocálicas, interlinear, tradução de estudo, transliteração do grego e texto paralelo.
- **Lūdī**: seis jogos alimentados pelo corpus anotado (cartões com repetição espaçada, pares, terminações, análise, ordem das palavras, alfabeto).
- **Progresso** guardado no navegador: pontos, dias seguidos, capítulos lidos, revisões e domínio dos casos.

## Rigor dos dados

- **Grego do NT**: SBLGNT, com lemas e análises do **MorphGNT** (J. K. Tauber).
- **Septuaginta**:
  - texto de **Rahlfs** (1935, domínio público), com a análise morfológica do projeto aberto **lxx-morph** (CC BY 4.0);
  - a análise foi revista palavra por palavra: ambiguidades de caso e gênero foram decididas pela sintaxe, e os erros encontrados foram corrigidos e documentados em `ferramentas/lxx_revisao.py`;
  - a pontuação de Gn 1 é editorial, nas convenções de Rahlfs.
- **Latim**: a análise das 1.384 palavras da Vulgata e das 569 das narrativas foi feita para o curso, uma a uma (`ferramentas/anotacoes_la.txt`, `ferramentas/originais_la.txt`). Cada análise é **conferida automaticamente**: o motor de paradigmas (`js/latim.js`) gera a forma a partir do verbete do léxico e a compara com a palavra do texto. Hoje são 1.410 formas flexionadas conferidas, sem nenhuma divergência.
- **Narrativas gregas**: cada palavra é conferida com o NT inteiro e o Gênesis grego (`ferramentas/conferir_gr.py`). O verbete mostra onde a mesma forma, com a mesma análise, é atestada. Das 382 palavras, 371 são atestadas; as 11 restantes (Νικόλαος, Πατάροις, βάλωμεν…) ficam assinaladas, e a análise delas foi conferida à mão.
- As glosas, traduções, perguntas e notas foram escritas para o curso. Ambiguidades e questões discutidas aparecem nas notas, em vez de ficarem escondidas. Exemplos:
  - *ā malō* / τοῦ πονηροῦ;
  - a pontuação de Jo 1,3–4;
  - ἐπιούσιος;
  - αὐταί / αὗται no Sl 22,4;
  - σου / *meus* no Sl 22,5;
  - os acréscimos da LXX em Gn 1,6.8.9.20;
  - a lenda do leão, que passou de Gerásimo a Jerônimo;
  - a cronologia de S. Martinho.

Para refazer os dados:

```bash
node ferramentas/construir.js          # gera js/dados/textos.js e confere o latim
python3 -I ferramentas/conferir_gr.py <pasta MorphGNT> <genesis.json do lxx-morph>   # confere as narrativas gregas
python3 -I ferramentas/lxx_converter.py genesis.json lxx_gn1.json && python3 -I ferramentas/lxx_revisao.py lxx_gn1.json ferramentas/fontes/lxx_trechos.json
```

## Estrutura

```
index.html                 interface
css/scriptorium.css        estética de manuscrito (claro e escuro), celular e impressão
js/latim.js                motor morfológico latino (declinações e conjugações com quantidades)
js/pronuncia.js            sílabas, acento, AFI e texto para a voz (latim e grego)
js/grego.js                transliteração do grego
js/corpus.js               acesso ao corpus, descrições, tabelas e textos paralelos
js/casus.js                aba dos casos e declinações
js/jogos.js                os seis jogos
js/fala.js                 leitura em voz alta
js/progresso.js            pontos, dias, capítulos, repetição espaçada e domínio
js/app.js                  páginas e verbetes
js/dados/lexico_la.js      léxico latino (534 lemas)
js/dados/lexico_gr.js      léxico grego (439 lemas)
js/dados/curso.js          capítulos, gramática, perguntas e traduções
js/dados/textos.js         textos anotados (gerado)
ferramentas/                anotações, narrativas, conferências e trechos-fonte
```

## Fontes e licenças

- **Vulgata Clementina**, ed. Colunga–Turrado (1946), pelo Clementine Vulgate Project / CrossWire. Domínio público.
- **SBL Greek New Testament** © 2010 Society of Biblical Literature e Logos Bible Software, sob CC BY 4.0.
- **MorphGNT: SBLGNT Edition**, versão 6.12, J. K. Tauber (ed.), doi:10.5281/zenodo.376200, sob CC BY-SA 3.0.
- **Septuaginta**, ed. A. Rahlfs (1935), domínio público. Análise morfológica: **lxx-morph** (OpenScriptorium), sob CC BY 4.0.
- Fontes tipográficas: Cardo e Uncial Antiqua (Google Fonts, SIL OFL).
- O material escrito para o curso e os dados derivados do MorphGNT e do lxx-morph são distribuídos sob **CC BY-SA**.

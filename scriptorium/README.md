# Scriptorium

Um curso de **latim e grego bíblicos pelo método natural**, com estética de manuscrito. Lê-se a **Vulgata** e o **Novo Testamento grego**: cada palavra é clicável e se abre como um verbete, com o significado em português, a análise da forma, todas as formas da palavra e a concordância.

Não precisa instalar nada nem compilar. São arquivos estáticos: abra `index.html` no navegador ou hospede a pasta, por exemplo no GitHub Pages.

## O que tem

- **17 capítulos** do mais simples ao mais complexo:
  - **Codex Latinus** (9): Gn 1, Sl 22 (23), Mt 6 (Pai-Nosso), Mt 5 (bem-aventuranças), Jo 1, Lc 2 e Lc 15.
  - **Codex Graecus** (8): o alfabeto, Jo 1, 1Jo 1, Mt 6, Mt 5, Lc 2 e Lc 15.
- **Método natural** (na linha de H. Ørberg, *Lingua Latina per se illustrata*):
  - as palavras novas de conteúdo têm, na margem, uma nota na própria língua (*lūx ≠ tenebrae*, *creāre = ex nihilō facere*);
  - as perguntas de compreensão são em latim ou em grego;
  - a gramática vem *depois* do texto, induzida do que se acabou de ler.
- **Verbete a cada clique**: lema, categoria, análise da forma (caso, número, gênero; pessoa, tempo, modo, voz), glosa, nota marginal e nota filológica. Também traz a tabela de flexão (no latim, gerada com vogais longas), as formas atestadas no NT (no grego) e a concordância.
- **Modos de leitura**:
  - quantidades vocálicas (*In prīncipiō creāvit Deus*);
  - interlinear (glosa e análise sob cada palavra);
  - tradução literal de estudo;
  - transliteração do grego (padrão SBL);
  - latim e grego lado a lado nas passagens comuns;
  - leitura em voz alta, que usa a voz italiana do aparelho para o latim eclesiástico e a grega para o grego.
- **Lūdī**: seis jogos, todos alimentados pelo corpus anotado. Nenhuma resposta é inventada.
  - cartões com repetição espaçada (Leitner);
  - pares palavra–significado;
  - terminações (escolher a forma certa no versículo);
  - análise morfológica;
  - ordem das palavras;
  - alfabeto grego.
- **Gramática de consulta**: declinações, conjugações, pronomes e verbos irregulares do latim, gerados pelo motor morfológico; artigo, declinações, εἰμί e λύω no grego.
- **Pronúncia**: eclesiástica × clássica no latim; erasmiana × moderna × coiné reconstruído no grego.
- **Progresso** guardado no navegador: pontos, dias seguidos, capítulos lidos e revisões pendentes.

## Rigor dos dados

- **Grego**: texto da SBLGNT, com lemas e análises do **MorphGNT** (J. K. Tauber), que são dados acadêmicos revisados.
- **Latim**: não existe uma anotação aberta e livre da Vulgata Clementina para estas passagens, por isso a análise das 1.384 palavras foi feita para este curso, uma a uma (`ferramentas/anotacoes_la.txt`). Cada análise é **conferida automaticamente**: o motor de paradigmas (`js/latim.js`) gera a forma a partir do verbete do léxico (`js/dados/lexico_la.js`) e a compara com a palavra do texto. Hoje são 982 formas flexionadas conferidas e 402 invariáveis, sem nenhuma divergência. Para refazer a conferência:

  ```bash
  node ferramentas/construir.js
  ```

- As glosas, traduções, perguntas e notas foram escritas para o curso. Ambiguidades conhecidas aparecem nas notas em vez de serem escondidas. Exemplos:
  - *ā malō* / τοῦ πονηροῦ;
  - a pontuação de Jo 1,3–4;
  - ἐπιούσιος;
  - εὐδοκίας / εὐδοκία;
  - a ordem dos vv. 4–5 de Mt 5 na Vulgata.

## Estrutura

```
index.html                 interface
css/scriptorium.css        estética de manuscrito (claro e escuro), celular e impressão
js/latim.js                motor morfológico latino (declinações e conjugações com quantidades)
js/grego.js                transliteração do grego
js/corpus.js               acesso ao corpus, descrições e tabelas
js/jogos.js                os seis jogos
js/fala.js                 leitura em voz alta
js/progresso.js            pontos, dias, capítulos e repetição espaçada
js/app.js                  páginas e verbetes
js/dados/lexico_la.js      léxico latino (385 lemas)
js/dados/lexico_gr.js      léxico grego (278 lemas)
js/dados/curso.js          capítulos, gramática, perguntas e traduções
js/dados/textos.js         textos anotados (gerado)
ferramentas/anotacoes_la.txt     anotação do latim
ferramentas/construir.js         gera textos.js e confere o latim
ferramentas/fontes/              trechos extraídos da Vulgata e do MorphGNT
```

## Fontes e licenças

- **Vulgata Clementina**, ed. Colunga–Turrado (1946), pelo Clementine Vulgate Project / CrossWire. Domínio público.
- **SBL Greek New Testament** © 2010 Society of Biblical Literature e Logos Bible Software, sob CC BY 4.0.
- **MorphGNT: SBLGNT Edition**, versão 6.12, J. K. Tauber (ed.), doi:10.5281/zenodo.376200, sob CC BY-SA 3.0.
- Fontes tipográficas: Cardo e Uncial Antiqua (Google Fonts, SIL OFL).
- O material escrito para o curso e os dados derivados do MorphGNT são distribuídos sob **CC BY-SA**.

# Pauta Viva

Um ateliê de composição na web para quem **nunca escreveu música**. Você clica na pauta, a nota aparece e soa na hora, e assim aprende a ler partitura enquanto cria. Dá para escrever uma melodia, uma peça para piano, uma ária de ópera, um coral a quatro vozes ou um canto gregoriano em notação quadrada.

Não precisa instalar nada nem compilar: são arquivos estáticos (HTML, CSS e JavaScript puro). Abra `index.html` no navegador ou hospede a pasta em qualquer servidor estático, como o GitHub Pages.

## O que dá para fazer

**Escrever clicando.** Ao passar o mouse sobre a pauta aparece uma nota-fantasma com o nome dela (Dó, Ré, Mi… ou C, D, E…). Clique para escrever. Depois é possível arrastar a nota para cima e para baixo, trocar a figura, pôr ♯/♭/♮, empilhar acordes (Shift + clique) e apagar. Barras de compasso, ligaduras entre compassos, feixes de colcheias e acidentes (que valem até a barra) são desenhados automaticamente, segundo as regras da notação tradicional.

**Ouvir.** Todos os instrumentos são sintetizados no navegador, sem gravações: piano, cravo, órgão de tubos, harpa, cordas, violino, violoncelo, flauta, vozes líricas, coro e *schola* gregoriana. As vozes cantam as **vogais da letra**, com formantes de Peterson & Barney (1952). A reverberação simula sala, teatro de ópera, igreja ou abadia românica. Durante a reprodução, as notas acendem na partitura e no teclado.

**Aprender.** Há várias ajudas:
- nomes e cores das notas, que podem ser desligados quando você já souber ler;
- um teclado de piano ligado à pauta;
- na aba *Nota*, a frequência de cada nota (em temperamento igual, afinação pitagórica ou mesotônica de ¼ de coma) e o intervalo em relação à nota anterior, com a classificação de consonância;
- dicas que aparecem no momento certo;
- **12 aulas com desafios** verificados automaticamente: altura, nomes das notas, figuras, compasso, pausas, colcheias, escala maior, acidentes, frase e cadência, acordes, canto gregoriano e ária;
- um glossário.

**Estilos.**
- *Melodia livre*: uma pauta e um instrumento.
- *Piano*: pauta dupla, com assistente de harmonia que sugere acordes (funções T–S–D) e escreve a mão esquerda em bloco, valsa ou baixo de Alberti.
- *Ária de ópera*: voz lírica com letra (melismas, sinalefa com `_`) e redução orquestral escrita pelo assistente.
- *Coral a 4 vozes*: SATB. O assistente escreve contralto, tenor e baixo, põe a fundamental no baixo, completa a tríade e evita quintas e oitavas paralelas e a sensível dobrada.
- *Canto gregoriano*: tetragrama com claves de Dó e de Fá móveis e neumas (punctum, pes, clivis). Inclui as *divisiones* (minima, minor, maior, finalis), *mora vocis*, custos, capitular, os oito modos (finalis e dominante marcadas na pauta) e as linhas de Fá e Dó coloridas como propôs Guido d'Arezzo. A silabação latina é automática e o botão "criar recitação" põe o texto *recto tono* na dominante. Também se importa **GABC**, o formato do projeto Gregorio e do GregoBase.

**Guardar e compartilhar.** A composição é salva no navegador. Também é possível gerar um link ou um "código da música" que contém a peça inteira e exportar em WAV, MIDI, SVG (partitura limpa), JSON ou PDF (pela impressão).

## Exemplos incluídos

| Peça | Fonte |
|---|---|
| Brilha, brilha, estrelinha | Melodia tradicional francesa (impressa em 1761), tema das Variações K. 265 de Mozart |
| Ode à Alegria | Beethoven, Sinfonia n.º 9 (1824), tema simplificado; texto de Schiller |
| Minueto em Sol maior | BWV Anh. 114, Caderno de Anna Magdalena Bach (1725), atrib. a C. Petzold; mão esquerda simplificada |
| Ut queant laxis | Liber Usualis (1961), p. 1504, 1ª estrofe; GABC do GregoBase n.º 2539 |
| Salve Regina (tom simples) | Liber Usualis (1961), p. 279; GABC do GregoBase n.º 2435 |
| Coral: cadência perfeita | Exemplo didático original |
| Canta, o mio cuore | Ária-exemplo original |

## Atalhos

| Tecla | Ação |
|---|---|
| `C D E F G A B` | escrevem Dó Ré Mi Fá Sol Lá Si (na oitava mais próxima) |
| `2` `3` `4` `5` `6` | semicolcheia, colcheia, semínima, mínima, semibreve |
| `.` / `0` | ponto de aumento / pausa |
| `↑` `↓` | um grau (Shift: meio tom; Alt: uma oitava) |
| `←` `→` | seleciona a nota vizinha |
| `Delete` | apaga |
| `Espaço` | toca e para |
| `Ctrl+Z` / `Ctrl+Y` / `Ctrl+S` | desfaz, refaz, salva |

## Estrutura

```
index.html        interface
css/app.css       estilos (inclui celular e impressão)
js/glyphs.js      contornos dos símbolos musicais (gerado da fonte Bravura)
js/theory.js      alturas, intervalos, tonalidades, modos, figuras, afinações, acordes
js/model.js       partitura, estilos, compassos, letra e silabação latina
js/render.js      diagramação e desenho da notação moderna (SVG)
js/chant.js       notação quadrada gregoriana (SVG)
js/audio.js       síntese dos instrumentos, reverberação, WAV
js/player.js      linha do tempo e reprodução
js/harmony.js     sugestão de acordes, acompanhamento e coral a 4 vozes
js/learn.js       aulas, dicas e glossário
js/examples.js    exemplos
js/io.js          salvar, link, MIDI, GABC
js/keyboard.js    teclado na tela
js/app.js         controlador da interface
tools/gerar_glifos.py  regenera js/glyphs.js a partir da Bravura
```

## Publicar na internet

Como o site é estático, basta servir esta pasta. No GitHub: *Settings → Pages → Deploy from a branch*, escolha o ramo e a pasta. O endereço fica `https://<usuário>.github.io/<repositório>/pauta-viva/`.

Para testar localmente: `python3 -m http.server` dentro de `pauta-viva/` e abra `http://localhost:8000`. Abrir o `index.html` direto também funciona.

## Créditos e licenças

- Símbolos musicais: fonte **Bravura**, © Steinberg Media Technologies GmbH, sob a SIL Open Font License 1.1 (`licencas/Bravura-OFL.txt`). Os contornos foram extraídos para `js/glyphs.js` e continuam sob a OFL.
- Transcrições GABC dos cantos: GregoBase (transcrições de Andrew Hinkley a partir do *Liber Usualis*). As melodias são de domínio público.
- Formantes vocálicos: G. E. Peterson & H. L. Barney, “Control Methods Used in a Study of the Vowels”, *JASA* 24 (1952).

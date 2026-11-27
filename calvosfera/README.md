# CALVOSFERA: Ascensão, Cisma e Queda de um Império Sem Cabelo

Documentário em capítulos, no formato de documentário histórico do YouTube, sobre a "Calvosfera", a bolha de streamers e YouTubers brasileiros formada por RenanPLAY, LUANGAMEPLAY, Sheipado e uma longa lista de desertores, exilados e convidados. O tom é **sério e irônico**, com **humor negro e ácido** e uma camada de memes na edição.

## Capítulos

| # | Arquivo | Período | Narração |
|---|---|---|---|
| Prólogo | [Antes do Pente](roteiros/00-prologo.md) | — | ~1,5 min |
| I | [A Era Pré-Calvície](roteiros/01-era-pre-calvicie.md) | c. 2020–2022 | ~1,8 min |
| II | [O Batismo](roteiros/02-o-batismo.md) | 2023 | ~2,0 min |
| III | [O Primeiro Cisma](roteiros/03-o-primeiro-cisma.md) | 2023 – fev. 2024 | ~1,7 min |
| IV | [A Guerra do SSD](roteiros/04-a-guerra-do-ssd.md) | 2024 | ~1,9 min |
| V | [O Halloween Maldito](roteiros/05-o-halloween-maldito.md) | set.–out. 2024 | ~1,3 min |
| VI | [O Exílio de Ronaldinho](roteiros/06-o-exilio-de-ronaldinho.md) | 2024 – fev. 2025 | ~1,5 min |
| VII | [A Live Infinita](roteiros/07-a-live-infinita.md) | 2024–2025 | ~3,5 min |
| Epílogo | [Nem Calva, Nem Esfera](roteiros/08-epilogo.md) | 2025 – ? | ~1,7 min |

São cerca de **2.500 palavras de narração**, o que dá uns **17–19 minutos** a 150 palavras por minuto. Com pausas, b-roll e memes, a versão editada deve ficar entre 22 e 25 minutos.

Cada cena traz quatro campos:

- **Visual**: o que aparece na tela (pinturas e mapas em domínio público, cartelas, sobreposições).
- **Narração**: o texto do locutor.
- **Som/Meme**: trilha, efeitos e piadas de edição.
- **Selo** (opcional): quando o fato depende de uma única fonte de fã, aparece na tela o carimbo **SEGUNDO A LORE**.

## Outros documentos

- [`guia-de-estilo.md`](guia-de-estilo.md): tom, limites do humor, biblioteca de memes e trilha, regras de imagem. Diz também o que se toma e o que **não** se copia do canal de referência.
- [`fontes.md`](fontes.md): aparato crítico, escala de confiabilidade (A–D) e os **limites da pesquisa**. Leia antes de publicar.

## Animatic (vídeo-rascunho)

O script `ferramentas/gerar_animatic.py` transforma os roteiros num vídeo de cartelas. Cada cartela mostra a narração no centro e as indicações de visual e de som no rodapé, e a duração segue o ritmo de leitura. O script também gera um `.srt` com a narração cronometrada, que serve de guia para gravar a locução ou para alimentar um TTS.

```bash
cd calvosfera
python3 ferramentas/gerar_animatic.py            # gera saida/calvosfera-animatic.mp4 e saida/calvosfera-narracao.srt
python3 ferramentas/gerar_animatic.py --wpm 140  # narração mais lenta
```

Requisitos: Python 3, Pillow e ffmpeg. A pasta `saida/` não é versionada.

## Próximos passos de produção

1. Conferir no navegador cada item com nota **C** em `fontes.md`. As wikis recusaram acesso automatizado.
2. Gravar a locução seguindo o `.srt`.
3. Substituir cada cartela pelo visual descrito no campo **Visual**.
4. Mixar trilha e efeitos conforme o campo **Som/Meme**, usando gravações com licença livre.
5. Colar `fontes.md` na descrição do vídeo.

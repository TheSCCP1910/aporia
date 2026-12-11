# Estúdio: linha de produção de vídeos

Roteiro em Markdown → narração com **Chatterbox** (voz do canal, local e grátis, conferida pelo Whisper) → trilha própria composta por código → animação em **Remotion** (React → MP4) → vídeo em **16:9** (YouTube) e **9:16** (Shorts, TikTok, Reels), com legenda palavra por palavra, efeitos sonoros, cartela de fontes e volume no padrão das plataformas.

O estilo do canal está em [`GUIA-DE-ESTILO.md`](GUIA-DE-ESTILO.md): base no Ampulheta (documentário, humanos em vetor plano, narração que segura), humor "calvosférico" moderado e visual de impacto.

Piloto pronto: `roteiros/aristarco-lua-piloto.md` ("Como um grego mediu a Lua usando só uma sombra").

```
roteiro.md ─narrar─▶ narracao.wav + cenas.json ─trilha─▶ musica.wav ─conferir─▶ folha de contato ─render─▶ out/<slug>-16x9.mp4
                                                                                                        └▶ out/<slug>-9x16.mp4
```

## Instalação (uma vez)

Na pasta `estudio/`, rode `instalar.ps1` (Windows: botão direito > "Executar com o PowerShell") ou `bash instalar.sh` (macOS/Linux). Ele instala o que faltar (Node.js 22, uv e Python 3.12) e cria dois ambientes Python:

| Ambiente | Para quê | Pacotes |
|---|---|---|
| `.venv` | Kokoro (rascunho), trilha, efeitos, folha de contato | `requirements.txt` |
| `.venv-chatterbox` | voz do canal (Chatterbox) e conferente (Whisper) | `requirements-chatterbox.txt` |

São dois porque o Chatterbox fixa versões de `torch` e `numpy` que brigam com o Kokoro. O `narrar` escolhe sozinho o ambiente certo pelo `motor:` do roteiro. Python 3.10 a 3.12 (no 3.13 o `spacy` não instala). O FFmpeg não é necessário: o Remotion traz o seu.

Na primeira narração com o Chatterbox são baixados ~3,5 GB de modelos (Chatterbox Multilingual ~3 GB, Whisper small ~0,5 GB), que ficam em cache. Sem placa de vídeo NVIDIA, roda na CPU: conte uns 4 a 6 minutos de máquina por minuto de narração.

Opcional: motor Qwen3-TTS com `uv pip install --python .venv -r requirements-qwen.txt`.

## Uso no dia a dia

```bash
npm run narrar -- roteiros/<slug>.md          # voz: public/videos/<slug>/narracao.wav + cenas.json
npm run narrar -- roteiros/<slug>.md --sem-voz  # só apartes, notas e fontes (sem gravar de novo)
npm run narrar -- roteiros/<slug>.md --refazer "trecho"  # regrava só as frases com esse trecho
npm run ouvir -- <slug>                       # o Whisper ouve a narração pronta e aponta frases suspeitas
npm run trilha -- <slug>                      # música própria na duração exata (--estilo curioso|misterio)
npm run dev                                   # Remotion Studio: pré-visualizar e ajustar
npm run conferir -- <slug>                    # folhas de contato em out/qc/ (dois formatos)
npm run render -- <slug>                      # 16:9 e 9:16 em out/, volume em -14 LUFS
npm run render -- <slug> 9x16                 # só o vertical
```

Opções da narração (ou no cabeçalho do roteiro): `--motor chatterbox|voicebox|kokoro|qwen|elevenlabs`, `--voz`, `--velocidade 0.95`, `--pausa 0.4`. Cada frase do Chatterbox é ouvida pelo Whisper e refeita (até 4 vezes) se faltar ou sobrar palavra; o que restar aparece como `ATENÇÃO` no terminal. Cada frase gerada fica em `cache/voz/` (fora do git): rodar de novo só grava o que mudou. Não acelere o Chatterbox (`velocidade` diferente de 1.0 estica o áudio e a voz fica metálica); para ritmo, encurte frases e pausas. Cena sem fala (cartela de fontes) dura `duracao_minima_cena` (2,5 s); para uma cena específica, use no cabeçalho `duracao_cena: {fontes: 9}`.

**Pronúncia guiada.** Quando a voz erra uma palavra, escreva como se lê e deixe a legenda certa: no texto, `{Cleantes|Cleântes}`; para o vídeo todo, no cabeçalho:

```yaml
pronuncia:
  nobre: nóbri      # sem isso o Chatterbox às vezes diz "nobe"
  eclipse: eclípse
```

A voz lê a forma da direita; a legenda e o conferente Whisper usam a grafia normal.

**Voicebox (opcional).** O [Voicebox](https://github.com/jamiepine/voicebox) é um estúdio de voz local e gratuito (código MIT) que roda vários motores (Chatterbox, Qwen3-TTS, TADA, Kokoro…). Para narrar por ele: instale o app ([voicebox.sh](https://voicebox.sh)), deixe-o aberto, rode `npm run voicebox-perfil` uma vez (cria o perfil "Doses de Saber" clonando a voz do canal de `vozes/canal/`) e use no roteiro `motor: voicebox` e `voz: Doses de Saber@chatterbox` (o que vem depois do `@` é o motor dentro do Voicebox). O conferente Whisper e o cache funcionam igual. Exemplo: `roteiros/aristarco-lua-short-vb.md`.

`npm run sons` copia os 25 efeitos sonoros do kit CC0 para `public/sons/` (o instalador já faz).

## Com o Claude Code (os "agentes")

Abra o Claude Code **dentro da pasta `estudio/`**. Ele carrega as skills de `.claude/skills/`:

| Skill | O que faz |
|---|---|
| `/produzir-video <tema>` | Fluxo completo: roteiro → narração → cenas → render → entrega com fontes e títulos |
| `/roteiro-video` | Escreve ou revisa o roteiro com o padrão editorial do canal (fonte primária, nada inventado) |
| `/animar-video` | Cria as cenas animadas em Remotion, sincronizadas com a fala, nos dois formatos |
| composição `Elenco` | No `npm run dev`: folha com todos os personagens em todas as poses |
| `remotion-*` | Skills oficiais do Remotion (boas práticas, legendas, render etc.), instaladas por `create-video --skills` |

Exemplo de pedido: *"/produzir-video Como Eratóstenes mediu a Terra com um poço e uma vara. 3 minutos. Fonte principal: Cleomedes, Caelestia I.7."*

Observação: `.claude/skills` é um link simbólico para `.agents/skills` (padrão do Remotion). No Windows, se o git não criar o link, rode `git config core.symlinks true` antes de clonar ou copie `.agents/skills` para `.claude/skills`.

## Estrutura

```
estudio/
├── roteiros/              um .md por vídeo (formato em roteiros/MODELO.md)
├── ferramentas/
│   ├── narrar.py          roteiro → voz → narracao.wav + cenas.json
│   ├── motores_voz.py     Chatterbox (+ conferente Whisper), Voicebox, Kokoro, Qwen3-TTS, ElevenLabs
│   ├── trilha.py          compõe a música do vídeo
│   ├── sons.py            separa os efeitos sonoros do kit CC0
│   ├── conferir.mjs       folha de contato antes do render
│   └── renderizar.mjs     render dos dois formatos + volume -14 LUFS
├── vozes/                 vozes extras (a do canal vem no modelo); veja vozes/LEIA-ME.md
├── public/
│   ├── fontes/            EB Garamond e Inter (OFL), locais: render sem internet
│   ├── sons/              efeitos sonoros (CC0) e CREDITOS.txt
│   └── videos/<slug>/     narração, cenas.json e trilha de cada vídeo
├── src/
│   ├── marca/             identidade do canal: elenco, cenários, efeitos de impacto, apartes, legendas
│   ├── videos/<slug>/     cenas animadas próprias de cada vídeo
│   ├── videos/index.ts    registro dos vídeos
│   ├── Video.tsx          composição genérica: câmera viva, transições, trilha com ducking, legenda
│   └── Root.tsx           gera <slug>-16x9 e <slug>-9x16 para cada vídeo
└── out/                   vídeos e folhas de contato (fora do git)
```

## Como o tempo funciona

Ninguém digita tempo à mão. O `narrar.py` sintetiza frase por frase, apara o silêncio das pontas, mede cada áudio e grava no `cenas.json` quando cada cena e cada frase começam. O Remotion usa esse arquivo para a duração do vídeo, a troca de cenas, as legendas e para disparar animações na palavra certa (`quando(cena, i, "trecho")`). Mudou o texto? Rode a narração de novo e tudo se realinha.

A legenda acende palavra por palavra com tempo estimado pelo tamanho de cada palavra dentro da frase (erro típico de 0,1–0,2 s): bom para leitura, não é alinhamento fonético.

## Licenças

- Remotion: grátis para pessoa física e empresas de até 3 funcionários ([termos](https://www.remotion.dev/docs/license)).
- Chatterbox (Resemble AI): MIT. Cada áudio leva a marca d'água inaudível Perth da Resemble.
- Whisper / faster-whisper: MIT. Kokoro-82M e Qwen3-TTS: Apache 2.0.
- Voicebox: código MIT; cada motor dentro dele tem a licença própria (TADA 3B: licença Llama 3.2, que pede o crédito "Built with Llama"; OmniVoice: não comercial, não use no canal).
- Efeitos sonoros: SFX Kit by Wyzowl, CC0 1.0 (domínio público), via `@fastmotion/sfx`.
- Trilha: composta pelo `trilha.py`, do canal.
- Fontes EB Garamond e Inter: SIL Open Font License 1.1 (arquivos em `public/fontes/`).

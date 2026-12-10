# Estúdio: linha de produção de vídeos

Roteiro em Markdown → narração com **Kokoro TTS** (pt-BR, local e grátis) → animação em **Remotion** (React → MP4) → vídeo em **16:9** (YouTube) e **9:16** (Shorts, TikTok, Reels), com legendas queimadas e cartela de fontes.

O estilo do canal está em [`GUIA-DE-ESTILO.md`](GUIA-DE-ESTILO.md): base no Ampulheta (documentário, humanos em vetor plano, narração que segura), com técnicas de outros sete canais.

O piloto já está pronto: `roteiros/aristarco-lua-piloto.md` (83 s, "Como um grego mediu a Lua usando só uma sombra").

```
roteiro.md ──npm run narrar──▶ narracao.wav + cenas.json ──npm run render──▶ out/<slug>-16x9.mp4
                                                                           └▶ out/<slug>-9x16.mp4
```

## Instalação (uma vez)

**Atalho:** na pasta `estudio/`, rode `instalar.ps1` (Windows) ou `instalar.sh` (macOS/Linux). Eles instalam Node.js 22 e Python 3.12 se faltarem, criam o `.venv`, baixam o Kokoro e fazem um teste de narração. Passo a passo manual abaixo.

Precisa de **Node.js 20+**, **Python 3.10 a 3.12** (no 3.13 a dependência `spacy` do Kokoro não instala) e, de preferência, **Claude Code**. O FFmpeg não é necessário: o Remotion traz o seu.

```bash
cd estudio
npm install

# Kokoro num ambiente Python próprio (pasta .venv, fora do git)
python3.12 -m venv .venv            # Windows: py -3.12 -m venv .venv
.venv/bin/pip install -r requirements.txt     # Windows: .venv\Scripts\pip install -r requirements.txt
```

No Linux sem placa de vídeo, acrescente `--extra-index-url https://download.pytorch.org/whl/cpu` ao `pip install` para baixar o PyTorch leve (sem CUDA). No Windows e no macOS o padrão já serve.

Na primeira narração o modelo Kokoro-82M (~330 MB, licença Apache 2.0) é baixado do Hugging Face e fica em cache.

## Uso no dia a dia

```bash
npm run narrar -- roteiros/<slug>.md     # gera public/videos/<slug>/narracao.wav e cenas.json
npm run dev                              # Remotion Studio no navegador: pré-visualizar e ajustar
npm run render -- <slug>                 # renderiza 16:9 e 9:16 em out/
npm run render -- <slug> 9x16            # só o vertical
```

Opções da narração: `--voz pm_alex|pm_santa|pf_dora`, `--velocidade 0.9`, `--pausa 0.8` (ou no cabeçalho do roteiro).

Trilha: coloque `public/videos/<slug>/musica.mp3` e rode a narração de novo. O volume fica em `volume_musica` no roteiro (padrão 0,12).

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
├── roteiros/            um .md por vídeo (formato em roteiros/MODELO.md)
├── ferramentas/
│   ├── narrar.py        roteiro → Kokoro → narracao.wav + cenas.json
│   └── renderizar.mjs   render dos dois formatos
├── public/
│   ├── fontes/          EB Garamond e Inter (OFL), locais: render sem internet
│   └── videos/<slug>/   narração, cenas.json e trilha de cada vídeo
├── src/
│   ├── marca/           identidade do canal: personagens (elenco), cenários, apartes, legendas, fontes
│   ├── videos/<slug>/   cenas animadas próprias de cada vídeo
│   ├── videos/index.ts  registro dos vídeos
│   ├── Video.tsx        composição genérica (lê o cenas.json)
│   └── Root.tsx         gera <slug>-16x9 e <slug>-9x16 para cada vídeo
└── out/                 vídeos renderizados (fora do git)
```

## Como o tempo funciona

Ninguém digita tempo à mão. O `narrar.py` sintetiza frase por frase, mede cada áudio e grava no `cenas.json` quando cada cena e cada frase começam. O Remotion usa esse arquivo para a duração do vídeo, para a troca de cenas, para as legendas e para disparar animações na palavra certa. Mudou o texto? Rode a narração de novo e tudo se realinha.

Limite conhecido: o Kokoro não informa o tempo de cada palavra em português, então a legenda é dividida em blocos curtos com tempo proporcional ao número de letras. Fica bom para leitura; não é karaokê palavra a palavra. Se for preciso, dá para alinhar com Whisper depois (skill oficial `remotion-captions`).

## Licenças

- Remotion: grátis para pessoa física e empresas de até 3 funcionários ([termos](https://www.remotion.dev/docs/license)).
- Kokoro-82M: Apache 2.0.
- Fontes EB Garamond e Inter: SIL Open Font License 1.1 (arquivos em `public/fontes/`).

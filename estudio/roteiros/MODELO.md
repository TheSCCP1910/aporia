# Formato do roteiro

Cada vídeo tem um arquivo `roteiros/<slug>.md`. O `slug` vira o nome das pastas e das composições (`<slug>-16x9`, `<slug>-9x16`). Use só minúsculas, números e hífen.

```markdown
---
slug: exemplo-de-video
titulo: Título que aparece na abertura
subtitulo: Linha menor sob o título (opcional)
motor: chatterbox     # voz do canal. Rascunho rápido: kokoro. Opcionais: voicebox, qwen, elevenlabs
voz: padrao           # chatterbox: padrao (a voz do canal). kokoro: pm_alex. qwen: pasta em vozes/
velocidade: 1.0       # 0.9 = mais lento, 1.1 = mais rápido
pausa: 0.35           # silêncio entre cenas, em segundos
pausa_frase: 0.2      # silêncio entre frases
volume_musica: 0.12   # trilha (npm run trilha -- <slug>), abaixa sozinha sob a voz
fontes:
  - "Autor, Obra, passo citado."
  - "Edição ou tradução usada, editora, ano."
---

## gancho | Titulo
> Nota de visual: o que aparece na tela. Não é narrado.
Texto narrado. Pode ter várias frases; cada frase vira um bloco de legenda.

! [2] Aparte: piada ou comentário que aparece na tela na 2ª frase. Não é narrado.

## explicacao | MinhaCena
> Esta cena usa um componente próprio, em src/videos/<slug>/cenas.tsx.
Mais narração.

## chamada | Chamada
> CTA do canal: caixa de comentário digitando a palavra do vídeo; etiqueta "Compartilha!".
Quer a parte dois? Comenta Lua aqui embaixo e compartilha com aquele amigo que precisa ver isso. Até a próxima, meu nobre.

## fontes | Fontes
> Cena sem narração: mostra a lista "fontes" do cabeçalho.
```

Regras:

- `## id | Componente`: o `id` é único no roteiro. O componente é opcional; sem ele a cena usa `Cartela` (a narração em destaque na tela), que serve de rascunho.
- Componentes prontos para qualquer vídeo: `Titulo`, `Cartela`, `Fontes`.
- Linhas que começam com `!` são **apartes**: texto curto que salta na tela (humor ou nota). `! [n]` entra no início da frase n da cena; sem número, no meio da cena.
- Linhas que começam com `>` são notas de visual. Comentários `<!-- -->` são ignorados.
- Mudou só um aparte, uma nota ou as fontes? `npm run narrar -- roteiros/<slug>.md --sem-voz` atualiza o `cenas.json` sem gravar a voz de novo (a fala precisa estar igual).
- Pronúncia guiada: se a voz erra uma palavra, escreva `{escrito|como se lê}` no texto (ex.: `{Cleantes|Cleântes}`) ou ponha no cabeçalho `pronuncia:` com `palavra: como se lê` (ex.: `nobre: nóbri`). A legenda mostra a grafia certa.
- Escreva números como se lê na tela (`3,7`, `108/43`, `a.C.`). O `narrar.py` converte para fala (`três vírgula sete`, `cento e oito sobre quarenta e três`, `antes de Cristo`). A legenda mostra o texto como está escrito.
- Toda cena dura pelo menos 2,5 s (`duracao_minima_cena` no cabeçalho muda isso; a cartela de fontes precisa de uns 5 s).

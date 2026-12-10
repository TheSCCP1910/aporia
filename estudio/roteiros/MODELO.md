# Formato do roteiro

Cada vídeo tem um arquivo `roteiros/<slug>.md`. O `slug` vira o nome das pastas e das composições (`<slug>-16x9`, `<slug>-9x16`). Use só minúsculas, números e hífen.

```markdown
---
slug: exemplo-de-video
titulo: Título que aparece na abertura
subtitulo: Linha menor sob o título (opcional)
voz: pm_alex          # pm_alex, pm_santa ou pf_dora
velocidade: 1.0       # 0.8 = mais lento, 1.2 = mais rápido
pausa: 0.5            # silêncio entre cenas, em segundos
volume_musica: 0.12   # só vale se houver public/videos/<slug>/musica.mp3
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

## fontes | Fontes
> Cena sem narração: mostra a lista "fontes" do cabeçalho.
```

Regras:

- `## id | Componente`: o `id` é único no roteiro. O componente é opcional; sem ele a cena usa `Cartela` (a narração em destaque na tela), que serve de rascunho.
- Componentes prontos para qualquer vídeo: `Titulo`, `Cartela`, `Fontes`.
- Linhas que começam com `!` são **apartes**: texto curto que salta na tela (humor ou nota). `! [n]` entra no início da frase n da cena; sem número, no meio da cena.
- Linhas que começam com `>` são notas de visual. Comentários `<!-- -->` são ignorados.
- Escreva números como se lê na tela (`3,7`, `108/43`, `a.C.`). O `narrar.py` converte para fala (`três vírgula sete`, `cento e oito sobre quarenta e três`, `antes de Cristo`). A legenda mostra o texto como está escrito.
- Toda cena dura pelo menos 2,5 s (`duracao_minima_cena` no cabeçalho muda isso; a cartela de fontes precisa de uns 5 s).

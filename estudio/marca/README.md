# Marca do canal: Doses de Saber

Tudo aqui é gerado por `npm run logo` (código em `ferramentas/logo.mjs`). Para mudar cor, texto ou desenho, mude o código e rode de novo: os SVG e PNG são refeitos juntos. Os SVG têm o texto convertido em curvas, então abrem iguais em qualquer programa, sem precisar das fontes.

## Arquivos e onde usar

| Arquivo | Tamanho | Uso |
|---|---|---|
| `avatar.png` / `.svg` | 1024 × 1024 | Foto de perfil do **YouTube** e do **TikTok** (as duas plataformas recortam o círculo sozinhas) |
| `avatar-circulo.png` / `.svg` | 1024 × 1024, fundo transparente | Marca d'água no canto do vídeo, cartela final, apresentações |
| `banner-youtube.png` / `.svg` | 2560 × 1440 | Banner do canal no YouTube (limite de envio: 6 MB; este tem ~0,3 MB) |
| `banner-youtube-guia.png` | 2560 × 1440 | Só para conferência: mostra o que aparece no celular, tablet, computador e TV. Não envie este |
| `tiktok-vertical.png` / `.svg` | 1080 × 1920 | Capa de vídeo fixado, abertura ou encerramento no TikTok/Shorts. O essencial fica no recorte 3:4 central que a grade do perfil mostra |
| `logo-horizontal.png` / `.svg` | 2000 × 760, transparente | Logotipo sobre fundo escuro (miniaturas, vinheta, descrição) |
| `logo-horizontal-fundo-claro.png` / `.svg` | 2000 × 760, transparente | Logotipo sobre fundo claro |

**Banner:** tudo que importa (selo, nome, temas, carimbo) está na área segura central de 1546 × 423, que é o que aparece no celular. O computador mostra a faixa inteira de 2560 × 423; a TV mostra a imagem toda.

## O desenho

- **Platão** segue o tipo de retrato atribuído a **Silânion**: segundo Diógenes Laércio (III, 25), o persa Mitrídates dedicou às Musas, na Academia, uma estátua de Platão feita por Silânion. O original se perdeu; conhecemos o tipo por cópias romanas (ex.: Museus Capitolinos, inv. MC 1377). Dele vêm o rosto largo, o cabelo ondulado penteado para a frente sobre a testa, a testa franzida e a barba cheia e ondulada com bigode caído.
- **Rosto largo e ombros largos:** Diógenes Laércio (III, 4) registra que o nome "Platão" (de *platýs*, largo) teria vindo do porte físico, segundo outros do estilo ou da testa larga. Fica como piada visual discreta, sem tomar partido.
- **Roupa:** quíton claro e **himátio** (manto) sobre o ombro esquerdo, descendo em diagonal pelo peito, com barra tecida. O vermelho é de **garança**, corante de lã conhecido na Antiguidade (Plínio, *História Natural* XIX, 17, § 47). Plausível, não documentado para o próprio Platão: não há fonte sobre a cor das roupas dele.
- **Expressão:** sobrancelha erguida, pálpebra meio caída e meio sorriso escondido no bigode. É o humor "calvosférico": cara de quem já ouviu esse argumento antes.
- **Sol em raios atrás dele:** alusão à analogia do Sol na *República* (VI, 507b–509c). Também é o amarelo marca-texto do canal, que faz o avatar aparecer a 48 px.
- **Cenário do banner:** oliveiras (a Academia era um bosque com oliveiras sagradas: Aristófanes, *Nuvens* 1005–1008) e a Acrópole com o Pártenon (447–432 a.C.) ao longe, que já existia no tempo de Platão. A Lua é a do piloto.
- **Nome e "dose":** no *Fedro* (274e–275a), Theuth oferece a escrita como *phármakon* (remédio) da memória e da sabedoria, e Tamus responde que ela é remédio da lembrança, não da memória. Daí o carimbo de bula: "Efeito colateral: pensar demais".

## Tipografia e cores

- Nome: **EB Garamond ExtraBold** (OFL); "SABER" na tarja amarela inclinada, como "A LUA" no piloto.
- Rótulos e carimbo: **Inter** Bold/ExtraBold (OFL).
- Cores: as do `src/marca/tema.ts` (noite `#0e1130`, pergaminho `#ecdcb4`, ouro `#d9a441`, marca-texto `#ffd23f`, caneta `#e8343a`). Platão: pele `#dba57d`, cabelo `#5b4b41`, himátio `#b8432f`, barra `#e2b04a`.
- O mesmo Platão está no elenco dos vídeos (`elenco.platao` em `src/marca/Personagem.tsx`).

## Regerar

```bash
npm run logo                        # refaz tudo em marca/
node ferramentas/logo.mjs --saida X # também copia para a pasta X
```

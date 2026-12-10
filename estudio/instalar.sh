#!/usr/bin/env bash
# Instala tudo o que o estúdio precisa (macOS e Linux) e faz um teste.
# Uso: cd estudio && bash instalar.sh
set -euo pipefail
cd "$(dirname "$0")"
ok()  { printf '\033[32m✔ %s\033[0m\n' "$*"; }
info(){ printf '\033[36m▶ %s\033[0m\n' "$*"; }
erro(){ printf '\033[31m✘ %s\033[0m\n' "$*"; exit 1; }

# 1. Node.js 20+
versao_node() { node -v 2>/dev/null | sed 's/v\([0-9]*\).*/\1/' || echo 0; }
if [ "$(versao_node)" -lt 20 ] 2>/dev/null || ! command -v node >/dev/null; then
  info "Instalando Node.js (LTS)…"
  if [ "$(uname)" = "Darwin" ]; then
    command -v brew >/dev/null || erro "Instale o Homebrew antes (https://brew.sh) e rode de novo."
    brew install node
  else
    # nvm instala no usuário, sem sudo
    curl -fsSL https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.3/install.sh | bash
    export NVM_DIR="$HOME/.nvm"; . "$NVM_DIR/nvm.sh"
    nvm install --lts
  fi
fi
ok "Node $(node -v)"

# 2. uv (gerenciador de Python): baixa o Python 3.12 sem mexer no Python do sistema
if ! command -v uv >/dev/null; then
  info "Instalando uv…"
  curl -LsSf https://astral.sh/uv/install.sh | sh
  export PATH="$HOME/.local/bin:$PATH"
fi
ok "uv $(uv --version | cut -d' ' -f2)"

# 3. Ambiente Python 3.12 com o Kokoro
if [ ! -x .venv/bin/python ]; then
  info "Criando .venv com Python 3.12…"
  uv venv -p 3.12 .venv
fi
info "Instalando Kokoro e dependências (pode levar alguns minutos)…"
extra=()
[ "$(uname)" = "Linux" ] && extra=(--extra-index-url https://download.pytorch.org/whl/cpu --index-strategy unsafe-best-match)
VIRTUAL_ENV="$PWD/.venv" uv pip install "${extra[@]}" -r requirements.txt
ok "Python $(.venv/bin/python -V | cut -d' ' -f2) + Kokoro"

# 4. Dependências do Remotion
info "npm install…"
npm install --loglevel=error
ok "Remotion instalado"

# 5. Teste: narra o piloto e renderiza um quadro
info "Teste: narração do piloto (na 1ª vez baixa o modelo, ~330 MB)…"
npm run -s narrar -- roteiros/aristarco-lua-piloto.md
npx remotion still aristarco-lua-piloto-16x9 out/teste.png --frame=200 --log=error
ok "Tudo pronto. Veja out/teste.png. Próximo passo: npm run dev (pré-visualizar) ou npm run render -- aristarco-lua-piloto"

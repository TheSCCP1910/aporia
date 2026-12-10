# Instala tudo o que o estúdio precisa (Windows 10/11) e faz um teste.
# Uso: clique com o botão direito > "Executar com o PowerShell", ou:
#   powershell -ExecutionPolicy Bypass -File instalar.ps1
$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot
function Ok($m)   { Write-Host "OK  $m" -ForegroundColor Green }
function Info($m) { Write-Host ">>  $m" -ForegroundColor Cyan }
function Recarregar-Path {
  $env:Path = [Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [Environment]::GetEnvironmentVariable("Path","User")
}

# 1. Node.js 20+
$nodeOk = $false
if (Get-Command node -ErrorAction SilentlyContinue) {
  $v = [int]((node -v).TrimStart("v").Split(".")[0]); $nodeOk = $v -ge 20
}
if (-not $nodeOk) {
  Info "Instalando Node.js LTS (winget)..."
  winget install -e --id OpenJS.NodeJS.LTS --accept-source-agreements --accept-package-agreements
  Recarregar-Path
}
Ok "Node $(node -v)"

# 2. uv (gerenciador de Python): baixa o Python 3.12 sem mexer no Python do sistema
if (-not (Get-Command uv -ErrorAction SilentlyContinue)) {
  Info "Instalando uv..."
  # winget primeiro: no PowerShell 5.1 o "irm ... | iex" pode receber bytes e não instalar nada
  winget install -e --id astral-sh.uv --accept-source-agreements --accept-package-agreements
  Recarregar-Path
  if (-not (Get-Command uv -ErrorAction SilentlyContinue)) {
    powershell -ExecutionPolicy Bypass -c "iex ([Text.Encoding]::UTF8.GetString((iwr https://astral.sh/uv/install.ps1 -UseBasicParsing).Content))"
    Recarregar-Path
  }
  $env:Path = "$env:USERPROFILE\.local\bin;$env:Path"
}
Ok "uv instalado"

# O uv falha ao instalar o Python se a pasta do usuário tiver acento (ex.: "Bênças").
# Nesse caso, guarda os Pythons do uv numa pasta só com ASCII.
if (-not $env:UV_PYTHON_INSTALL_DIR -and $env:APPDATA -match '[^\x00-\x7F]') {
  $env:UV_PYTHON_INSTALL_DIR = "$env:SystemDrive\uv\python"
}

# 3. Ambiente Python 3.12 com o Kokoro
if (-not (Test-Path ".venv\Scripts\python.exe")) {
  Info "Criando .venv com Python 3.12..."
  uv venv -p 3.12 .venv
}
Info "Instalando Kokoro e dependencias (pode levar alguns minutos)..."
$env:VIRTUAL_ENV = "$PWD\.venv"
uv pip install -r requirements.txt
Ok "Python + Kokoro (rascunho)"

# 4. Voz do canal: Chatterbox + conferente Whisper, num ambiente proprio
if (-not (Test-Path ".venv-chatterbox\Scripts\python.exe")) {
  Info "Criando .venv-chatterbox com Python 3.12..."
  uv venv -p 3.12 .venv-chatterbox
}
Info "Instalando Chatterbox (pode levar alguns minutos)..."
$env:VIRTUAL_ENV = "$PWD\.venv-chatterbox"
uv pip install -r requirements-chatterbox.txt
$env:VIRTUAL_ENV = "$PWD\.venv"
Ok "Chatterbox instalado"

# 5. Dependencias do Remotion e banco de efeitos sonoros (CC0)
Info "npm install..."
npm install --loglevel=error
npm run -s sons
Ok "Remotion e efeitos sonoros instalados"

# 6. Teste rapido: trilha e um quadro do piloto (a narracao ja vem pronta no repositorio)
Info "Teste: trilha e um quadro do piloto..."
npm run -s trilha -- aristarco-lua-piloto
npx remotion still aristarco-lua-piloto-16x9 out/teste.png --frame=200 --log=error
Ok "Tudo pronto. Veja out\teste.png. Proximo passo: npm run dev  ou  npm run render -- aristarco-lua-piloto"
Info "A 1a narracao com o Chatterbox baixa ~3,5 GB de modelos (voz + conferente). Depois fica tudo local."
Read-Host "Pressione Enter para fechar"

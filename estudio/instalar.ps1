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
  powershell -ExecutionPolicy Bypass -c "irm https://astral.sh/uv/install.ps1 | iex"
  Recarregar-Path
  $env:Path = "$env:USERPROFILE\.local\bin;$env:Path"
}
Ok "uv instalado"

# 3. Ambiente Python 3.12 com o Kokoro
if (-not (Test-Path ".venv\Scripts\python.exe")) {
  Info "Criando .venv com Python 3.12..."
  uv venv -p 3.12 .venv
}
Info "Instalando Kokoro e dependencias (pode levar alguns minutos)..."
$env:VIRTUAL_ENV = "$PWD\.venv"
uv pip install -r requirements.txt
Ok "Python + Kokoro"

# 4. Dependências do Remotion
Info "npm install..."
npm install --loglevel=error
Ok "Remotion instalado"

# 5. Teste: narra o piloto e renderiza um quadro
Info "Teste: narracao do piloto (na 1a vez baixa o modelo, ~330 MB)..."
npm run -s narrar -- roteiros/aristarco-lua-piloto.md
npx remotion still aristarco-lua-piloto-16x9 out/teste.png --frame=200 --log=error
Ok "Tudo pronto. Veja out\teste.png. Proximo passo: npm run dev  ou  npm run render -- aristarco-lua-piloto"
Read-Host "Pressione Enter para fechar"

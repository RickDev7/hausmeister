# Publicar: envia o commit local para GitHub (main) → Vercel faz deploy automático.
# Corre isto no PowerShell ou Terminal do Windows (não no agente), para o login abrir no browser.

$ErrorActionPreference = "Stop"
Set-Location (Split-Path $PSScriptRoot -Parent)

Write-Host ""
Write-Host "=== Hausmeister / Mullplaner — publicar em producao ===" -ForegroundColor Cyan
Write-Host ""
Write-Host "O repositorio e RickDev7/hausmeister."
Write-Host "No login do GitHub usa a conta RickDev7 (ou token com acesso a esse repo)."
Write-Host ""

$ahead = git rev-list --count origin/main..HEAD 2>$null
if ($ahead -eq "0") {
  Write-Host "Nada por enviar: main ja esta igual ao GitHub." -ForegroundColor Yellow
  exit 0
}

Write-Host "Commits por enviar: $ahead" -ForegroundColor Green
git log -1 --oneline
Write-Host ""

# Pedir credenciais novas ao Gestor de Credenciais Git
@"
protocol=https
host=github.com

"@ | git credential reject 2>$null

Write-Host "A iniciar git push (pode abrir o browser para login)..." -ForegroundColor Cyan
git push origin main

if ($LASTEXITCODE -eq 0) {
  Write-Host ""
  Write-Host "OK! Verifica o deploy em: https://vercel.com/dashboard" -ForegroundColor Green
  Write-Host "No telefone: atualiza o PWA apos 1-3 minutos." -ForegroundColor Green
} else {
  Write-Host ""
  Write-Host "Falhou. Se aparecer 'denied to RickSilva7', fechaste sessao GitHub errada." -ForegroundColor Red
  Write-Host "Token: https://github.com/settings/tokens/new (permissao repo)" -ForegroundColor Yellow
  exit 1
}
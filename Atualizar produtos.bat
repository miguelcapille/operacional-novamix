@echo off
chcp 65001 >nul
cd /d "%~dp0"

echo Buscando os produtos no CISS...
node --env-file=../televendas-novamix/server/.env ferramentas/atualizar-produtos.mjs

echo.
if errorlevel 1 (
  echo Não deu certo. A lista antiga continua como estava.
  echo Confira se este computador tem acesso ao banco do CISS.
) else (
  echo Lista atualizada. Publique o projeto para os celulares receberem.
)
echo.
pause

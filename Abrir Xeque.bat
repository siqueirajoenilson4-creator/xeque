@echo off
chcp 65001 >nul
title Xeque - deixe esta janela aberta enquanto joga
cd /d "%~dp0"
curl -s -o nul http://localhost:4173/ && start "" http://localhost:4173/ && exit /b
if not exist node_modules call npm install
if not exist dist call npm run build
echo.
echo  Para jogar no celular, abra nele o endereco "Network" que aparece abaixo.
echo  O celular precisa estar no mesmo Wi-Fi. Para encerrar, feche esta janela.
echo.
call npx vite preview --host --port 4173 --strictPort --open
pause

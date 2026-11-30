@echo off
title Peluqueria - Sistema de turnos
cd /d "%~dp0"

REM La primera vez instala lo necesario y construye la pantalla
if not exist servidor\node_modules (
  echo Instalando servidor...
  cd servidor && call npm install && cd ..
)
if not exist cliente\node_modules (
  echo Instalando pantalla...
  cd cliente && call npm install && cd ..
)
if not exist cliente\dist (
  echo Construyendo pantalla...
  cd cliente && call npm run build && cd ..
)

REM Abre el navegador a los 3 segundos (cuando el servidor ya arranco)
start "" cmd /c "timeout /t 3 >nul & start http://localhost:3005/panel"

cd servidor
node index.js
pause

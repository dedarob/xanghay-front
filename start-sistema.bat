@echo off
title Xanghay - Starting Application...
color 0A

echo.
echo ========================================
echo    🚀 XANGHAY - STARTING APPLICATION
echo ========================================
echo.

echo 📦 Checking dependencies...
if not exist "node_modules" (
    echo Installing dependencies...
    npm install
) else (
    echo Dependencies already installed.
)

echo.
echo 🔧 Starting application...
echo    - Frontend (build otimizado + vite preview)
echo    - Backend (Java JAR rodando em backend/)
echo    - Opening browser automatically
echo.

REM Inicia o backend a partir da pasta backend
start cmd /k "cd /d %~dp0backend && java -jar casamarmorista-0.0.1-SNAPSHOT.jar"

REM Inicia o frontend (build otimizado; o modo dev deixava tudo mais lento)
start cmd /k "cd /d %~dp0 && npm start"

REM Aguarda o frontend responder (o build leva alguns segundos), no maximo ~2 minutos
set /a TENTATIVAS=0
:aguardar_frontend
curl -s -o nul http://localhost:5173 && goto frontend_pronto
set /a TENTATIVAS+=1
if %TENTATIVAS% geq 120 goto frontend_pronto
ping 127.0.0.1 -n 2 > nul
goto aguardar_frontend
:frontend_pronto

REM Abre o navegador
start http://localhost:5173

echo.
echo Press any key to exit...
pause >nul 
@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo.
echo ======================================
echo    TRANS COPACABANA - PROTOTIPO IHC
echo ======================================
echo.
where node >nul 2>&1
if errorlevel 1 (
 echo ERROR: Node.js no esta instalado. Instala Node.js LTS y vuelve a ejecutar.
 pause
 exit /b 1
)
if not exist "node_modules" (
 echo Primera ejecucion: instalando dependencias con npm...
 call npm install
 if errorlevel 1 (
  echo No fue posible instalar las dependencias. Verifica tu conexion a Internet.
  pause
  exit /b 1
 )
)
echo.
echo Abre en el navegador http://localhost:5173
call npm run dev
pause

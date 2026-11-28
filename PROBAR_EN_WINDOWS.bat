@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo Ejecutando pruebas del prototipo...
call npm test
pause

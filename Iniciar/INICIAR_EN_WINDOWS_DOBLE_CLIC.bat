@echo off
:: Lanzador de Pupensios Post para Windows
:: Doble clic para abrir el punto de venta sin instalar nada.

title Pupensios Post POS
cd /d "%~dp0"

:: Ejecutar el script del servidor en PowerShell de forma transparente
powershell -NoProfile -ExecutionPolicy Bypass -File ".\.sistema\server.ps1"
exit

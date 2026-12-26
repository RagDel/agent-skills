@echo off
title Diorama
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js was not found. Open the HTML file in this folder instead, it needs nothing else.
  pause
  exit /b 1
)
node serve.mjs --open
pause

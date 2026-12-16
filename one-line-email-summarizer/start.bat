@echo off
title One-Line Email Summarizer (OLES)
cd /d "%~dp0"

echo ========================================================
echo   One-Line Email Summarizer (OLES)
echo ========================================================
echo Starting server on http://localhost:8000 ...
echo Opening browser...

start http://localhost:8000
python run_server.py

pause

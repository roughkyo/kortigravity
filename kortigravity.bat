@echo off
chcp 65001 > nul
setlocal
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0patch_files\kortigravity_runner.ps1" %*
exit /b %errorlevel%

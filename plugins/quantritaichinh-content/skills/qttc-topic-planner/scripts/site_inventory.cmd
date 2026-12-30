@echo off
rem Launcher da nen tang: uu tien Python 3, khong co thi dung Node.js 18+.
set "DIR=%~dp0"
where python3 >nul 2>nul
if %ERRORLEVEL%==0 (
  python3 "%DIR%site_inventory.py" %*
  exit /b %ERRORLEVEL%
)
where py >nul 2>nul
if %ERRORLEVEL%==0 (
  py -3 "%DIR%site_inventory.py" %*
  exit /b %ERRORLEVEL%
)
where node >nul 2>nul
if %ERRORLEVEL%==0 (
  node "%DIR%site_inventory.mjs" %*
  exit /b %ERRORLEVEL%
)
echo Can Python 3 hoac Node.js 18+ de chay site_inventory 1>&2
exit /b 127

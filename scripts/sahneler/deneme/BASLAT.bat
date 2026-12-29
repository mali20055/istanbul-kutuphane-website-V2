@echo off
rem CRLF, UTF-8, BOM yok. Turkce satirlar chcp 65001 sonrasinda ve goto kullanmadan yazilir.
setlocal DisableDelayedExpansion
title Sehrin Hikayesi
set "BETIK=%~dp0dosyalar\sunucu.ps1"
set "PS=%SystemRoot%\System32\WindowsPowerShell\v1.0\powershell.exe"
set "HATA="
if not exist "%BETIK%" set "HATA=zip"
if not defined HATA if not exist "%PS%" set "HATA=ilke"
if not defined HATA "%PS%" -NoLogo -NoProfile -ExecutionPolicy Bypass -File "%BETIK%" 2>nul
if not defined HATA if not errorlevel 1 exit /b 0
if not defined HATA if errorlevel 2 exit /b 0
rem Kod 1: betik hic baslayamadi. Indirme isaretini kaldirip bir kez daha dene.
if not defined HATA "%PS%" -NoLogo -NoProfile -Command "Unblock-File -LiteralPath $env:BETIK" 2>nul
if not defined HATA "%PS%" -NoLogo -NoProfile -ExecutionPolicy Bypass -File "%BETIK%"
if not defined HATA if not errorlevel 1 exit /b 0
if not defined HATA if errorlevel 2 exit /b 0
if not defined HATA set "HATA=ilke"
chcp 65001 >nul
echo.
if "%HATA%"=="zip" echo   Deneme ZIP dosyasının içinden açılamaz.
if "%HATA%"=="zip" echo.
if "%HATA%"=="zip" echo   1. Bu pencereyi kapat.
if "%HATA%"=="zip" echo   2. ZIP dosyasına sağ tıkla, "Tümünü ayıkla" de.
if "%HATA%"=="zip" echo   3. Çıkan klasördeki BASLAT dosyasına çift tıkla.
if "%HATA%"=="ilke" echo   Bu bilgisayarda yönetici ilkesi PowerShell betiklerini engelliyor.
if "%HATA%"=="ilke" echo   İş ya da okul bilgisayarlarında olur. Paketi kendi bilgisayarında dene.
if "%HATA%"=="ilke" echo   Olmazsa bu pencerenin ekran görüntüsünü gönder.
echo.
echo   Kapatmak için bir tuşa bas.
pause >nul

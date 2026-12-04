@echo off
title EuroFishHub - Priprema za Android Studio (.aab)
echo ==========================================================
echo  EuroFishHub - Priprema Android Studio projekta (Capacitor)
echo ==========================================================
echo.
echo 1/3 Instalacija zavisnosti (npm install)...
call npm install
if errorlevel 1 goto :err
echo.
echo 2/3 Pravljenje web build-a i Android projekta (npm run android:init)...
call npm run android:init
if errorlevel 1 goto :err
echo.
echo 3/3 Otvaranje u Android Studiju (npm run android:open)...
call npm run android:open
echo.
echo Gotovo! U Android Studiju izaberi: Build -^> Generate Signed App Bundle or APK -^> Android App Bundle (.aab)
pause
exit /b 0
:err
echo.
echo GRESKA: Proveri da su instalirani Node.js (v20+) i Android Studio.
pause
exit /b 1

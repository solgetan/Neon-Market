@echo off
chcp 65001 >nul
title Neon Market - Сброс базы данных
color 0E

echo.
echo  ================================================================
echo               СБРОС БАЗЫ ДАННЫХ К ДЕМО-СОСТОЯНИЮ
echo  ================================================================
echo  [!] Это удалит ВСЕ ваши данные: товары, пользователей, заказы.
echo  [!] Останутся только демо-данные из сидера.
echo.
choice /c yn /m "Продолжить?"
if errorlevel 2 (
    echo  Отменено.
    pause
    exit /b
)

cd /d "%~dp0"
set "PATH=%~dp0node-portable;%PATH%"

echo.
echo  [*] Удаляю старую БД...
if exist "prisma\dev.db" del /q "prisma\dev.db"
if exist "prisma\dev.db-journal" del /q "prisma\dev.db-journal"

echo  [*] Создаю новую и заполняю демо-данными...
call npx prisma db push --skip-generate
if errorlevel 1 (
    echo  [!] Ошибка создания БД
    pause
    exit /b 1
)

node prisma\seed.js
if errorlevel 1 (
    echo  [!] Ошибка заполнения данными
    pause
    exit /b 1
)

echo.
echo  ================================================================
echo   Готово! БД сброшена к демо-состоянию.
echo  ================================================================
pause

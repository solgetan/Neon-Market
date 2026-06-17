@echo off
chcp 65001 >nul
title Neon Market - Маркетплейс цифровых товаров
color 0B

echo.
echo  ================================================================
echo                   NEON MARKET - ЗАПУСК
echo  ================================================================
echo.

REM Переходим в папку с этим скриптом (работает с любого места/флешки)
cd /d "%~dp0"

REM Проверяем, что portable Node.js на месте
if not exist "node-portable\node.exe" (
    echo  [!] НЕ НАЙДЕН node-portable\node.exe
    echo  [!] Скачайте папку целиком или восстановите node-portable.
    echo.
    pause
    exit /b 1
)

REM Добавляем portable Node в PATH (только для этого окна)
set "PATH=%~dp0node-portable;%PATH%"

echo  [*] Используется портативный Node.js...
node --version | findstr /r "." >nul
if errorlevel 1 (
    echo  [!] Node.js не запускается. Возможно, файлы повреждены.
    pause
    exit /b 1
)

echo  [*] Проверяю зависимости...
if not exist "node_modules\next" (
    echo  [*] Зависимости не найдены, устанавливаю (нужно интернет)...
    call npm install --no-audit --no-fund
    if errorlevel 1 (
        echo  [!] Ошибка установки. Проверьте интернет-соединение.
        pause
        exit /b 1
    )
)

echo  [*] Проверяю базу данных...
if not exist "prisma\dev.db" (
    echo  [*] БД не найдена, создаю и заполняю демо-данными...
    call npx prisma db push --skip-generate
    node prisma\seed.js
)

echo  [*] Запускаю сервер...
echo.
echo  ================================================================
echo   Готово! Откройте в браузере:  http://localhost:3000
echo.
echo   Демо-аккаунты:
echo     Админ:      admin@market.local  /  admin123
echo     Менеджер:   manager@market.local / manager123
echo     Пользователь: user@market.local  /  user123
echo  ================================================================
echo.
echo  [ Для остановки сервера закройте это окно или нажмите Ctrl+C ]
echo.

REM Запускаем dev-сервер (горячая перезагрузка, удобнее для разработки)
call npm run dev

pause

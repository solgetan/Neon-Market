# 🌐 Neon Market — Маркетплейс цифровых товаров

Полноценный маркетплейс цифровых товаров с тёмной неоновой темой, тремя ролями пользователей и полным функционалом покупки/продажи цифрового контента.

![Стек](https://img.shields.io/badge/Next.js-14-black?logo=next.js) ![Prisma](https://img.shields.io/badge/Prisma-6-2D3748?logo=prisma) ![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript) ![Tailwind](https://img.shields.io/badge/TailwindCSS-3-38B2AC?logo=tailwindcss)

---

## 🚀 Быстрый старт

### Требования

- **Node.js 18+** (в проекте включена portable-версия Node.js 22 LTS в папке `node-portable/`)
- npm 10+

### Установка и запуск

```bash
# 1. Установить зависимости
npm install

# 2. Инициализировать базу данных SQLite
npx prisma db push

# 3. Загрузить демо-данные (категории, товары, пользователи)
npm run db:seed

# 4. Запустить сервер разработки
npm run dev
```

Откройте [http://localhost:3000](http://localhost:3000) в браузере.

> **Примечание:** Portable Node.js в `node-portable/` — для систем без установленного Node.js. Если Node.js установлен глобально, папку `node-portable/` можно удалить.

---

## 👤 Демо-аккаунты

| Роль | Email | Пароль | Описание |
|------|-------|--------|----------|
| 👑 Админ | `admin@market.local` | `admin123` | Полный доступ ко всем функциям |
| 🔧 Менеджер | `manager@market.local` | `manager123` | Магазин «PixelForge Studio», 6 товаров |
| 🔧 Менеджер 2 | `manager2@market.local` | `manager123` | Магазин «ByteWorks 3D», 6 товаров |
| 👤 Пользователь | `user@market.local` | `user123` | Баланс: 500 ₽, есть демо-покупка |

---

## 🎨 Цветовая схема

Тёмная неоновая тема:

- **Фон:** `#0f172a` (slate-900) с градиентными радиальными подсветками
- **Карточки:** `#1e293b` (slate-800) с backdrop-blur
- **Primary акцент:** фиолетовый неон `#a855f7` с glow-эффектами
- **Secondary:** розовый `#ec4899` / фуксия `#c026d3`
- **Третичный:** циан `#22d3ee`

---

## 📁 Структура проекта

```
src/
├── app/                        # Next.js App Router
│   ├── page.tsx                # Главная (hero, категории, хиты)
│   ├── layout.tsx              # Корневой layout
│   ├── globals.css             # Глобальные стили + тёмная тема
│   ├── catalog/                # Каталог с фильтрами и пагинацией
│   │   └── page.tsx
│   ├── product/[slug]/         # Страница товара
│   │   └── page.tsx
│   ├── login/                  # Вход
│   ├── register/               # Регистрация
│   ├── cart/                   # Корзина
│   ├── checkout/               # Оформление покупки
│   ├── profile/                # Личный кабинет (layout + подпункты)
│   │   ├── layout.tsx
│   │   ├── page.tsx            # Обзор профиля
│   │   ├── favorites/          # Избранное
│   │   ├── purchases/          # Мои покупки (скачивание)
│   │   └── balance/            # Пополнение баланса
│   ├── manager/                # Кабинет менеджера
│   │   ├── layout.tsx
│   │   ├── products/           # Список товаров
│   │   ├── products/new/       # Создание товара
│   │   ├── products/[id]/edit/ # Редактирование товара
│   │   └── statistics/         # Статистика продаж
│   ├── admin/                  # Админ-панель
│   │   ├── layout.tsx
│   │   ├── users/              # Управление пользователями
│   │   ├── categories/         # Управление категориями
│   │   └── shops/              # Управление магазинами
│   └── api/                    # API-роуты
│       ├── auth/[...nextauth]/ # NextAuth
│       ├── register/           # Регистрация
│       ├── me/                 # Текущий пользователь
│       ├── products/           # CRUD товаров
│       ├── categories/         # CRUD категорий
│       ├── favorites/          # Избранное
│       ├── ratings/            # Рейтинги
│       ├── cart/               # Корзина
│       ├── checkout/           # Оформление покупки
│       ├── downloads/[id]/     # Скачивание файлов
│       ├── balance/topup/       # Пополнение баланса
│       ├── upload/             # Загрузка файлов
│       ├── manager/statistics/  # Статистика менеджера
│       ├── admin/users/        # CRUD пользователей
│       └── admin/shops/        # CRUD магазинов
├── components/
│   ├── ui/                     # Базовые UI-компоненты
│   │   ├── Button.tsx
│   │   ├── Card.tsx
│   │   ├── Input.tsx           (Input + Textarea + Select)
│   │   ├── Badge.tsx
│   │   ├── Modal.tsx
│   │   ├── StarRating.tsx
│   │   ├── Toast.tsx           (уведомления)
│   │   ├── ProductImage.tsx    (SVG-генератор плейсхолдеров)
│   │   └── EmptyState.tsx
│   ├── layout/                 # Header, Footer
│   ├── product/                # ProductCard, CatalogFilters, ProductActions, CartActions
│   ├── profile/                # ProfileNav
│   ├── manager/                # DeleteProductButton
│   ├── admin/                  # DeleteButton
│   └── Providers.tsx           (SessionProvider)
├── lib/
│   ├── prisma.ts               # Prisma singleton
│   ├── auth.ts                 # NextAuth конфигурация
│   ├── session.ts              # Хелперы getSession / requireUser / requireRole
│   ├── format.ts               # formatPrice, formatFileSize, slugify
│   └── queries.ts              # fetchCatalog, toCardData
├── types/
│   └── next-auth.d.ts          # Расширение типов NextAuth
├── middleware.ts                # Защита роутов
prisma/
├── schema.prisma               # Схема БД
├── seed.js                     # Сидирование данных
public/
└── uploads/                    # Загруженные файлы
    ├── products/               # Файлы товаров
    └── previews/               # Превью-картинки
```

---

## 🔑 Роли и функции

### 👤 Пользователь
- Просмотр каталога с фильтрами (поиск, категория, цена, сортировка)
- Страница товара: описание, рейтинг, магазин
- Избранное ❤️ — добавлять/удалять
- Рейтинг ★ — ставить оценку 1–5
- Корзина 🛒 — добавлять/удалять товары
- Покупка за баланс (чекаут со списанием)
- Скачивание купленных файлов
- Пополнение баланса (демо-режим, без платёжной системы)
- Личный кабинет с историей покупок

### 🔧 Менеджер магазина
- CRUD товаров своего магазина (создание, редактирование, удаление)
- Загрузка превью-картинки и файла товара
- Публикация/черновик
- Статистика: продажи, выручка, скачивания, средний рейтинг, топ товаров
- Фильтрация и просмотр списка своих товаров

### 👑 Администратор
- CRUD пользователей (создание менеджеров с магазинами, удаление)
- CRUD категорий (с иконками-эмодзи)
- CRUD магазинов (привязка к менеджеру)
- Просмотр списка пользователей с ролями, балансами, количеством заказов
- Доступ ко всем функциям менеджера и пользователя

---

## 🛠 Технический стек

| Технология | Назначение |
|-----------|-----------|
| **Next.js 14** (App Router) | Full-stack фреймворк: SSR-страницы + API-роуты |
| **TypeScript** | Типобезопасность |
| **Prisma + SQLite** | ORM и база данных (файл `prisma/dev.db`) |
| **NextAuth.js** | Аутентификация (Credentials, JWT-сессии) |
| **TailwindCSS** | Стилизация с кастомной неоновой палитрой |
| **Zustand** | Состояние toast-уведомлений |
| **Zod** | Валидация входных данных API |
| **bcryptjs** | Хеширование паролей |

---

## 📝 Полезные команды

```bash
npm run dev           # Сервер разработки (http://localhost:3000)
npm run build         # Production-сборка
npm run db:push       # Синхронизировать схему Prisma с БД
npm run db:seed       # Загрузить демо-данные
npm run db:studio     # Prisma Studio — визуальный просмотр БД
```

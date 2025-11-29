# Astro с интеграцией PocketBase

Проект Astro с готовой системой аутентификации на основе PocketBase.

## 🚀 Структура проекта

В проекте добавлены следующие компоненты для работы с аутентификацией:

```text
/
├── public/
│   └── favicon.svg
├── src
│   ├── assets
│   │   └── astro.svg
│   ├── components
│   │   ├── Header.astro
│   │   └── Welcome.astro
│   ├── layouts
│   │   └── Layout.astro
│   ├── lib
│   │   ├── auth.ts
│   │   └── pocketbase.ts
│   ├── pages
│   │   ├── api/
│   │   │   ├── login.ts
│   │   │   ├── register.ts
│   │   │   └── logout.ts
│   │   ├── index.astro
│   │   ├── login.astro
│   │   ├── profile.astro
│   │   └── register.astro
│   └── styles
│       └── global.css
├── tailwind.config.js
└── package.json
```

## 🧞 Команды

Все команды выполняются из корня проекта из терминала:

| Command                   | Action                                           |
| :------------------------ | :----------------------------------------------- |
| `bun install`             | Установка зависимостей                            |
| `bun dev`             | Запуск локального сервера разработки на `localhost:3000`      |
| `bun build`           | Сборка продакшн-версии сайта в `./dist/`          |
| `bun preview`         | Предварительный просмотр сборки локально, перед деплоем     |
| `bun astro ...`       | Запуск CLI команд, например `astro add`, `astro check` |
| `bun astro -- --help` | Справка по использованию Astro CLI                     |

## 📚 Интеграция с PocketBase

Проект включает в себя:

- Интеграцию с PocketBase через клиентскую библиотеку
- Страницы аутентификации (вход, регистрация)
- Страницу профиля пользователя
- API routes для обработки аутентификации
- Функции для проверки аутентификации и управления сессией

## Запуск приложения

1. Убедитесь, что сервер PocketBase запущен (обычно на порту 8090)
2. Установите зависимости: `bun install`
3. Запустите приложение: `bun dev`

## 👀 Хотите узнать больше?

Ознакомьтесь с [документацией Astro](https://docs.astro.build) или присоединяйтесь к [нашему серверу Discord](https://astro.build/chat).

# Nuxt Kanban — Full-Stack Task Management Board

Интерактивная канбан-доска для управления задачами (аналог Trello), разработанная на стеке **Nuxt 4**, **Vue 3**, **TypeScript**, **Pinia**, **Tailwind CSS** и **Prisma ORM**. Включает аутентификацию пользователей, валидацию данных на сервере, оптимистичный UI при перетаскивании карточек и полный CRUD.

**Технологический стек:**  
🟢 **Nuxt 4** &nbsp;|&nbsp; 💚 **Vue 3** &nbsp;|&nbsp; 🔷 **TypeScript 5** &nbsp;|&nbsp; 🍍 **Pinia** &nbsp;|&nbsp; 🎨 **Tailwind CSS** &nbsp;|&nbsp; 🔺 **Prisma 6** &nbsp;|&nbsp; 🐘 **PostgreSQL**

---

## ✨ Основной функционал

* **Аутентификация и защита маршрутов (`nuxt-auth-utils` + `middleware`):**
  * Регистрация и вход пользователей с криптографическим хешированием паролей (`hashPassword` / `verifyPassword`).
  * Хранение сессии в зашифрованных HTTP-only cookies.
  * Защита клиентских маршрутов через route middleware и проверка прав доступа (`userId`) на каждый API-запрос.
  * Автоматическое создание стартовой доски с колонками (*To Do*, *In Progress*, *Done*) для нового пользователя.
* **Полный CRUD для колонок и карточек:**
  * **Create (`POST`):** создание новых колонок и задач с выбором приоритета (*Low*, *Medium*, *High*) и описанием.
  * **Read (`GET`):** загрузка иерархии доски, колонок и задач с сортировкой по позиции.
  * **Update (`PATCH`):** редактирование содержимого и приоритета карточки в модальном окне, а также перетаскивание задач между колонками (Drag-and-Drop).
  * **Delete (`DELETE`):** удаление отдельных карточек и целых колонок с каскадной очисткой в БД.
* **Оптимистичный UI и управление состоянием (`Pinia`):**
  * Централизованное хранилище `useBoardStore` мгновенно обновляет интерфейс при перетаскивании карточки и синхронизирует состояние с сервером в фоне.
* **Серверная валидация (`Zod`):**
  * Строгая проверка всех входящих данных в Nitro API роутах перед записью в базу.

---

## 📁 Структура проекта

```text
nuxt-kanban/
├── app/
│   ├── middleware/          # Защита приватных маршрутов (auth.ts)
│   ├── pages/               # Страницы приложения (index.vue — доска, login.vue — вход/регистрация)
│   └── stores/              # Хранилище состояния Pinia (board.ts)
├── prisma/
│   ├── migrations/          # Миграции PostgreSQL
│   └── schema.prisma        # Реляционная схема (User -> Board -> Column -> Card)
└── server/
    ├── api/
    │   ├── auth/            # Регистрация, вход, выход (register, login, logout)
    │   ├── board/           # Получение доски пользователя (index.get.ts)
    │   ├── cards/           # CRUD карточек (index.post.ts, [id].patch.ts, [id].delete.ts)
    │   └── columns/         # CRUD колонок (index.post.ts, [id].delete.ts)
    └── utils/               # Singleton-клиент Prisma (prisma.ts)
```

---

## 🚀 Локальный запуск

1. **Клонируйте репозиторий и установите зависимости:**
   ```bash
   git clone <URL_вашего_репозитория>
   cd nuxt-kanban
   npm install
   ```

2. **Настройте переменные окружения (`.env`):**
   ```env
   DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/nuxt_kanban?schema=public"
   NUXT_SESSION_PASSWORD="super-secret-password-at-least-32-characters-long"
   ```

3. **Примените миграции Prisma и запустите проект:**
   ```bash
   npx prisma migrate dev
   npm run dev
   ```
   Приложение откроется по адресу `http://localhost:3000`.

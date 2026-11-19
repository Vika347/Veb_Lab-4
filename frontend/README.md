# Лабораторная №4 — объединённый frontend (Svelte 5 + RxJS)

В этой версии используются файлы напарницы для всех операций со студентами и ранее
подготовленная инфраструктура для авторизации, JWT, маршрутов и Docker.

## Части команды

**Человек 1 — студенты**

- `src/pages/Students.svelte`, `src/pages/StudentDetails.svelte`
- `src/components/StudentTable.svelte`, `StudentFilters.svelte`, `StudentForm.svelte`,
  `Pagination.svelte`, `LoadingSpinner.svelte`
- `src/services/studentsApi.js` (из `studentApi.js`, имя исправлено)
- `src/rxjs/studentSearch.js` (из `studentSerch.js`, имя исправлено)
- `src/utils/validation.js`

Оставлены оригинальные комментарии напарницы. Сохранены GET/QUERY, POST, PUT,
DELETE; дополнительно добавлена экспортируемая функция PATCH. Поиск работает
через RxJS: `debounceTime(400)` + `switchMap`.

**Человек 2 — авторизация и запуск**

- `src/pages/Login.svelte`, `Register.svelte`, `Profile.svelte`
- `src/auth/auth.svelte.js` — глобальное состояние через Runes
- `src/api/apiClient.js`, `authApi.js` — JWT, автоматическое обновление access-токена
- `src/App.svelte` — маршруты `/students`, `/students/new`, `/students/:id`,
  `/students/:id/edit`, `/login`, `/register`, `/profile`; ограничения ADMIN/USER
- `src/app.css`, Vite, Nginx и общий Docker Compose (последние два остаются в корне проекта)

## Запуск локально

Если Java backend доступен по `http://localhost:8081`:

```bash
cd frontend
npm install
npm run dev
```

При общем Docker Compose из корня проекта запускаются frontend + Payara + PostgreSQL.
Не копируй `.env` внутрь frontend и не выкладывай секреты в Git.

## Исправления для интеграции

1. Согласованы имена импортов и расположение JavaScript-модулей.
2. API студентов использует общий `apiClient.js`, который сам сериализует JSON:
   иначе тело QUERY/POST/PUT было бы сериализовано дважды.
3. Добавлены недостающие маршруты формы и проверка роли ADMIN.
4. В форме ИСУ ограничен шестью символами, комната — тремя; проверка цифр
   остаётся в `src/utils/validation.js`.
5. В таблице из 8 колонок исправлены CSS-подписи адаптивной версии.
6. Если сервер вернул пустую страницу после пагинации, интерфейс возвращается
   на предыдущую страницу.

## Проверка перед сдачей

```bash
cd frontend
npm install
npm run build
```

Дополнительно вручную проверь вход USER и ADMIN, CRUD, форму, фильтры с тремя и более
условиями (QUERY), поиск, пагинацию, роль, обновление токенов и запуск через Docker.

Это интеграция на основе ранее подготовленного frontend, а не экспорт свежей
локальной папки с Mac. Перед заменой своей папки сохрани её резервную копию.

# Лабораторная работа №4 — управление студентами

Frontend на **Svelte 5 + RxJS**, backend на **Java Jakarta EE (Payara)**, база данных — **PostgreSQL 17**.

Приложение поддерживает регистрацию и вход с JWT (access- и refresh-токены), роли USER/ADMIN, просмотр, поиск, фильтрацию, сортировку и пагинацию студентов, а также добавление, редактирование и удаление записей администратором.

## Структура проекта

```text
veb_lab4/
├── frontend/             # Svelte 5 + RxJS, Nginx
├── backend/              # Java Jakarta EE, Maven, Payara
├── docker-compose.yml    # Общий запуск трёх сервисов
├── .env.example          # Пример переменных окружения
└── README.md
```

В папке `backend/docs/` находятся спецификации API и коллекция Postman. Подробности реализации Java описаны в `backend/README.md`.

## Запуск всего приложения через Docker

Необходим установленный и запущенный Docker Desktop.

1. Открыть терминал в корне `veb_lab4`.
2. Создать файл `.env` из примера, **если его ещё нет**:

   ```bash
   cp .env.example .env
   ```

3. В `.env` задать свои `POSTGRES_PASSWORD` и `JWT_SECRET` (не публиковать их).
4. Запустить сборку и контейнеры:

   ```bash
   docker compose up --build
   ```

5. Открыть сайт: **http://127.0.0.1:8080**.

Nginx раздаёт собранный frontend и направляет запросы `/student-management/api/` к контейнеру Payara. Важно открывать сайт именно через `127.0.0.1`: на некоторых Mac имя `localhost` может разрешаться в IPv6 и попадать на другой локальный процесс.

### Адреса сервисов

| Сервис | Адрес на компьютере |
|---|---|
| Frontend (Nginx) | http://127.0.0.1:8080 |
| Java REST API (для проверки) | http://127.0.0.1:8081/student-management/api |
| PostgreSQL | 127.0.0.1:5433 |

Для проверки проксирования API без токена можно выполнить:

```bash
curl -i http://127.0.0.1:8080/student-management/api/students
```

Ожидается `401 Unauthorized`: это означает, что запрос дошёл до защищённого Java API.

## Полезные команды

Выполнять **из корня `veb_lab4`**:

```bash
docker compose ps                    # Состояние контейнеров
docker compose logs --tail=100 payara # Логи backend
docker compose logs --tail=100 frontend # Логи Nginx
docker compose up -d --build frontend # Пересобрать только frontend
docker compose down                  # Остановить контейнеры
```

Данные PostgreSQL хранятся в Docker-томе `backend_postgres_data` и сохраняются при обычном `docker compose down`. **Не используйте `docker compose down -v`, если данные нужно сохранить.** Скрипт `backend/docker/init.sql` выполняется только при первой инициализации пустой базы.

## Локальная разработка frontend

При запущенном backend можно работать с Svelte без пересборки Docker:

```bash
cd frontend
npm install
npm run dev
```

Открыть адрес, который покажет Vite (обычно `http://localhost:5173`). Проксирование API для этого режима находится в `frontend/vite.config.js`.

## Безопасность

- Не добавляйте файлы `.env` с паролями и JWT-секретами в Git.
- Публикуйте только `.env.example` с примерными значениями.
- Если `backend/.env` ранее отслеживался Git, выполните из `backend`: `git rm --cached .env`, а также оставьте `.env` в `.gitignore`.
- Если секреты уже были опубликованы в репозитории, необходимо заменить их: удаление файла из текущего коммита не очищает историю Git.

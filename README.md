# Shop Catalog API

REST API учебного каталога товаров: товары, категории, характеристики и остатки на складе. Проект демонстрирует CRUD, PostgreSQL, Prisma ORM, регистрацию и вход с ролями.

**Стек:** Node.js (ES Modules), Express 5, PostgreSQL, Prisma 7, Argon2id, JWT.

## Установка

Требуются Node.js 20.19+, 22.12+ or 24+, npm, PostgreSQL 14+ и Git.

```bash
git clone <ссылка-на-репозиторий>
cd "api catalog"
npm install
```

Создайте БД PostgreSQL, например `shop_db`. Скопируйте `.env.example` в `.env` и укажите параметры БД и JWT:

```env
DATABASE_URL="postgresql://shop_user:your_password@localhost:5432/shop_db?schema=public"
JWT_SECRET="replace-with-a-random-secret-at-least-32-characters-long"
JWT_ISSUER="shop-catalog-api"
JWT_AUDIENCE="shop-catalog-client"
JWT_EXPIRES_IN="1h"
PORT=3000
```

Создать случайный секрет: `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`. Не коммитьте `.env`.

```bash
npm run db:deploy
npm run prisma:generate
npm run db:seed
npm run dev
```

Для запуска используйте `npm start`; проверка — `GET http://localhost:3000/api/health`. Создать миграцию разработки: `npm run db:migrate -- --name имя_изменения`. Просмотр данных: `npm run db:studio`.

## Структура базы данных

![ER-диаграмма каталога товаров: User, categories и products, первичные и внешние ключи, связь категории с товарами](docs/erd.svg)

`User` содержит имя, уникальный email, Argon2id-хеш пароля и роль. `categories` группирует товары. `products` хранит цену в тенге, описание, JSON-характеристики и числовой остаток `stock_quantity`. Миграция преобразует старый флаг `in_stock` в остаток 1 или 0 и удаляет его. Категория содержит много товаров, а товар может относиться к одной категории. При удалении категории товар сохраняется, а `category_id` становится `null`.

## Роли

Гости могут читать каталог и категории. Регистрация назначает только роль `user`; пользователь читает профиль, а изменять товары и создавать категории может только `admin`. Передавайте JWT в `Authorization: Bearer <token>`. Отсутствующий/неверный JWT — `401`, недостаточная роль — `403`. Хеш пароля и JWT-секрет не возвращаются и не пишутся в обычный лог.

Для первого администратора зарегистрируйте пользователя и выполните от имени владельца БД:

```sql
UPDATE users SET role = 'admin' WHERE email = 'admin@example.com';
```

Войдите снова для получения JWT администратора. Публичный API не позволяет назначить роль.

## API

Все запросы и ответы используют JSON. Цена — целое число в тенге.

### Аутентификация и пользователи

| Метод и URL | Доступ | Назначение | Статусы |
|---|---|---|---|
| `GET /api/health` | Гость | Проверка сервера | 200, 500 |
| `POST /api/auth/register` | Гость | Регистрация | 201, 400, 409, 500 |
| `POST /api/auth/login` | Гость | Вход, JWT | 200, 400, 401, 500 |
| `GET /api/auth/me` | user/admin | Профиль | 200, 401, 500 |
| `GET /api/users/me` | user/admin | Профиль | 200, 401, 404, 500 |
| `GET /api/users` | admin | Список без хешей | 200, 401, 403, 500 |

Пример регистрации: `{"name":"Alex Smith","email":"alex@example.com","password":"correct-horse-42"}`. Имя 2–100 символов, пароль 8–128. Успешный вход возвращает `{"user":{"id":1,"name":"Alex Smith","email":"alex@example.com","role":"user"},"accessToken":"<jwt>"}`. Неверные email и пароль имеют одинаковое сообщение.

### Товары

| Метод и URL | Доступ | Назначение | Статусы |
|---|---|---|---|
| `GET /api/products` | Гость | Список с категориями | 200, 500 |
| `GET /api/products/:id` | Гость | Товар по ID | 200, 400, 404, 500 |
| `GET /api/products/with-categories` | Гость | Список через Prisma include | 200, 500 |
| `GET /api/products/by-category?name=Ноутбуки` | Гость | Фильтр по категории | 200, 400, 500 |
| `GET /api/products/by-category-id/:id` | Гость | Фильтр по категории | 200, 400, 500 |
| `POST /api/products` | admin | Создать | 201, 400, 401, 403, 404, 409, 500 |
| `PATCH /api/products/:id` | admin | Частично изменить | 200, 400, 401, 403, 404, 409, 500 |
| `DELETE /api/products/:id` | admin | Удалить | 204, 400, 401, 403, 404, 409, 500 |

Создание (категория должна существовать):

```json
{"name":"Laptop Pro","price":420000,"description":"Рабочий ноутбук","category_id":1,"characteristics":{"brand":"Example","ram":"16 GB"},"stockQuantity":8}
```

Обязательные поля: `name`, `price`, `category_id`. Также доступны `description`, `characteristics` (JSON-объект), `stockQuantity` (целое неотрицательное число). PATCH принимает любое непустое подмножество этих полей.

Ответ `201` для этого примера:

```json
{"id":1,"name":"Laptop Pro","price":420000,"description":"Рабочий ноутбук","characteristics":{"brand":"Example","ram":"16 GB"},"stockQuantity":8,"category_id":1,"categories":{"id":1,"name":"Ноутбуки"}}
```

### Категории

| Метод и URL | Доступ | Назначение | Статусы |
|---|---|---|---|
| `GET /api/categories` | Гость | Список | 200, 500 |
| `GET /api/categories/:id` | Гость | Категория с товарами | 200, 400, 404, 500 |
| `GET /api/categories/with-products` | Гость | Список через Prisma include | 200, 500 |
| `POST /api/categories` | admin | Создать, тело `{"name":"Ноутбуки"}` | 201, 400, 401, 403, 409, 500 |

Ошибки — JSON `{"message":"..."}`: 400 — ввод/JSON; 401 — аутентификация; 403 — права; 404 — маршрут/запись; 409 — конфликт БД; 500 — внутренняя ошибка.

## Проверка API (curl)

Запустите сервер. Зарегистрируйте пользователя, войдите и скопируйте `accessToken`:

```bash
curl -i -X POST http://localhost:3000/api/auth/register -H 'Content-Type: application/json' -d '{"name":"Alex Smith","email":"alex@example.com","password":"correct-horse-42"}'
curl -i -X POST http://localhost:3000/api/auth/login -H 'Content-Type: application/json' -d '{"email":"alex@example.com","password":"correct-horse-42"}'
# Неверный пароль: 401 с тем же сообщением, что и неизвестный email
curl -i -X POST http://localhost:3000/api/auth/login -H 'Content-Type: application/json' -d '{"email":"alex@example.com","password":"wrong-password"}'
# Без JWT: 401; с JWT пользователя на admin-маршруте: 403
curl -i -X POST http://localhost:3000/api/products -H 'Content-Type: application/json' -d '{"name":"Demo","price":1,"category_id":1}'
curl -i -X POST http://localhost:3000/api/products -H 'Content-Type: application/json' -H 'Authorization: Bearer <user-token>' -d '{"name":"Demo","price":1,"category_id":1}'
```

Повысив роль через SQL выше, войдите заново. CRUD-сценарий с JWT администратора (замените ID на созданный):

```bash
# CREATE
curl -i -X POST http://localhost:3000/api/products -H 'Content-Type: application/json' -H 'Authorization: Bearer <admin-token>' -d '{"name":"Demo","price":2500,"category_id":1,"characteristics":{"color":"black"},"stockQuantity":4}'
# READ
curl -i http://localhost:3000/api/products
curl -i http://localhost:3000/api/products/1
# UPDATE
curl -i -X PATCH http://localhost:3000/api/products/1 -H 'Content-Type: application/json' -H 'Authorization: Bearer <admin-token>' -d '{"stockQuantity":3}'
# DELETE
curl -i -X DELETE http://localhost:3000/api/products/1 -H 'Authorization: Bearer <admin-token>'
```

Те же запросы доступны в Postman и Insomnia.

## Автор

Версия 1.0.0 · 01.12.2026. Перед сдачей укажите ФИО и ссылку GitHub после публикации.


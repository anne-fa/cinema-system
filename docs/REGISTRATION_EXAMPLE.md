# Формат регистрации пользователя

## Обязательные поля:
- `full_name` (string) - Полное имя пользователя
- `email` (string) - Email адрес (должен быть валидным email)
- `password` (string) - Пароль

## Необязательные поля:
- `phone` (string) - Телефонный номер

## Пример запроса через API:

```json
{
  "full_name": "Иванов Иван Иванович",
  "email": "ivan@example.com",
  "password": "mypassword123",
  "phone": "+7 (495) 123-45-67"
}
```

## Пример минимального запроса (без телефона):

```json
{
  "full_name": "Петрова Мария",
  "email": "maria@example.com",
  "password": "securepassword"
}
```

## Через веб-интерфейс:

1. Откройте главную страницу: `http://localhost:8000`
2. Нажмите кнопку "Войти" в правом верхнем углу
3. В модальном окне нажмите "Регистрация"
4. Заполните форму:
   - **Полное имя** - обязательно
   - **Email** - обязательно (валидный email)
   - **Пароль** - обязательно (минимум 6 символов)
   - **Телефон** - опционально
5. Нажмите "Зарегистрироваться"

## Через Swagger документацию:

1. Откройте: `http://localhost:8000/docs`
2. Найдите эндпоинт `POST /auth/register`
3. Нажмите "Try it out"
4. Введите данные в формате JSON
5. Нажмите "Execute"

## Пример через curl:

```bash
curl -X POST "http://localhost:8000/auth/register" \
  -H "Content-Type: application/json" \
  -d '{
    "full_name": "Иванов Иван",
    "email": "ivan@example.com",
    "password": "mypassword123",
    "phone": "+7 999 123-45-67"
  }'
```


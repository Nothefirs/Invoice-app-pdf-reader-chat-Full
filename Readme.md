# Invoice Processor

Повностекова система завантаження й обробки рахунків-фактур з AI-асистентом.

## Стек

- **Backend**: NestJS, TypeORM, BullMQ, WebSockets
- **Frontend**: React, Vite, Tailwind CSS, Socket.io
- **DB**: PostgreSQL
- **Queue**: Redis
- **AI**: OpenAI GPT-4o-mini

## Запуск

### 1. Клонуй репозиторій

```bash
git clone <repo-url>
cd invoice-app
```

### 2. Створи `.env` файл в корені проєкту

```bash
OPENAI_API_KEY=sk-...твій ключ...
```

### 3. Запусти через Docker Compose

```bash
docker compose up --build
```

### 4. Відкрий у браузері

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3000/invoices

## Використання

1. Завантаж PDF або зображення рахунку
2. Статус оновлюється в реальному часі через WebSocket
3. Після обробки — переглянь витягнуті дані
4. Для failed рахунків — натисни Retry
5. AI-чат — питай про статуси або виконуй дії (напр. "перезапусти всі failed")

## TODO (за більшого часу)

- Автентифікація (JWT)
- Хмарне сховище файлів (AWS S3)
- Пагінація списку рахунків
- Розширені фільтри і пошук

FROM node:20-alpine

WORKDIR /app

# Копіюємо файли залежностей
COPY package*.json ./

# Встановлюємо залежності
RUN npm install

# Копіюємо весь код
COPY . .

# Збираємо проект
RUN npm run build

# Відкриваємо порт
EXPOSE 3000

# Запускаємо в продакшн режимі
CMD ["npm", "run", "start:prod"]
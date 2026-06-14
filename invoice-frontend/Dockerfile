FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

# Збираємо проект (Vite створює папку dist)
RUN npm run build

# Встановлюємо легкий сервер для роздачі статики
RUN npm install -g serve

EXPOSE 5173

# Запускаємо на порту 5173
CMD ["serve", "-s", "dist", "-l", "5173"]
FROM node:22-alpine
WORKDIR /app

# Install dependencies first so this layer is cached between builds
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY . .

EXPOSE 5000
# Environment variables come from docker-compose, so --env-file is not used here
CMD ["node", "server.js"]

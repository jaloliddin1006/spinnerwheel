FROM node:20-alpine AS deps
WORKDIR /app
# Build tools for better-sqlite3 native compilation
RUN apk add --no-cache python3 make g++
COPY package*.json ./
RUN npm ci --omit=dev

FROM node:20-alpine
WORKDIR /app
RUN apk add --no-cache libstdc++
COPY --from=deps /app/node_modules ./node_modules
COPY package*.json ./
COPY src ./src
RUN mkdir -p /app/data
EXPOSE 4000
CMD ["node", "src/server.js"]

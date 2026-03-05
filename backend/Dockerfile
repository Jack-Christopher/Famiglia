FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json tsconfig.json ./
RUN npm install
COPY . .
RUN npm run build || true

FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --omit=dev && apk add --no-cache wget
COPY --from=builder /app/dist ./dist
COPY migrate-mongo-config.js ./
COPY --from=builder /app/src/database/migrations ./src/database/migrations
RUN addgroup -g 1001 -S nodejs && adduser -S nodejs -u 1001
RUN chown -R nodejs:nodejs /app
USER nodejs
EXPOSE 4000
CMD ["node", "dist/server.js"]

FROM node:18-alpine

WORKDIR /app

COPY package*.json ./

RUN npm ci --only=production

COPY scripts ./scripts
COPY src ./src

RUN chmod +x scripts/docker-entrypoint.sh

EXPOSE 5000

USER node

ENTRYPOINT ["./scripts/docker-entrypoint.sh"]
CMD ["node", "src/server.js"]

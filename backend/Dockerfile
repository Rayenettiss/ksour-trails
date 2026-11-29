# Image de l'API Ksour Trails
FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production

# Dépendances d'abord : cette couche reste en cache tant que package*.json ne change pas
COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force

# Puis le code (les tests et node_modules locaux sont exclus par .dockerignore)
COPY --chown=node:node src ./src

USER node
EXPOSE 5000
CMD ["node", "src/server.js"]

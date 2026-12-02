# Image du frontend Ksour Trails : build Angular (Node) puis service statique (Nginx)

# Étape 1 : compilation
FROM node:22-alpine AS build
WORKDIR /app
# Dépendances d'abord : couche en cache tant que package*.json ne change pas
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Étape 2 : Nginx sert uniquement les fichiers compilés
FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist/frontend/browser /usr/share/nginx/html
EXPOSE 80

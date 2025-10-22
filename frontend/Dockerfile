# Etapa 1: build de Angular con versión específica
FROM node:18 AS build
RUN npm install -g @angular/cli@16.2.10

WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN ng build --configuration production

# Etapa 2: servidor Nginx
FROM nginx:alpine
COPY --from=build /app/dist/frontend /usr/share/nginx/html
EXPOSE 80


FROM node:20-alpine AS builder

WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .

RUN npm run build


FROM nginx:alpine

# Copiar archivos estáticos compilados
COPY --from=builder /app/build /usr/share/nginx/html

# Copiar configuración personalizada de nginx para proxy y CORS
COPY public/nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
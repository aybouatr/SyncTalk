FROM node:22-alpine AS build

WORKDIR /app
COPY --from=frontend package*.json ./
RUN npm install
COPY --from=frontend . .
RUN npm run build

FROM nginx:1.27-alpine

COPY nginx.conf /etc/nginx/nginx.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 8080

CMD ["nginx", "-g", "daemon off;"]

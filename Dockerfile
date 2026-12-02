FROM node:24-alpine AS builder
WORKDIR /app

ARG VITE_API_URL
ENV VITE_API_URL=$VITE_API_URL

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM nginx:alpine AS runner
RUN rm -rf /usr/share/nginx/html/*
COPY --from-builder /app/dist /usr/share/nginx/html

EXPOSE 8060
CMD ["nginx", "-g", "daemon off;"]
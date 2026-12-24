FROM node:22-bookworm-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine AS site
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

FROM mcr.microsoft.com/playwright:v1.66.1-noble AS tests
WORKDIR /app
ENV CI=1
COPY --from=build /app /app
CMD ["npm", "test", "--", "--reporter=list"]

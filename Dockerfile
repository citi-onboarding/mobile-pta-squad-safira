# Web build of the app (Expo Router static output) served by nginx. The native
# apps are still built with EAS; this image only serves the browser version.
FROM node:22-alpine AS base

WORKDIR /app
RUN corepack enable
COPY package.json ./
RUN corepack install && pnpm --version

FROM base AS builder

# EXPO_PUBLIC_* values are inlined into the bundle at build time, and .env
# files are not copied into the image, so hosts pass them as build arguments.
ARG EXPO_PUBLIC_API_URL=http://localhost:3001
ARG EXPO_PUBLIC_ENV=production
ENV EXPO_PUBLIC_API_URL=$EXPO_PUBLIC_API_URL EXPO_PUBLIC_ENV=$EXPO_PUBLIC_ENV

COPY pnpm-lock.yaml .npmrc ./
RUN pnpm install --frozen-lockfile --ignore-scripts
COPY . .
RUN pnpm exec expo export --platform web --output-dir dist

FROM nginxinc/nginx-unprivileged:1.29-alpine AS runner

# The entrypoint renders the template into conf.d with these values; hosts
# override them (on Railway: the back end's private URL and resolver [fd12::10]).
ENV API_UPSTREAM=http://127.0.0.1:3001 NGINX_RESOLVER=127.0.0.11
COPY nginx.conf /etc/nginx/templates/default.conf.template
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 8080

CMD ["nginx", "-g", "daemon off;"]

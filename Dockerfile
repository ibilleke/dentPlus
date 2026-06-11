# ── Stage 1: deps ─────────────────────────────────────────────────────────────
# Instala todas las dependencias y genera el cliente Prisma
FROM node:20-alpine AS deps
RUN corepack enable && corepack prepare pnpm@11.4.0 --activate
WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile
COPY src/database/schema.prisma ./src/database/schema.prisma
RUN pnpm exec prisma generate --schema=src/database/schema.prisma

# ── Stage 2: build ────────────────────────────────────────────────────────────
# Compila TypeScript a JavaScript y copia las vistas
FROM deps AS build
COPY tsconfig.json ./
COPY src/ ./src/
RUN pnpm exec tsc
RUN cp -r src/views dist/views

# ── Stage 3: runner ───────────────────────────────────────────────────────────
# Imagen final: sin código fuente TypeScript, sólo la app compilada
FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production

COPY package.json ./
# node_modules completo desde deps (incluye el store .pnpm/ que necesitan
# los scripts de .bin/ y el binario del cliente Prisma ya generado)
COPY --from=deps /app/node_modules ./node_modules
# App compilada con las vistas incluidas
COPY --from=build /app/dist ./dist
# Archivos estáticos públicos
COPY public/ ./public/
# Schema y migraciones para prisma migrate deploy
COPY src/database/schema.prisma ./src/database/schema.prisma
COPY src/database/migrations/ ./src/database/migrations/

EXPOSE 3000
CMD ["sh", "-c", "node_modules/.bin/prisma migrate deploy --schema=src/database/schema.prisma && node dist/app.js"]

FROM node:22-alpine AS base
RUN apk add --no-cache libc6-compat openssl ca-certificates
WORKDIR /app

FROM base AS deps
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts

FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
ENV NODE_ENV=production
ARG DATABASE_URL
ENV DATABASE_URL=${DATABASE_URL:-postgresql://build:build@127.0.0.1:5432/build}
RUN npm run build

FROM base AS runner
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

RUN addgroup --system --gid 1001 nodejs \
  && adduser --system --uid 1001 nextjs

WORKDIR /opt/prisma
RUN npm init -y >/dev/null 2>&1 \
  && npm install prisma@7.8.0 dotenv@17.4.2 --omit=dev --no-save \
  && ln -sf /opt/prisma/node_modules/.bin/prisma /usr/local/bin/prisma \
  && npm cache clean --force

WORKDIR /app
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/prisma ./prisma
COPY --from=builder --chown=nextjs:nodejs /app/prisma.config.ts ./prisma.config.ts
COPY --from=builder --chown=nextjs:nodejs /app/scripts/railway-start.mjs ./railway-start.mjs
RUN mkdir -p node_modules \
  && cp -R /opt/prisma/node_modules/dotenv node_modules/dotenv \
  && chown -R nextjs:nodejs node_modules/dotenv prisma prisma.config.ts railway-start.mjs

USER nextjs
EXPOSE 3000

CMD ["node", "railway-start.mjs"]

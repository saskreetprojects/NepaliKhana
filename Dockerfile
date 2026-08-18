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

# Install the CLI in a clean tree so it does not collide with Next standalone's @prisma folder.
FROM base AS prisma-cli
WORKDIR /opt/prisma
RUN npm init -y >/dev/null 2>&1 \
  && npm install prisma@7.8.0 dotenv@17.4.2 \
  && npm cache clean --force

FROM base AS runner
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

RUN addgroup --system --gid 1001 nodejs \
  && adduser --system --uid 1001 nextjs

COPY --from=prisma-cli /opt/prisma /opt/prisma

WORKDIR /app
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/prisma ./prisma
COPY --from=builder --chown=nextjs:nodejs /app/prisma.config.mjs ./prisma.config.mjs
COPY --from=builder --chown=nextjs:nodejs /app/scripts/railway-start.mjs ./railway-start.mjs

# prisma.config.mjs resolves "prisma/config" from /app/node_modules.
# Only link the CLI package itself — do not replace standalone @prisma/*.
RUN mkdir -p node_modules \
  && ln -sfn /opt/prisma/node_modules/prisma node_modules/prisma \
  && ln -sfn /opt/prisma/node_modules/dotenv node_modules/dotenv \
  && ln -sfn /opt/prisma/node_modules/.bin/prisma /usr/local/bin/prisma \
  && chown -R nextjs:nodejs prisma prisma.config.mjs railway-start.mjs node_modules/prisma node_modules/dotenv

USER nextjs
EXPOSE 3000

CMD ["node", "railway-start.mjs"]

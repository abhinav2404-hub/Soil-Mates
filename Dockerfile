# Production Multi-Stage Dockerfile for Soil Mates Full-Stack
FROM node:22-bookworm-slim AS base
WORKDIR /app

# Dependencies Stage
FROM base AS deps
COPY package.json package-lock.json* ./
RUN npm install

# Build Stage
FROM deps AS builder
COPY . .
RUN npm run build

# Production Runner Stage
FROM base AS runner
ENV NODE_ENV=production
ENV PORT=3000
ENV BACKEND_PORT=4000
ENV NODE_OPTIONS="--max-old-space-size=1024"

COPY --from=builder /app /app

EXPOSE 3000

# Cloud Run Container Health Check Verification
HEALTHCHECK --interval=15s --timeout=5s --start-period=10s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:' + (process.env.PORT || 3000) + '/api/health').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

CMD ["npm", "start"]

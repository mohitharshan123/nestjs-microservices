FROM node:20-alpine AS base

# Install pnpm
RUN npm install -g pnpm

WORKDIR /app

# Copy package files
COPY package.json pnpm-lock.yaml ./
COPY nest-cli.json tsconfig.json tsconfig.build.json ./

# Install dependencies
RUN pnpm install --frozen-lockfile

# Copy source code
COPY apps ./apps

# Build all apps explicitly (disable webpack to get directory structure)
RUN pnpm nest build engine --webpack=false && \
    pnpm nest build gateway --webpack=false

FROM node:20-alpine AS production

# Install pnpm
RUN npm install -g pnpm

WORKDIR /app

# Copy package files
COPY package.json pnpm-lock.yaml ./
COPY nest-cli.json tsconfig.json tsconfig.build.json ./

# Install production dependencies only
RUN pnpm install --prod --frozen-lockfile

# Copy built files from base stage
COPY --from=base /app/dist ./dist

# Expose ports (will be overridden in docker-compose)
EXPOSE 3000 3001 3002

CMD ["node", "dist/apps/gateway/main.js"]


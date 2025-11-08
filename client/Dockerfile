FROM node:20-alpine AS base

WORKDIR /app

# Copy package files
COPY package.json ./
COPY nest-cli.json tsconfig.json ./

# Install dependencies (using npm since client may not have pnpm-lock.yaml)
RUN npm ci || npm install

# Copy source code
COPY src ./src

# Build the project
RUN npm run build

FROM node:20-alpine AS production

WORKDIR /app

# Copy package files
COPY package.json ./
COPY nest-cli.json tsconfig.json ./

# Install production dependencies only
RUN npm ci --only=production || npm install --only=production

# Copy built files from base stage
COPY --from=base /app/dist ./dist

EXPOSE 3000

CMD ["node", "dist/main.js"]


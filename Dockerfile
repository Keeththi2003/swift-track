# -------- Stage 1: Build --------
FROM node:20-alpine AS builder

WORKDIR /app

# Copy package configs
COPY package*.json ./
COPY nest-cli.json ./
COPY tsconfig*.json ./

# Install dependencies
RUN npm install

# Copy source code
COPY apps ./apps

# Build all apps
RUN npm run build

# -------- Stage 2: Production --------
FROM node:20-alpine

WORKDIR /app

# Copy node_modules and built files
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist

# Default command (overridden in compose)
CMD ["node", "dist/apps/api-gateway/main.js"]
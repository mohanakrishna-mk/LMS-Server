# ╔══════════════════════════════════════════════════════════════╗
# ║  LearnHub LMS Backend — Multi-Stage Docker Build           ║
# ║  Stage 1: Build (compile TS → JS)                          ║
# ║  Stage 2: Production (slim image with only compiled JS)    ║
# ╚══════════════════════════════════════════════════════════════╝

# ─── Stage 1: Build ───
FROM node:22-alpine AS builder

WORKDIR /app

# Copy package files first (layer caching — only reinstalls if package.json changes)
COPY package.json package-lock.json* ./

# Install ALL dependencies (including devDependencies for TypeScript compilation)
RUN npm ci

# Copy source code
COPY tsconfig.json ./
COPY src/ ./src/

# Compile TypeScript → JavaScript
RUN npm run build


# ─── Stage 2: Production ───
FROM node:22-alpine AS production

# Install PM2 globally for production process management
RUN npm install -g pm2

# Create non-root user for security
RUN addgroup -S appgroup && adduser -S appuser -G appgroup

WORKDIR /app

# Copy package files and install ONLY production dependencies
COPY package.json package-lock.json* ./
RUN npm ci --omit=dev && npm cache clean --force

# Copy compiled JS from builder stage
COPY --from=builder /app/dist ./dist

# Copy config files needed at runtime
COPY ecosystem.config.js ./
COPY .env.example ./.env.example

# Create directories for uploads and logs
RUN mkdir -p uploads/videos uploads/thumbnails uploads/documents uploads/avatars logs \
    && chown -R appuser:appgroup /app

# Switch to non-root user
USER appuser

# Expose port
EXPOSE 5000

# Health check — Docker/ECS will poll this
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:5000/api/health || exit 1

# ─── Start with PM2 in production, Node directly in dev ───
# Production: pm2-runtime keeps process in foreground (required by Docker)
# Override with docker-compose for development
CMD ["pm2-runtime", "ecosystem.config.js", "--env", "production"]

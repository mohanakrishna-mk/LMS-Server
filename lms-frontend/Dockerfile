# ╔══════════════════════════════════════════════════════════════╗
# ║  LearnHub Frontend — Multi-Stage Docker Build               ║
# ║  Stage 1: Build (npm install + vite build)                  ║
# ║  Stage 2: Serve (Nginx with built static files)            ║
# ╚══════════════════════════════════════════════════════════════╝

# ─── Stage 1: Build ───
FROM node:22-alpine AS builder

WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm ci

COPY . .

# Build arg for API URL (different per environment)
ARG VITE_API_URL=http://localhost:5000/api/v1
ENV VITE_API_URL=$VITE_API_URL

RUN npm run build


# ─── Stage 2: Serve with Nginx ───
FROM nginx:1.27-alpine AS production

# Remove default Nginx config
RUN rm /etc/nginx/conf.d/default.conf

# Copy our Nginx config
COPY nginx/nginx-docker.conf /etc/nginx/conf.d/learnhub.conf

# Copy built files from builder
COPY --from=builder /app/dist /usr/share/nginx/html

# Expose port
EXPOSE 80

# Health check
HEALTHCHECK --interval=30s --timeout=5s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:80/ || exit 1

CMD ["nginx", "-g", "daemon off;"]

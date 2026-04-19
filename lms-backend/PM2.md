# PM2 — Production Process Manager for LearnHub
##
## Table of Contents
1. [What is PM2 & Why We Use It](#1-what-is-pm2)
2. [Installation & Setup](#2-installation)
3. [Ecosystem Config Explained](#3-ecosystem-config)
4. [Essential Commands](#4-commands)
5. [Cluster Mode Deep Dive](#5-cluster-mode)
6. [Zero-Downtime Deployment](#6-zero-downtime)
7. [Logs & Monitoring](#7-logs)
8. [Environment Management](#8-environments)
9. [Graceful Shutdown Flow](#9-graceful-shutdown)
10. [PM2 + Docker](#10-docker)
11. [PM2 + CI/CD (GitLab)](#11-cicd)
12. [Troubleshooting](#12-troubleshooting)

---

## 1. What is PM2?

PM2 is a production process manager for Node.js. It solves four critical problems:

| Problem | How PM2 Solves It |
|---------|-------------------|
| App crashes → downtime | Auto-restarts crashed processes instantly |
| Single CPU core used | Cluster mode spawns workers across ALL CPU cores |
| Deploy → dropped requests | Zero-downtime reload (rolling restart) |
| No visibility | Built-in monitoring, logs, metrics |

**In our LearnHub stack:**
```
User Request → ALB → EC2 Instance → PM2 (cluster) → Worker 1..N → Express App
```

---

## 2. Installation

```bash
# Install globally
npm install -g pm2

# Verify
pm2 --version

# Install log-rotate module (prevents disk full)
pm2 install pm2-logrotate
pm2 set pm2-logrotate:max_size 50M
pm2 set pm2-logrotate:retain 10
pm2 set pm2-logrotate:compress true
```

---

## 3. Ecosystem Config Explained

Our `ecosystem.config.js` — every field explained:

```javascript
module.exports = {
  apps: [{
    // ─── Identity ───
    name: 'learnhub-api',           // Process name (used in pm2 list, pm2 logs, etc.)
    script: './dist/index.js',       // Entry point (compiled JS, not TS)

    // ─── Cluster Mode ───
    instances: 'max',                // 'max' = one worker per CPU core
                                     // Use a number (e.g., 4) to limit workers
    exec_mode: 'cluster',           // 'cluster' (multi-process) vs 'fork' (single)

    // ─── Crash Recovery ───
    max_memory_restart: '500M',      // Restart if worker exceeds 500MB RAM
    max_restarts: 10,                // Max restarts in min_uptime window
    min_uptime: '10s',               // If crashes within 10s of start, counts toward max_restarts
    restart_delay: 5000,             // Wait 5s between restart attempts

    // ─── Zero-Downtime Deploy ───
    kill_timeout: 5000,              // Give old worker 5s to finish in-flight requests
    listen_timeout: 8000,            // Wait up to 8s for new worker to call process.send('ready')
    wait_ready: true,                // Don't route traffic until process.send('ready') is received

    // ─── Logging ───
    error_file: './logs/error.log',
    out_file: './logs/output.log',
    log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
    merge_logs: true,                // Merge logs from all cluster workers into one file

    // ─── File Watching ───
    watch: false,                    // Don't watch files in production (use nodemon for dev)

    // ─── Environment Variables ───
    env: {
      NODE_ENV: 'development',
      PORT: 5000
    },
    env_staging: {
      NODE_ENV: 'staging',
      PORT: 5000
    },
    env_production: {
      NODE_ENV: 'production',
      PORT: 5000
    },
  }],
};
```

### Key Settings for Interviews

| Setting | Value | Why It Matters |
|---------|-------|----------------|
| `instances: 'max'` | CPU cores | Utilizes all cores — a 4-core server runs 4 workers |
| `exec_mode: 'cluster'` | cluster | Uses Node.js `cluster` module — shared port, round-robin |
| `wait_ready: true` | true | Worker must call `process.send('ready')` before receiving traffic |
| `kill_timeout: 5000` | 5s | Old worker gets 5s to drain in-flight requests |
| `max_memory_restart` | 500M | Auto-restart leaky workers before they crash the server |

---

## 4. Essential Commands

### Starting & Stopping
```bash
# Start with ecosystem config
pm2 start ecosystem.config.js

# Start in production mode
pm2 start ecosystem.config.js --env production

# Stop all
pm2 stop all

# Stop specific app
pm2 stop learnhub-api

# Delete from PM2 process list
pm2 delete learnhub-api

# Restart (hard — drops connections)
pm2 restart learnhub-api

# Reload (graceful — zero downtime) ← USE THIS FOR DEPLOYS
pm2 reload learnhub-api
```

### Monitoring
```bash
# List all processes
pm2 list
# Output:
# ┌─────────────────┬────┬──────┬───────┬────────┬─────────┬────────┬─────┐
# │ Name            │ id │ mode │ ↺     │ status │ cpu     │ memory │     │
# │ learnhub-api    │ 0  │ cluster │ 0  │ online │ 0.3%    │ 85 MB  │     │
# │ learnhub-api    │ 1  │ cluster │ 0  │ online │ 0.2%    │ 82 MB  │     │
# │ learnhub-api    │ 2  │ cluster │ 0  │ online │ 0.1%    │ 80 MB  │     │
# │ learnhub-api    │ 3  │ cluster │ 0  │ online │ 0.4%    │ 88 MB  │     │
# └─────────────────┴────┴──────┴───────┴────────┴─────────┴────────┴─────┘

# Real-time dashboard
pm2 monit

# Detailed info
pm2 show learnhub-api

# Describe a specific worker
pm2 describe 0
```

### Logs
```bash
# Stream all logs (live)
pm2 logs

# Stream specific app logs
pm2 logs learnhub-api

# Show last 200 lines
pm2 logs learnhub-api --lines 200

# Show only error logs
pm2 logs learnhub-api --err

# Flush (clear) all logs
pm2 flush
```

### Scaling
```bash
# Scale to 8 workers
pm2 scale learnhub-api 8

# Scale up by 2 more workers
pm2 scale learnhub-api +2

# Scale down to 2 workers
pm2 scale learnhub-api 2
```

### Persistence (Survive Reboot)
```bash
# Generate startup script (run once)
pm2 startup
# Follow the output command (sudo ...)

# Save current process list
pm2 save

# Now PM2 auto-starts on server reboot
```

---

## 5. Cluster Mode Deep Dive

### How It Works
```
                    PM2 Master Process
                    (manages workers)
                          │
              ┌───────────┼───────────┐
              │           │           │
          Worker 0    Worker 1    Worker 2    Worker 3
          (PID 1001)  (PID 1002)  (PID 1003)  (PID 1004)
              │           │           │           │
          Express App  Express App  Express App  Express App
              │           │           │           │
              └───────────┴───────────┴───────────┘
                          │
                    PORT 5000 (shared)
```

- **One port, multiple processes**: Node.js `cluster` module shares port 5000 across all workers
- **Round-robin load balancing**: PM2 distributes requests across workers
- **Process isolation**: If Worker 2 crashes, Workers 0, 1, 3 continue serving
- **Memory isolation**: Each worker has its own V8 heap (80-150MB each)

### What's Shared vs Isolated

| Shared | Isolated |
|--------|----------|
| Port 5000 | V8 heap memory |
| PostgreSQL connection pool (per worker) | In-memory variables |
| Redis connection (per worker) | Rate limit counters (per worker!) |
| File system | Socket.IO connections (per worker) |

### ⚠️ Gotchas in Cluster Mode

1. **In-memory state is NOT shared** — if you store something in a variable in Worker 0, Worker 1 can't see it. Use Redis for shared state.

2. **Rate limiting is per-worker** — a user could hit `100 × N` requests before being limited. Fix: use `rate-limit-redis` store.

3. **Socket.IO needs Redis adapter** — a client connected to Worker 0 won't receive events emitted from Worker 1. Fix: `io.adapter(createAdapter(redis))`

4. **Cron jobs run N times** — if you schedule a job, every worker runs it. Fix: use a distributed job queue (BullMQ) or only run cron on worker 0.

---

## 6. Zero-Downtime Deployment

### The `pm2 reload` Flow

```
Step 1: pm2 reload learnhub-api
        │
Step 2: PM2 spawns NEW Worker 0'
        │
Step 3: Worker 0' connects to DB, Redis
        │
Step 4: Worker 0' calls process.send('ready')  ← Our server.ts does this
        │
Step 5: PM2 starts routing NEW requests to Worker 0'
        │
Step 6: PM2 sends SIGTERM to OLD Worker 0
        │
Step 7: OLD Worker 0 runs graceful shutdown:     ← Our server.ts handles this
        - server.close() → stops accepting new connections
        - Drains in-flight requests (up to kill_timeout: 5s)
        - sequelize.close() → closes DB pool
        - redis.disconnect() → closes Redis
        - process.exit(0)
        │
Step 8: Repeat Steps 2-7 for Workers 1, 2, 3...
        │
Step 9: All workers running new code. Zero requests dropped.
```

### Our server.ts Code That Makes This Work

```typescript
// After DB connect + model sync + Socket.IO setup:
const server = app.listen(env.port, () => {
  console.log(`🚀 Server running on port ${env.port}`);
  if (process.send) process.send('ready');  // ← Step 4: Tell PM2 we're ready
});

// Graceful shutdown handler ← Steps 6-7
const shutdown = (signal: string) => {
  console.log(`\n${signal} received. Graceful shutdown...`);
  server.close(async () => {           // Stop accepting new connections
    await sequelize.close();            // Close DB pool
    redis.disconnect();                 // Close Redis
    console.log('✅ All connections closed. Exiting.');
    process.exit(0);
  });
  setTimeout(() => {                    // Force exit if cleanup hangs
    console.error('Forced exit after timeout');
    process.exit(1);
  }, 10000);
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
```

---

## 7. Logs & Monitoring

### Log Files
```
logs/
├── output.log    ← stdout from all workers (merged)
├── error.log     ← stderr from all workers (merged)
```

### Production Log Rotation
```bash
# Install log rotate
pm2 install pm2-logrotate

# Configure
pm2 set pm2-logrotate:max_size 50M      # Rotate when file hits 50MB
pm2 set pm2-logrotate:retain 10          # Keep 10 rotated files
pm2 set pm2-logrotate:compress true      # Gzip old logs
pm2 set pm2-logrotate:dateFormat YYYY-MM-DD_HH-mm-ss
```

### Monitoring with PM2 Plus (Optional)
```bash
# Link to PM2 web dashboard
pm2 plus

# Or use pm2 monit for terminal dashboard
pm2 monit
```

### Key Metrics to Watch
| Metric | Healthy | Alarm |
|--------|---------|-------|
| CPU per worker | < 70% | > 85% sustained |
| Memory per worker | < 400MB | > 450MB (approaching 500MB restart) |
| Restart count (↺) | 0 | > 5 in 1 hour |
| Event loop delay | < 10ms | > 100ms |

---

## 8. Environment Management

```bash
# Development (default)
pm2 start ecosystem.config.js

# Staging
pm2 start ecosystem.config.js --env staging

# Production
pm2 start ecosystem.config.js --env production
```

PM2 merges `env` (base) with `env_production` (override). So in production:
```
NODE_ENV=production  ← from env_production
PORT=5000            ← from env (base)
```

**Note:** PM2 environments are for PM2-managed variables only. Your `.env` file (loaded by dotenv) handles DB, Redis, JWT, etc.

---

## 9. Graceful Shutdown Flow

```
SIGTERM received (from PM2 reload, Docker stop, ECS task drain)
    │
    ├── server.close()
    │   └── Stop accepting new TCP connections
    │       └── In-flight requests continue processing
    │
    ├── Wait for in-flight requests to finish
    │   └── Express sends responses for ongoing requests
    │
    ├── sequelize.close()
    │   └── Close all PostgreSQL pool connections
    │
    ├── redis.disconnect()
    │   └── Close Redis connection
    │
    ├── Socket.IO cleanup
    │   └── Disconnect all connected clients
    │
    └── process.exit(0)
        └── Worker exits cleanly

    Timeout (10s): process.exit(1)  ← Force kill if cleanup hangs
```

---

## 10. PM2 + Docker

When running inside Docker, PM2 behaves differently:

```dockerfile
# Use pm2-runtime instead of pm2 start
CMD ["pm2-runtime", "ecosystem.config.js", "--env", "production"]
```

`pm2-runtime` keeps the process in the foreground (Docker needs a foreground process). Regular `pm2 start` daemonizes and Docker thinks the container exited.

See the Dockerfile in this project for the full setup.

---

## 11. PM2 + GitLab CI/CD

The deploy script in `.gitlab-ci.yml` SSHs into the server and runs:

```bash
cd /home/ubuntu/learnhub-backend
git pull origin main
npm ci --production
npm run build
pm2 reload ecosystem.config.js --env production
pm2 save
```

`pm2 reload` (not restart) ensures zero dropped requests.

---

## 12. Troubleshooting

| Problem | Diagnosis | Fix |
|---------|-----------|-----|
| Workers keep restarting | `pm2 logs --err` — check for crash loop | Fix the error. Check max_memory_restart. |
| High memory usage | `pm2 monit` — check per-worker memory | Increase max_memory_restart or find the memory leak |
| Port already in use | `pm2 list` — zombie processes | `pm2 kill` then `pm2 start` |
| Startup script not working | `pm2 startup` shows wrong user | Run with correct user: `pm2 startup systemd -u ubuntu` |
| Logs too large | Disk full | Install pm2-logrotate (see section 7) |
| reload not zero-downtime | Workers not sending 'ready' | Verify `process.send('ready')` in server.ts |
| Traffic hitting unready worker | listen_timeout too short | Increase listen_timeout in ecosystem config |

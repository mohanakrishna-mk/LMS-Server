import express, { Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import compression from 'compression';
import path from 'path';
import { env } from '@shared/config/env';
import { apiLimiter } from '@shared/middleware/rateLimiter';
import { errorHandler } from '@shared/middleware/errorHandler';
import routes from './routes';

const app = express();

// ─── Security ───
app.use(helmet());
app.use(cors({
  origin: env.corsOrigin,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// ─── Rate limiting ───
app.use('/api', apiLimiter);

// ─── Body parsing ───
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(compression());

// ─── Logging ───
app.use(morgan(env.isDev ? 'dev' : 'combined'));

// ─── Static files (uploads) ───
app.use('/uploads', express.static(path.resolve(env.upload.dir)));

// ─── Health check ───
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    status: 'ok',
    service: 'learnhub-api',
    timestamp: new Date().toISOString(),
    pid: process.pid,
    uptime: process.uptime(),
    environment: env.nodeEnv,
  });
});

// ─── API routes ───
app.use('/api', routes);

// ─── 404 ───
app.use((_req: Request, res: Response) => {
  res.status(404).json({ error: 'Route not found' });
});

// ─── Error handler (must be last) ───
app.use(errorHandler);

export default app;

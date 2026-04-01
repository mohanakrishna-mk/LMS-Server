import http from 'http';
import app from './app';
import sequelize from '@shared/database/connection';
import redis from '@shared/database/redis';
import { setupAssociations } from '@shared/database/associations';
import { setupSocketIO } from '@shared/config/socket';
import { env } from '@shared/config/env';

async function start() {
  try {
    // 1. Setup model associations
    setupAssociations();

    // 2. Connect PostgreSQL
    await sequelize.authenticate();
    console.log(`✅ PostgreSQL connected (${env.db.host}:${env.db.port}/${env.db.name})`);

    // 3. Sync models in development
    if (env.isDev) {
      await sequelize.sync({ alter: true });
      console.log('✅ Models synced');
    }

    // 4. Connect Redis
    try {
      await redis.connect();
    } catch (err: any) {
      console.warn(`⚠️  Redis connection failed: ${err.message}. Caching disabled.`);
    }

    // 5. Create HTTP server + Socket.IO
    const httpServer = http.createServer(app);
    setupSocketIO(httpServer);

    // 6. Start listening
    httpServer.listen(env.port, () => {
      console.log(`🚀 LearnHub API running on port ${env.port} | PID: ${process.pid} | ENV: ${env.nodeEnv}`);
      if (process.send) process.send('ready'); // PM2 ready signal
    });

    // 7. Graceful shutdown
    const shutdown = (signal: string) => {
      console.log(`\n${signal} received. Graceful shutdown...`);
      httpServer.close(async () => {
        await sequelize.close();
        redis.disconnect();
        console.log('✅ All connections closed. Exiting.');
        process.exit(0);
      });
      setTimeout(() => {
        console.error('Forced exit after timeout');
        process.exit(1);
      }, 10000);
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  } catch (err) {
    console.error('❌ Failed to start:', err);
    process.exit(1);
  }
}

start();

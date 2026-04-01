import { Request, Response, NextFunction } from 'express';
import { ApiError } from '@shared/utils/ApiError';
import { env } from '@shared/config/env';

export function errorHandler(err: Error, _req: Request, res: Response, _next: NextFunction) {
  let statusCode = 500;
  let message = 'Internal Server Error';

  if (err instanceof ApiError) {
    statusCode = err.statusCode;
    message = err.message;
  }

  // Sequelize errors
  if (err.name === 'SequelizeValidationError') {
    statusCode = 400;
    message = (err as any).errors?.map((e: any) => e.message).join(', ') || err.message;
  }
  if (err.name === 'SequelizeUniqueConstraintError') {
    statusCode = 409;
    message = 'Duplicate field value';
  }
  if (err.name === 'SequelizeForeignKeyConstraintError') {
    statusCode = 400;
    message = 'Referenced resource does not exist';
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') { statusCode = 401; message = 'Invalid token'; }
  if (err.name === 'TokenExpiredError') { statusCode = 401; message = 'Token expired'; }

  // Multer errors
  if (err.name === 'MulterError') {
    statusCode = 400;
    message = (err as any).code === 'LIMIT_FILE_SIZE'
      ? 'File too large'
      : (err as any).message;
  }

  console.error(`[${statusCode}] ${message}`, env.isDev ? err.stack : '');

  res.status(statusCode).json({
    error: message,
    statusCode,
    ...(env.isDev && { stack: err.stack }),
  });
}

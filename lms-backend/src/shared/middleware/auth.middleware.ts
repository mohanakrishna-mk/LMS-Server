import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { ApiError } from '@shared/utils/ApiError';
import { env } from '@shared/config/env';

// ─── Augment Express Request ───
declare global {
  namespace Express {
    interface Request {
      userId?: number;
      userRole?: 'student' | 'instructor' | 'admin';
    }
  }
}

// ─── Authenticate — Verify JWT ───
export function auth(req: Request, _res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    throw ApiError.unauthorized('Access token required');
  }

  try {
    const token = header.split(' ')[1]!;
    const decoded = jwt.verify(token, env.jwt.secret) as {
      userId: number;
      role: 'student' | 'instructor' | 'admin';
    };
    req.userId = decoded.userId;
    req.userRole = decoded.role;
    next();
  } catch {
    throw ApiError.unauthorized('Invalid or expired token');
  }
}

// ─── Optional Auth — Attach user if token present, don't fail ───
export function optionalAuth(req: Request, _res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (header && header.startsWith('Bearer ')) {
    try {
      const token = header.split(' ')[1]!;
      const decoded = jwt.verify(token, env.jwt.secret) as {
        userId: number;
        role: 'student' | 'instructor' | 'admin';
      };
      req.userId = decoded.userId;
      req.userRole = decoded.role;
    } catch {
      // Token invalid — just skip, don't throw
    }
  }
  next();
}

// ─── Role-Based Access Control ───
export function requireRole(...roles: Array<'student' | 'instructor' | 'admin'>) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.userRole || !roles.includes(req.userRole)) {
      throw ApiError.forbidden(
        `Access denied. Required role: ${roles.join(' or ')}`
      );
    }
    next();
  };
}

// Convenience shortcuts
export const instructorOnly = requireRole('instructor', 'admin');
export const adminOnly = requireRole('admin');

import { Router, Request, Response, NextFunction } from 'express';
import v1Router from './routes.v1';

const router = Router();

// ─── Deprecation middleware for old versions ───
// When v2 is ready, apply this to v1 routes to signal sunset
function deprecationHeaders(sunsetDate: string) {
  return (_req: Request, res: Response, next: NextFunction) => {
    res.set('Deprecation', 'true');
    res.set('Sunset', sunsetDate);
    res.set('Link', '</api/v2>; rel="successor-version"');
    next();
  };
}

// ─── API Version Header ───
function versionHeader(version: string) {
  return (_req: Request, res: Response, next: NextFunction) => {
    res.set('X-API-Version', version);
    next();
  };
}

// ─── Mount versioned routes ───
// Current active version
router.use('/v1', versionHeader('1.0'), v1Router);

// Unversioned fallback → points to latest stable version (v1 for now)
// When v2 is released, change this to v2Router
router.use('/', versionHeader('1.0'), v1Router);

// ─── When v2 is ready, uncomment: ───
// import v2Router from './routes.v2';
// router.use('/v1', deprecationHeaders('2026-12-31'), versionHeader('1.0'), v1Router);
// router.use('/v2', versionHeader('2.0'), v2Router);
// router.use('/', versionHeader('2.0'), v2Router); // unversioned → latest

export default router;

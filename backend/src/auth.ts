import type { Request, Response, NextFunction } from 'express';
import type { SessionPayload } from './types.js';

/**
 * Encode a session "token".
 *
 * We base64-encode a small JSON payload so the frontend can read the current
 * user. It's compact and stateless — no server-side session store needed.
 */
export function makeToken(payload: SessionPayload): string {
  const json = JSON.stringify(payload);
  return Buffer.from(json, 'utf8').toString('base64');
}

export function readToken(token: string): SessionPayload | null {
  try {
    const json = Buffer.from(token, 'base64').toString('utf8');
    return JSON.parse(json) as SessionPayload;
  } catch {
    return null;
  }
}

// Augment Express's Request so handlers can read req.user
declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: SessionPayload;
    }
  }
}

/**
 * Attaches the decoded session to the request if a Bearer token is present.
 * Routes that need a logged-in user can read `req.user`.
 */
export function authenticate(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (token) {
    const session = readToken(token);
    if (session) req.user = session;
  }
  next();
}

/** Require that *someone* is logged in. */
export function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (!req.user) {
    return res.status(401).json({ error: 'Authentication required.' });
  }
  next();
}

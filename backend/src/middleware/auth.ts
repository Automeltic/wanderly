import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../config';
import prisma from '../config/database';

export interface AuthPayload {
  userId: string;
  email: string;
}

export interface AuthRequest extends Request {
  user?: AuthPayload;
}

export function authenticateToken(req: AuthRequest, _res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    next();
    return;
  }

  try {
    const decoded = jwt.verify(token, config.jwt.secret) as AuthPayload;
    req.user = decoded;
  } catch {
    // Token invalid, continue without user
  }
  next();
}

export function requireAuth(req: AuthRequest, res: Response, next: NextFunction): void {
  if (!req.user) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }
  next();
}

export async function getGraphQLContext({ req }: { req: AuthRequest }) {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(' ')[1];

  let user: AuthPayload | null = null;

  if (token) {
    try {
      const decoded = jwt.verify(token, config.jwt.secret) as AuthPayload;
      const dbUser = await prisma.user.findUnique({ where: { id: decoded.userId } });
      if (dbUser) {
        user = decoded;
      }
    } catch {
      // Token invalid
    }
  }

  return { user, prisma };
}

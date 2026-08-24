import { Request, Response, NextFunction } from 'express';
import { verifyAccessToken, extractTokenFromHeader, JWTPayload } from '../lib/jwt';
import { prisma } from '../lib/prisma';

type UserSelect = {
  id: string;
  email: string;
  role: import('@prisma/client').UserRole;
  fullName: string;
  isVerified: boolean;
  hospitalId: string | null;
};

declare global {
  namespace Express {
    interface Request {
      user?: JWTPayload & { user?: UserSelect | null };
    }
  }
}

export async function authMiddleware(req: Request, res: Response, next: NextFunction) {
  const token = extractTokenFromHeader(req.headers.authorization);
  if (!token) {
    return res.status(401).json({ success: false, error: 'No token provided' });
  }

  const payload = verifyAccessToken(token);
  if (!payload) {
    return res.status(401).json({ success: false, error: 'Invalid or expired token' });
  }

  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
    select: { id: true, email: true, role: true, fullName: true, isVerified: true, hospitalId: true },
  });

  if (!user) {
    return res.status(401).json({ success: false, error: 'User not found' });
  }

  req.user = { ...payload, user };
  next();
}

export function requireRole(...allowedRoles: JWTPayload['role'][]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ success: false, error: 'Authentication required' });
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ success: false, error: 'Insufficient permissions' });
    }
    next();
  };
}

export function requireVerified(req: Request, res: Response, next: NextFunction) {
  if (!req.user?.user?.isVerified) {
    return res.status(403).json({ success: false, error: 'Account not verified' });
  }
  next();
}
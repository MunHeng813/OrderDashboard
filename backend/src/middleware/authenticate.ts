import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { AppError } from '../utils/app-error.js';

const UNAUTHORIZED_MESSAGE = 'Session expired or unauthorized. Please log in again.';
const BEARER_PREFIX = 'Bearer ';

export const authenticate = (req: Request, _res: Response, next: NextFunction): void => {
  const header = req.headers.authorization;

  if (!header?.startsWith(BEARER_PREFIX)) {
    next(new AppError(401, UNAUTHORIZED_MESSAGE));
    return;
  }

  try {
    const decoded = jwt.verify(header.slice(BEARER_PREFIX.length), env.JWT_SECRET);

    if (typeof decoded === 'string' || typeof decoded.sub !== 'string' || typeof decoded.email !== 'string') {
      throw new Error('Token payload is missing required claims.');
    }

    req.user = { id: decoded.sub, email: decoded.email };
    next();
  } catch (error: unknown) {
    next(new AppError(401, UNAUTHORIZED_MESSAGE));
  }
};
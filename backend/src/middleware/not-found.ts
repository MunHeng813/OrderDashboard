import type { NextFunction, Request, Response } from 'express';
import { AppError } from '../utils/app-error.js';

export const notFoundHandler = (_req: Request, _res: Response, next: NextFunction): void => {
  next(new AppError(404, 'Requested resource was not found.'));
};
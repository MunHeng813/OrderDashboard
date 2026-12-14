import type { NextFunction, Request, Response } from 'express';
import type { ZodType } from 'zod';
import { AppError } from '../utils/app-error.js';

type RequestSource = 'body' | 'params';

export const validate =
  (schema: ZodType, source: RequestSource = 'body') =>
  (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req[source]);

    if (!result.success) {
      next(new AppError(400, 'Please correct the highlighted fields.', result.error.flatten().fieldErrors));
      return;
    }

    if (source === 'body') {
      req.body = result.data;
    } else {
      req.params = result.data as Request['params'];
    }

    next();
  };
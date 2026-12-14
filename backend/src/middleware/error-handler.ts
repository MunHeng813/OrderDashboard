import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../utils/app-error.js';

const SERVER_ERROR_MESSAGE = 'Something went wrong on our end. Please try again later.';

const isMalformedJson = (error: unknown): boolean =>
  error instanceof SyntaxError && (error as { type?: string }).type === 'entity.parse.failed';

export const errorHandler = (error: unknown, _req: Request, res: Response, _next: NextFunction): void => {
  if (error instanceof AppError) {
    res.status(error.statusCode).json({
      message: error.message,
      ...(error.details ? { details: error.details } : {}),
    });
    return;
  }

  if (error instanceof ZodError) {
    res.status(400).json({
      message: 'Please correct the highlighted fields.',
      details: error.flatten().fieldErrors,
    });
    return;
  }

  if (isMalformedJson(error)) {
    res.status(400).json({ message: 'Malformed JSON request body.' });
    return;
  }

  console.error('[unhandled error]', error);
  res.status(500).json({ message: SERVER_ERROR_MESSAGE });
};
import { rateLimit } from 'express-rate-limit';

export const aiChatRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many assistant requests. Please wait a moment and try again.',
  },
});
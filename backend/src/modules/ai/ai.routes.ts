import { Router } from 'express';
import { aiChatRateLimiter } from '../../middleware/ai-rate-limit.js';
import { authenticate } from '../../middleware/authenticate.js';
import { validate } from '../../middleware/validate.js';
import { aiController } from './ai.controller.js';
import { chatRequestSchema } from './ai.schema.js';

export const aiRouter = Router();

aiRouter.use(authenticate);
aiRouter.post('/chat', aiChatRateLimiter, validate(chatRequestSchema), aiController.chat);
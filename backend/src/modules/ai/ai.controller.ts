import type { Request, Response } from 'express';
import type { ChatRequestInput } from './ai.schema.js';
import { aiService } from './ai.service.js';

export const aiController = {
  chat: async (req: Request, res: Response): Promise<void> => {
    const result = await aiService.chat(req.body as ChatRequestInput);
    res.json(result);
  },
};
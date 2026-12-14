import type { Request, Response } from 'express';
import type { LoginInput, RegisterInput } from './auth.schema.js';
import { authService } from './auth.service.js';

export const authController = {
  register: async (req: Request, res: Response): Promise<void> => {
    const session = await authService.register(req.body as RegisterInput);
    res.status(201).json(session);
  },

  login: async (req: Request, res: Response): Promise<void> => {
    const session = await authService.login(req.body as LoginInput);
    res.json(session);
  },
};
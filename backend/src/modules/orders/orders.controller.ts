import type { Request, Response } from 'express';
import {
  listOrdersQuerySchema,
  type CreateOrderInput,
  type UpdateOrderStatusInput,
} from './orders.schema.js';
import { ordersService } from './orders.service.js';

export const ordersController = {
  list: async (req: Request, res: Response): Promise<void> => {
    const query = listOrdersQuerySchema.parse(req.query);
    const result = await ordersService.list(query);
    res.json(result);
  },

  create: async (req: Request, res: Response): Promise<void> => {
    const order = await ordersService.create(req.body as CreateOrderInput);
    res.status(201).json(order);
  },

  updateStatus: async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params as { id: string };
    const { status } = req.body as UpdateOrderStatusInput;
    const order = await ordersService.updateStatus(id, status);
    res.json(order);
  },
};
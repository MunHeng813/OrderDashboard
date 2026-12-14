import { AppError } from '../../utils/app-error.js';
import { ordersRepository } from './orders.repository.js';
import type { CreateOrderInput, ListOrdersQuery, OrderStatus } from './orders.schema.js';

export const ordersService = {
  list: async ({ page, limit }: ListOrdersQuery) => {
    const [items, total] = await Promise.all([
      ordersRepository.findPage(limit, (page - 1) * limit),
      ordersRepository.count(),
    ]);

    return {
      items,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    };
  },

  create: (input: CreateOrderInput) => ordersRepository.create(input),

  updateStatus: async (id: string, status: OrderStatus) => {
    const order = await ordersRepository.updateStatus(id, status);
    if (!order) {
      throw new AppError(404, 'Production order was not found.');
    }
    return order;
  },
};
import { AppError } from '../../utils/app-error.js';
import { ordersRepository, type OrderSearchFilters } from './orders.repository.js';
import {
  formatLocalDate,
  type CreateOrderInput,
  type ListOrdersQuery,
  type UpdateOrderInput,
} from './orders.schema.js';
import { canTransitionStatus } from './orders.transitions.js';

const ORDER_NOT_FOUND_MESSAGE = 'Production order was not found.';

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

  update: async (id: string, input: UpdateOrderInput) => {
    const current = await ordersRepository.findById(id);
    if (!current) {
      throw new AppError(404, ORDER_NOT_FOUND_MESSAGE);
    }

    if (input.status && !canTransitionStatus(current.status, input.status)) {
      throw new AppError(409, 'This status change is not allowed for the current order status.');
    }

    const updated = await ordersRepository.update(id, input);
    if (!updated) {
      throw new AppError(404, ORDER_NOT_FOUND_MESSAGE);
    }
    return updated;
  },

  remove: async (id: string): Promise<void> => {
    const deleted = await ordersRepository.remove(id);
    if (!deleted) {
      throw new AppError(404, ORDER_NOT_FOUND_MESSAGE);
    }
  },

  search: (filters: OrderSearchFilters) => ordersRepository.search(filters),

  summary: async () => {
    const [byStatus, overdue] = await Promise.all([
      ordersRepository.countByStatus(),
      ordersRepository.countOverdue(formatLocalDate(new Date())),
    ]);
    return { byStatus, overdue };
  },
};
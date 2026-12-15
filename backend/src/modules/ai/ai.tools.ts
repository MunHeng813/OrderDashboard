import { z } from 'zod';
import { formatOrderReference } from '../../utils/order-reference.js';
import type { ProductionOrder } from '../orders/orders.repository.js';
import { ORDER_STATUSES, orderStatusSchema, type OrderStatus } from '../orders/orders.schema.js';
import { ordersService } from '../orders/orders.service.js';
import type { ToolDefinition } from './ai.client.js';

export interface ChatOrderCard {
  reference: string;
  productName: string;
  quantity: number;
  status: OrderStatus;
  dueDate: string;
}

export const toOrderCard = (order: ProductionOrder): ChatOrderCard => ({
  reference: formatOrderReference(order.id),
  productName: order.productName,
  quantity: order.quantity,
  status: order.status,
  dueDate: order.dueDate,
});

export const aiTools: ToolDefinition[] = [
  {
    type: 'function',
    function: {
      name: 'search_orders',
      description:
        'Find production orders by status, product name, or due date. Use it for any question about specific orders.',
      parameters: {
        type: 'object',
        properties: {
          status: {
            type: 'string',
            enum: [...ORDER_STATUSES],
            description: 'Order status filter.',
          },
          productName: {
            type: 'string',
            description: 'Full or partial product name.',
          },
          dueBefore: {
            type: 'string',
            description: 'Return orders due on or before this date, formatted YYYY-MM-DD.',
          },
          limit: {
            type: 'integer',
            minimum: 1,
            maximum: 20,
            description: 'Maximum number of orders to return. Defaults to 10.',
          },
        },
        additionalProperties: false,
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_production_summary',
      description:
        'Return the number of production orders per status and the number of open orders past their due date.',
      parameters: { type: 'object', properties: {}, additionalProperties: false },
    },
  },
];

const searchOrdersArgsSchema = z.object({
  status: orderStatusSchema.optional(),
  productName: z.string().trim().min(1).max(150).optional(),
  dueBefore: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
  limit: z.coerce.number().int().min(1).max(20).default(10),
});

export interface ToolExecutionResult {
  content: string;
  cards: ChatOrderCard[];
}

const failure = (message: string): ToolExecutionResult => ({
  content: JSON.stringify({ error: message }),
  cards: [],
});

export const executeTool = async (name: string, rawArguments: string): Promise<ToolExecutionResult> => {
  let args: unknown;
  try {
    args = rawArguments.trim() ? JSON.parse(rawArguments) : {};
  } catch {
    return failure('Tool arguments must be valid JSON.');
  }

  if (name === 'search_orders') {
    const parsed = searchOrdersArgsSchema.safeParse(args);
    if (!parsed.success) {
      return failure('Search filters are invalid.');
    }
    const cards = (await ordersService.search(parsed.data)).map(toOrderCard);
    return { content: JSON.stringify({ count: cards.length, orders: cards }), cards };
  }

  if (name === 'get_production_summary') {
    const summary = await ordersService.summary();
    return { content: JSON.stringify(summary), cards: [] };
  }

  return failure('Unknown tool.');
};
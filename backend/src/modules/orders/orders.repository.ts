import { count, desc, eq } from 'drizzle-orm';
import { db } from '../../db/client.js';
import { productionOrders } from '../../db/schema.js';
import type { CreateOrderInput, OrderStatus } from './orders.schema.js';

export type ProductionOrder = typeof productionOrders.$inferSelect;

export const ordersRepository = {
  findPage: (limit: number, offset: number): Promise<ProductionOrder[]> =>
    db
      .select()
      .from(productionOrders)
      .orderBy(desc(productionOrders.createdAt), desc(productionOrders.id))
      .limit(limit)
      .offset(offset),

  count: async (): Promise<number> => {
    const [row] = await db.select({ value: count() }).from(productionOrders);
    return row?.value ?? 0;
  },

  create: async (input: CreateOrderInput): Promise<ProductionOrder> => {
    const [row] = await db.insert(productionOrders).values(input).returning();
    if (!row) {
      throw new Error('Insert into production_orders returned no row.');
    }
    return row;
  },

  updateStatus: async (id: string, status: OrderStatus): Promise<ProductionOrder | null> => {
    const [row] = await db
      .update(productionOrders)
      .set({ status, updatedAt: new Date() })
      .where(eq(productionOrders.id, id))
      .returning();
    return row ?? null;
  },
};
import { and, asc, count, desc, eq, ilike, lt, lte, ne, type SQL } from 'drizzle-orm';
import { db } from '../../db/client.js';
import { productionOrders } from '../../db/schema.js';
import type { CreateOrderInput, OrderStatus, UpdateOrderInput } from './orders.schema.js';

export type ProductionOrder = typeof productionOrders.$inferSelect;

export interface OrderSearchFilters {
  status?: OrderStatus | undefined;
  productName?: string | undefined;
  dueBefore?: string | undefined;
  limit: number;
}

const escapeLikePattern = (value: string): string => value.replace(/[\\%_]/g, '\\$&');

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

  findById: async (id: string): Promise<ProductionOrder | null> => {
    const [row] = await db
      .select()
      .from(productionOrders)
      .where(eq(productionOrders.id, id))
      .limit(1);
    return row ?? null;
  },

  create: async (input: CreateOrderInput): Promise<ProductionOrder> => {
    const [row] = await db.insert(productionOrders).values(input).returning();
    if (!row) {
      throw new Error('Insert into production_orders returned no row.');
    }
    return row;
  },

  update: async (id: string, changes: UpdateOrderInput): Promise<ProductionOrder | null> => {
    const [row] = await db
      .update(productionOrders)
      .set({ ...changes, updatedAt: new Date() })
      .where(eq(productionOrders.id, id))
      .returning();
    return row ?? null;
  },

  remove: async (id: string): Promise<boolean> => {
    const rows = await db
      .delete(productionOrders)
      .where(eq(productionOrders.id, id))
      .returning({ id: productionOrders.id });
    return rows.length > 0;
  },

  search: (filters: OrderSearchFilters): Promise<ProductionOrder[]> => {
    const conditions: SQL[] = [];
    if (filters.status) {
      conditions.push(eq(productionOrders.status, filters.status));
    }
    if (filters.productName) {
      conditions.push(
        ilike(productionOrders.productName, `%${escapeLikePattern(filters.productName)}%`),
      );
    }
    if (filters.dueBefore) {
      conditions.push(lte(productionOrders.dueDate, filters.dueBefore));
    }

    return db
      .select()
      .from(productionOrders)
      .where(and(...conditions))
      .orderBy(asc(productionOrders.dueDate), asc(productionOrders.id))
      .limit(filters.limit);
  },

  countByStatus: async (): Promise<Record<OrderStatus, number>> => {
    const rows = await db
      .select({ status: productionOrders.status, value: count() })
      .from(productionOrders)
      .groupBy(productionOrders.status);

    const totals: Record<OrderStatus, number> = { PENDING: 0, IN_PROGRESS: 0, COMPLETED: 0 };
    for (const row of rows) {
      totals[row.status] = row.value;
    }
    return totals;
  },

  countOverdue: async (today: string): Promise<number> => {
    const [row] = await db
      .select({ value: count() })
      .from(productionOrders)
      .where(
        and(lt(productionOrders.dueDate, today), ne(productionOrders.status, 'COMPLETED')),
      );
    return row?.value ?? 0;
  },
};
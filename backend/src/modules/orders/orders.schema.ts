import { z } from 'zod';

export const ORDER_STATUSES = ['PENDING', 'IN_PROGRESS', 'COMPLETED'] as const;
export const orderStatusSchema = z.enum(ORDER_STATUSES);
export type OrderStatus = z.infer<typeof orderStatusSchema>;

export const formatLocalDate = (date: Date): string => {
  const offsetMs = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - offsetMs).toISOString().slice(0, 10);
};

const productNameSchema = z
  .string()
  .trim()
  .min(1, 'Product name is required.')
  .max(150, 'Product name must be 150 characters or fewer.');

const quantitySchema = z
  .number()
  .int('Quantity must be a whole number.')
  .positive('Quantity must be greater than zero.')
  .max(1_000_000, 'Quantity must be 1,000,000 or fewer.');

const dueDateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Due date must use the YYYY-MM-DD format.')
  .refine((value) => {
    const parsed = new Date(`${value}T00:00:00Z`);
    return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
  }, 'Due date is not a valid calendar date.')
  .refine((value) => value >= formatLocalDate(new Date()), 'Due date cannot be in the past.');

export const createOrderSchema = z.object({
  productName: productNameSchema,
  quantity: quantitySchema,
  dueDate: dueDateSchema,
});

export const updateOrderSchema = z
  .strictObject({
    productName: productNameSchema.optional(),
    quantity: quantitySchema.optional(),
    dueDate: dueDateSchema.optional(),
    status: orderStatusSchema.optional(),
  })
  .refine((value) => Object.keys(value).length > 0, 'Provide at least one field to update.');

export const orderIdParamsSchema = z.object({
  id: z.string().uuid('Order ID must be a valid UUID.'),
});

export const listOrdersQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
export type UpdateOrderInput = z.infer<typeof updateOrderSchema>;
export type ListOrdersQuery = z.infer<typeof listOrdersQuerySchema>;
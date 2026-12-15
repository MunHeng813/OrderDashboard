import { describe, expect, it } from 'vitest';
import {
  createOrderSchema,
  updateOrderSchema,
} from '../../src/modules/orders/orders.schema.js';
import { daysFromToday } from '../helpers/dates.js';

const validPayload = () => ({
  productName: 'Steel Bracket',
  quantity: 250,
  dueDate: daysFromToday(7),
});

const messagesFor = (result: { success: boolean; error?: { issues: { message: string }[] } }): string[] =>
  result.success ? [] : (result.error?.issues.map((issue) => issue.message) ?? []);

describe('createOrderSchema (order creation validation)', () => {
  it('accepts a valid order payload', () => {
    const result = createOrderSchema.safeParse(validPayload());

    expect(result.success).toBe(true);
  });

  it('trims surrounding whitespace from the product name', () => {
    const result = createOrderSchema.parse({ ...validPayload(), productName: '  Steel Bracket  ' });

    expect(result.productName).toBe('Steel Bracket');
  });

  it('rejects a blank product name', () => {
    const result = createOrderSchema.safeParse({ ...validPayload(), productName: '   ' });

    expect(messagesFor(result)).toContain('Product name is required.');
  });

  it('rejects a product name longer than 150 characters', () => {
    const result = createOrderSchema.safeParse({ ...validPayload(), productName: 'A'.repeat(151) });

    expect(messagesFor(result)).toContain('Product name must be 150 characters or fewer.');
  });

  it.each([0, -5])('rejects a non-positive quantity (%s)', (quantity) => {
    const result = createOrderSchema.safeParse({ ...validPayload(), quantity });

    expect(messagesFor(result)).toContain('Quantity must be greater than zero.');
  });

  it('rejects a fractional quantity', () => {
    const result = createOrderSchema.safeParse({ ...validPayload(), quantity: 2.5 });

    expect(messagesFor(result)).toContain('Quantity must be a whole number.');
  });

  it('rejects a quantity above the 1,000,000 limit', () => {
    const result = createOrderSchema.safeParse({ ...validPayload(), quantity: 1_000_001 });

    expect(messagesFor(result)).toContain('Quantity must be 1,000,000 or fewer.');
  });

  it('rejects a due date that is not in YYYY-MM-DD format', () => {
    const result = createOrderSchema.safeParse({ ...validPayload(), dueDate: '07/12/2099' });

    expect(messagesFor(result)).toContain('Due date must use the YYYY-MM-DD format.');
  });

  it('rejects a due date that does not exist on the calendar', () => {
    const nextYear = new Date().getFullYear() + 1;
    const result = createOrderSchema.safeParse({ ...validPayload(), dueDate: `${nextYear}-02-30` });

    expect(messagesFor(result)).toContain('Due date is not a valid calendar date.');
  });

  it('rejects a due date in the past', () => {
    const result = createOrderSchema.safeParse({ ...validPayload(), dueDate: daysFromToday(-1) });

    expect(messagesFor(result)).toContain('Due date cannot be in the past.');
  });

  it("accepts today's date as a due date", () => {
    const result = createOrderSchema.safeParse({ ...validPayload(), dueDate: daysFromToday(0) });

    expect(result.success).toBe(true);
  });
});

describe('updateOrderSchema (order update validation)', () => {
  it('accepts a status-only change', () => {
    const result = updateOrderSchema.safeParse({ status: 'IN_PROGRESS' });

    expect(result.success).toBe(true);
  });

  it('rejects an empty update body', () => {
    const result = updateOrderSchema.safeParse({});

    expect(messagesFor(result)).toContain('Provide at least one field to update.');
  });

  it('rejects unknown fields', () => {
    const result = updateOrderSchema.safeParse({ status: 'COMPLETED', owner: 'someone' });

    expect(result.success).toBe(false);
  });

  it('rejects an unknown status value', () => {
    const result = updateOrderSchema.safeParse({ status: 'CANCELLED' });

    expect(result.success).toBe(false);
  });
});

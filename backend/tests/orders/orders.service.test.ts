import { randomUUID } from 'node:crypto';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ordersRepository, type ProductionOrder } from '../../src/modules/orders/orders.repository.js';
import { ordersService } from '../../src/modules/orders/orders.service.js';
import type { CreateOrderInput, OrderStatus } from '../../src/modules/orders/orders.schema.js';
import { daysFromToday } from '../helpers/dates.js';

vi.mock('../../src/modules/orders/orders.repository.js', () => ({
  ordersRepository: {
    findPage: vi.fn(),
    count: vi.fn(),
    findById: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
    search: vi.fn(),
    countByStatus: vi.fn(),
    countOverdue: vi.fn(),
  },
}));

const repo = vi.mocked(ordersRepository);

const buildOrder = (overrides: Partial<ProductionOrder> = {}): ProductionOrder => ({
  id: randomUUID(),
  productName: 'Steel Bracket',
  quantity: 250,
  status: 'PENDING',
  dueDate: daysFromToday(7),
  createdAt: new Date(),
  updatedAt: new Date(),
  ...overrides,
});

const newOrderInput = (): CreateOrderInput => ({
  productName: 'Steel Bracket',
  quantity: 250,
  dueDate: daysFromToday(7),
});

const expectAppError = async (promise: Promise<unknown>, statusCode: number, message: string) => {
  await expect(promise).rejects.toMatchObject({ statusCode, message });
};

beforeEach(() => {
  vi.clearAllMocks();
});

describe('ordersService.create', () => {
  it('persists the validated payload and returns the stored order', async () => {
    const input = newOrderInput();
    const stored = buildOrder({ productName: input.productName, quantity: input.quantity, dueDate: input.dueDate });
    repo.create.mockResolvedValue(stored);

    const result = await ordersService.create(input);

    expect(repo.create).toHaveBeenCalledTimes(1);
    expect(repo.create).toHaveBeenCalledWith(input);
    expect(result).toBe(stored);
  });

  it('propagates repository failures so the centralized error handler can respond', async () => {
    repo.create.mockRejectedValue(new Error('database unavailable'));

    await expect(ordersService.create(newOrderInput())).rejects.toThrow('database unavailable');
  });
});

describe('ordersService.update (status transition rules)', () => {
  it.each<[OrderStatus, OrderStatus]>([
    ['PENDING', 'IN_PROGRESS'],
    ['IN_PROGRESS', 'COMPLETED'],
    ['IN_PROGRESS', 'PENDING'],
  ])('allows the %s -> %s transition', async (from, to) => {
    const current = buildOrder({ status: from });
    repo.findById.mockResolvedValue(current);
    repo.update.mockResolvedValue({ ...current, status: to });

    const result = await ordersService.update(current.id, { status: to });

    expect(repo.update).toHaveBeenCalledWith(current.id, { status: to });
    expect(result.status).toBe(to);
  });

  it.each<[OrderStatus, OrderStatus]>([
    ['PENDING', 'COMPLETED'],
    ['COMPLETED', 'PENDING'],
    ['COMPLETED', 'IN_PROGRESS'],
  ])('rejects the %s -> %s transition with a 409 and does not write', async (from, to) => {
    const current = buildOrder({ status: from });
    repo.findById.mockResolvedValue(current);

    await expectAppError(
      ordersService.update(current.id, { status: to }),
      409,
      'This status change is not allowed for the current order status.',
    );
    expect(repo.update).not.toHaveBeenCalled();
  });

  it('updates non-status fields without checking the transition table', async () => {
    const current = buildOrder({ status: 'COMPLETED' });
    repo.findById.mockResolvedValue(current);
    repo.update.mockResolvedValue({ ...current, quantity: 300 });

    const result = await ordersService.update(current.id, { quantity: 300 });

    expect(repo.update).toHaveBeenCalledWith(current.id, { quantity: 300 });
    expect(result.quantity).toBe(300);
  });

  it('returns a 404 when the order does not exist', async () => {
    repo.findById.mockResolvedValue(null);

    await expectAppError(
      ordersService.update(randomUUID(), { quantity: 10 }),
      404,
      'Production order was not found.',
    );
    expect(repo.update).not.toHaveBeenCalled();
  });
});

describe('ordersService.list (pagination metadata)', () => {
  it('computes the offset from page and limit and reports total pages', async () => {
    repo.findPage.mockResolvedValue([]);
    repo.count.mockResolvedValue(25);

    const result = await ordersService.list({ page: 3, limit: 10 });

    expect(repo.findPage).toHaveBeenCalledWith(10, 20);
    expect(result.meta).toEqual({ page: 3, limit: 10, total: 25, totalPages: 3 });
  });

  it('reports one page when there are no orders', async () => {
    repo.findPage.mockResolvedValue([]);
    repo.count.mockResolvedValue(0);

    const result = await ordersService.list({ page: 1, limit: 10 });

    expect(result.meta.totalPages).toBe(1);
  });
});

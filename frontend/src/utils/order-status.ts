import type { OrderStatus } from '../types/order';

export const STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING: 'Pending',
  IN_PROGRESS: 'In Progress',
  COMPLETED: 'Completed',
};

// Mirrors backend/src/modules/orders/orders.transitions.ts. Keep both in sync.
const ALLOWED_TRANSITIONS: Record<OrderStatus, readonly OrderStatus[]> = {
  PENDING: ['IN_PROGRESS'],
  IN_PROGRESS: ['PENDING', 'COMPLETED'],
  COMPLETED: [],
};

export const getAllowedTransitions = (status: OrderStatus): readonly OrderStatus[] =>
  ALLOWED_TRANSITIONS[status];
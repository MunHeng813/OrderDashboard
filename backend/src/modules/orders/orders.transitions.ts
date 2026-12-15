import type { OrderStatus } from './orders.schema.js';

export const ALLOWED_STATUS_TRANSITIONS: Record<OrderStatus, readonly OrderStatus[]> = {
  PENDING: ['IN_PROGRESS'],
  IN_PROGRESS: ['PENDING', 'COMPLETED'],
  COMPLETED: [],
};

export const canTransitionStatus = (from: OrderStatus, to: OrderStatus): boolean =>
  from === to || ALLOWED_STATUS_TRANSITIONS[from].includes(to);
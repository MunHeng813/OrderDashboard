import type { OrderStatus } from '../types/order';

export const STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING: 'Pending',
  IN_PROGRESS: 'In Progress',
  COMPLETED: 'Completed',
};

export const getNextStatus = (status: OrderStatus): OrderStatus | null => {
  if (status === 'PENDING') return 'IN_PROGRESS';
  if (status === 'IN_PROGRESS') return 'PENDING';
  return null;
};
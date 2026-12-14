export const formatOrderReference = (orderId: string): string =>
  `ORD-${orderId.replace(/-/g, '').slice(0, 8).toUpperCase()}`;
export type OrderStatus = 'PENDING' | 'IN_PROGRESS' | 'COMPLETED';

export interface ProductionOrder {
  id: string;
  productName: string;
  quantity: number;
  status: OrderStatus;
  dueDate: string;
  createdAt: string;
  updatedAt: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface OrdersPage {
  items: ProductionOrder[];
  meta: PaginationMeta;
}

export interface CreateOrderPayload {
  productName: string;
  quantity: number;
  dueDate: string;
}

export interface UpdateOrderPayload {
  productName?: string;
  quantity?: number;
  dueDate?: string;
  status?: OrderStatus;
}
import type { CreateOrderPayload, OrdersPage, OrderStatus, ProductionOrder } from '../types/order';
import { http } from './http';

export const fetchOrdersRequest = async (page: number, limit: number): Promise<OrdersPage> =>
  (await http.get<OrdersPage>('/orders', { params: { page, limit } })).data;

export const createOrderRequest = async (payload: CreateOrderPayload): Promise<ProductionOrder> =>
  (await http.post<ProductionOrder>('/orders', payload)).data;

export const updateOrderStatusRequest = async (id: string, status: OrderStatus): Promise<ProductionOrder> =>
  (await http.patch<ProductionOrder>(`/orders/${id}`, { status })).data;
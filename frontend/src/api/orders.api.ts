import type {
  CreateOrderPayload,
  OrdersPage,
  ProductionOrder,
  UpdateOrderPayload,
} from '../types/order';
import { http } from './http';

export const fetchOrdersRequest = async (page: number, limit: number): Promise<OrdersPage> =>
  (await http.get<OrdersPage>('/orders', { params: { page, limit } })).data;

export const createOrderRequest = async (payload: CreateOrderPayload): Promise<ProductionOrder> =>
  (await http.post<ProductionOrder>('/orders', payload)).data;

export const updateOrderRequest = async (
  id: string,
  payload: UpdateOrderPayload,
): Promise<ProductionOrder> =>
  (await http.patch<ProductionOrder>(`/orders/${encodeURIComponent(id)}`, payload)).data;

export const deleteOrderRequest = async (id: string): Promise<void> => {
  await http.delete(`/orders/${encodeURIComponent(id)}`);
};
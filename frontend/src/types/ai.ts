import type { OrderStatus } from './order';

export type ChatRole = 'user' | 'assistant';

export interface ChatOrderCard {
  reference: string;
  productName: string;
  quantity: number;
  status: OrderStatus;
  dueDate: string;
}

export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
  orders: ChatOrderCard[];
}

export interface ChatRequestMessage {
  role: ChatRole;
  content: string;
}

export interface ChatResponse {
  reply: string;
  orders: ChatOrderCard[];
}
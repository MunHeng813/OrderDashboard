import { defineStore } from 'pinia';
import { ref } from 'vue';
import {
  createOrderRequest,
  fetchOrdersRequest,
  updateOrderStatusRequest,
} from '../api/orders.api';
import type { CreateOrderPayload, PaginationMeta, ProductionOrder } from '../types/order';
import { getNextStatus } from '../utils/order-status';
import { getUserFacingError } from '../utils/user-facing-error';

const PAGE_SIZE = 10;

export const useOrdersStore = defineStore('orders', () => {
  const orders = ref<ProductionOrder[]>([]);
  const meta = ref<PaginationMeta>({ page: 1, limit: PAGE_SIZE, total: 0, totalPages: 1 });
  const isLoading = ref(false);
  const isSaving = ref(false);
  const updatingIds = ref<string[]>([]);
  const errorMessage = ref<string | null>(null);

  const fetchOrders = async (page: number = meta.value.page): Promise<void> => {
    isLoading.value = true;
    errorMessage.value = null;
    try {
      const data = await fetchOrdersRequest(page, meta.value.limit);
      orders.value = data.items;
      meta.value = data.meta;
    } catch (error: unknown) {
      errorMessage.value = getUserFacingError(error);
    } finally {
      isLoading.value = false;
    }
  };

  const createOrder = async (payload: CreateOrderPayload): Promise<boolean> => {
    isSaving.value = true;
    errorMessage.value = null;
    try {
      await createOrderRequest(payload);
      await fetchOrders(1);
      return true;
    } catch (error: unknown) {
      errorMessage.value = getUserFacingError(error);
      return false;
    } finally {
      isSaving.value = false;
    }
  };

  const toggleStatus = async (order: ProductionOrder): Promise<void> => {
    const nextStatus = getNextStatus(order.status);
    if (!nextStatus || updatingIds.value.includes(order.id)) {
      return;
    }

    updatingIds.value.push(order.id);
    errorMessage.value = null;
    try {
      const updated = await updateOrderStatusRequest(order.id, nextStatus);
      orders.value = orders.value.map((item) => (item.id === updated.id ? updated : item));
    } catch (error: unknown) {
      errorMessage.value = getUserFacingError(error);
    } finally {
      updatingIds.value = updatingIds.value.filter((id) => id !== order.id);
    }
  };

  const clearError = (): void => {
    errorMessage.value = null;
  };

  return {
    orders,
    meta,
    isLoading,
    isSaving,
    updatingIds,
    errorMessage,
    fetchOrders,
    createOrder,
    toggleStatus,
    clearError,
  };
});
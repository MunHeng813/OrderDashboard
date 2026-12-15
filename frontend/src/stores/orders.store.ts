import { defineStore } from 'pinia';
import { ref } from 'vue';
import {
  createOrderRequest,
  deleteOrderRequest,
  fetchOrdersRequest,
  updateOrderRequest,
} from '../api/orders.api';
import type {
  CreateOrderPayload,
  PaginationMeta,
  ProductionOrder,
  UpdateOrderPayload,
} from '../types/order';
import { getUserFacingError } from '../utils/user-facing-error';

const PAGE_SIZE = 10;

export const useOrdersStore = defineStore('orders', () => {
  const orders = ref<ProductionOrder[]>([]);
  const meta = ref<PaginationMeta>({ page: 1, limit: PAGE_SIZE, total: 0, totalPages: 1 });
  const isLoading = ref(false);
  const isSaving = ref(false);
  const updatingIds = ref<string[]>([]);
  const errorMessage = ref<string | null>(null);

  const isBusy = (id: string): boolean => updatingIds.value.includes(id);
  const markBusy = (id: string): void => {
    if (!isBusy(id)) updatingIds.value.push(id);
  };
  const clearBusy = (id: string): void => {
    updatingIds.value = updatingIds.value.filter((item) => item !== id);
  };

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

  const updateOrder = async (id: string, changes: UpdateOrderPayload): Promise<boolean> => {
    if (isBusy(id)) return false;
    markBusy(id);
    errorMessage.value = null;
    try {
      const updated = await updateOrderRequest(id, changes);
      orders.value = orders.value.map((item) => (item.id === updated.id ? updated : item));
      return true;
    } catch (error: unknown) {
      errorMessage.value = getUserFacingError(error);
      return false;
    } finally {
      clearBusy(id);
    }
  };

  const deleteOrder = async (id: string): Promise<boolean> => {
    if (isBusy(id)) return false;
    markBusy(id);
    errorMessage.value = null;
    try {
      await deleteOrderRequest(id);
      // If the deleted row was the only one on this page, step back a page.
      const isLastRowOnPage = orders.value.length === 1 && meta.value.page > 1;
      await fetchOrders(isLastRowOnPage ? meta.value.page - 1 : meta.value.page);
      return true;
    } catch (error: unknown) {
      errorMessage.value = getUserFacingError(error);
      return false;
    } finally {
      clearBusy(id);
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
    updateOrder,
    deleteOrder,
    clearError,
  };
});
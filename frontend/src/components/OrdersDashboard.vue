<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useAuthStore } from '../stores/auth.store';
import { useOrdersStore } from '../stores/orders.store';
import type { OrderStatus, ProductionOrder, UpdateOrderPayload } from '../types/order';
import AiAssistant from './AiAssistant.vue';
import CreateOrderForm from './CreateOrderForm.vue';
import OrderEditDialog from './OrderEditDialog.vue';
import OrderTable from './OrderTable.vue';

const authStore = useAuthStore();
const ordersStore = useOrdersStore();
const editingOrder = ref<ProductionOrder | null>(null);

onMounted(() => {
  void ordersStore.fetchOrders(1);
});

const goToPage = (page: number): void => {
  void ordersStore.fetchOrders(page);
};

const changeStatus = (order: ProductionOrder, status: OrderStatus): void => {
  void ordersStore.updateOrder(order.id, { status });
};

const openEdit = (order: ProductionOrder): void => {
  editingOrder.value = order;
};

const closeEdit = (): void => {
  editingOrder.value = null;
};

const saveEdit = async (changes: UpdateOrderPayload): Promise<void> => {
  if (!editingOrder.value) return;
  const saved = await ordersStore.updateOrder(editingOrder.value.id, changes);
  if (saved) closeEdit();
};

const confirmDelete = (order: ProductionOrder): void => {
  if (window.confirm(`Delete ${order.productName}? This action cannot be undone.`)) {
    void ordersStore.deleteOrder(order.id);
  }
};
</script>

<template>
  <section class="dashboard">
    <header class="dashboard-header">
      <h2>Orders</h2>
      <button type="button" class="secondary" @click="authStore.logout()">Log out</button>
    </header>

    <p v-if="ordersStore.errorMessage" class="alert" role="alert">{{ ordersStore.errorMessage }}</p>

    <div class="layout">
      <CreateOrderForm />

      <div class="card">
        <p v-if="ordersStore.isLoading" role="status">Loading orders…</p>

        <OrderTable
          :orders="ordersStore.orders"
          :updating-ids="ordersStore.updatingIds"
          @status-change="changeStatus"
          @edit="openEdit"
          @delete="confirmDelete"
        />

        <nav class="pagination" aria-label="Orders pagination">
          <button
            type="button"
            class="secondary"
            :disabled="ordersStore.meta.page <= 1"
            @click="goToPage(ordersStore.meta.page - 1)"
          >
            Previous
          </button>
          <span>Page {{ ordersStore.meta.page }} of {{ ordersStore.meta.totalPages }}</span>
          <button
            type="button"
            class="secondary"
            :disabled="ordersStore.meta.page >= ordersStore.meta.totalPages"
            @click="goToPage(ordersStore.meta.page + 1)"
          >
            Next
          </button>
        </nav>
      </div>
    </div>

    <OrderEditDialog
      v-if="editingOrder"
      :key="editingOrder.id"
      :order="editingOrder"
      :is-saving="ordersStore.updatingIds.includes(editingOrder.id)"
      :error-message="ordersStore.errorMessage"
      @close="closeEdit"
      @save="saveEdit"
    />

    <AiAssistant />
  </section>
</template>
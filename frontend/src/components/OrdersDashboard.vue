<script setup lang="ts">
import { onMounted } from 'vue';
import { useAuthStore } from '../stores/auth.store';
import { useOrdersStore } from '../stores/orders.store';
import CreateOrderForm from './CreateOrderForm.vue';
import OrderTable from './OrderTable.vue';

const authStore = useAuthStore();
const ordersStore = useOrdersStore();

onMounted(() => {
  void ordersStore.fetchOrders(1);
});

const goToPage = (page: number): void => {
  void ordersStore.fetchOrders(page);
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
          @toggle-status="ordersStore.toggleStatus"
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
  </section>
</template>
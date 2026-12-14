<script setup lang="ts">
import type { ProductionOrder } from '../types/order';
import { STATUS_LABELS, getNextStatus } from '../utils/order-status';

const props = defineProps<{
  orders: ProductionOrder[];
  updatingIds: string[];
}>();

const emit = defineEmits<{
  'toggle-status': [order: ProductionOrder];
}>();

const isBusy = (order: ProductionOrder): boolean => props.updatingIds.includes(order.id);

const actionText = (order: ProductionOrder): string => {
  if (isBusy(order)) return 'Updating…';
  const next = getNextStatus(order.status);
  return next ? `Move to ${STATUS_LABELS[next]}` : 'Completed';
};
</script>

<template>
  <div class="table-wrapper">
    <table>
      <caption class="visually-hidden">Production orders</caption>
      <thead>
        <tr>
          <th scope="col">Order ID</th>
          <th scope="col">Product Name</th>
          <th scope="col">Quantity</th>
          <th scope="col">Status</th>
          <th scope="col">Due Date</th>
          <th scope="col">Action</th>
        </tr>
      </thead>
      <tbody>
        <tr v-if="orders.length === 0">
          <td colspan="6">No production orders found.</td>
        </tr>
        <tr v-for="order in orders" :key="order.id">
          <td class="mono">{{ order.id }}</td>
          <td>{{ order.productName }}</td>
          <td>{{ order.quantity.toLocaleString() }}</td>
          <td>
            <span :class="['badge', `badge--${order.status.toLowerCase()}`]">
              {{ STATUS_LABELS[order.status] }}
            </span>
          </td>
          <td>{{ order.dueDate }}</td>
          <td>
            <button
              type="button"
              :disabled="!getNextStatus(order.status) || isBusy(order)"
              :aria-label="`${actionText(order)} for ${order.productName}`"
              @click="emit('toggle-status', order)"
            >
              {{ actionText(order) }}
            </button>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
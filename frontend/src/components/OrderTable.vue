<script setup lang="ts">
import type { OrderStatus, ProductionOrder } from '../types/order';
import { formatOrderReference } from '../utils/order-reference';
import { getAllowedTransitions, STATUS_LABELS } from '../utils/order-status';

const props = defineProps<{
  orders: ProductionOrder[];
  updatingIds: string[];
}>();

const emit = defineEmits<{
  'status-change': [order: ProductionOrder, status: OrderStatus];
  edit: [order: ProductionOrder];
  delete: [order: ProductionOrder];
}>();

const STATUS_TONE_CLASS: Record<OrderStatus, string> = {
  PENDING: 'status-select--pending',
  IN_PROGRESS: 'status-select--progress',
  COMPLETED: 'status-select--completed',
};

const isBusy = (order: ProductionOrder): boolean => props.updatingIds.includes(order.id);

const isLocked = (order: ProductionOrder): boolean =>
  getAllowedTransitions(order.status).length === 0;

const statusOptions = (order: ProductionOrder): OrderStatus[] => [
  order.status,
  ...getAllowedTransitions(order.status),
];

const onStatusChange = (order: ProductionOrder, event: Event): void => {
  const target = event.target as HTMLSelectElement;
  emit('status-change', order, target.value as OrderStatus);
};
</script>

<template>
  <div class="table-wrapper">
    <table>
      <caption class="visually-hidden">Production orders</caption>
      <thead>
        <tr>
          <th scope="col">Reference</th>
          <th scope="col">Product Name</th>
          <th scope="col">Quantity</th>
          <th scope="col">Status</th>
          <th scope="col">Due Date</th>
          <th scope="col">Actions</th>
        </tr>
      </thead>
      <tbody>
        <tr v-if="orders.length === 0">
          <td colspan="6">No production orders found.</td>
        </tr>
        <tr v-for="(order, index) in orders" :key="order.id">
          <td class="mono">{{ formatOrderReference(order.id) }}</td>
          <td>{{ order.productName }}</td>
          <td>{{ order.quantity.toLocaleString() }}</td>
          <td>
            <label class="visually-hidden" :for="`status-${index}`">
              Status for {{ order.productName }}
            </label>
            <select
              :id="`status-${index}`"
              :class="['status-select', STATUS_TONE_CLASS[order.status]]"
              :value="order.status"
              :disabled="isBusy(order) || isLocked(order)"
              :aria-describedby="isLocked(order) ? `status-locked-${index}` : undefined"
              @change="onStatusChange(order, $event)"
            >
              <option v-for="status in statusOptions(order)" :key="status" :value="status">
                {{ STATUS_LABELS[status] }}
              </option>
            </select>
            <span v-if="isLocked(order)" :id="`status-locked-${index}`" class="visually-hidden">
              Completed orders cannot change status.
            </span>
          </td>
          <td>{{ order.dueDate }}</td>
          <td class="actions">
            <button
              type="button"
              class="secondary"
              :disabled="isBusy(order)"
              :aria-label="`Edit ${order.productName}`"
              @click="emit('edit', order)"
            >
              Edit
            </button>
            <button
              type="button"
              class="danger"
              :disabled="isBusy(order)"
              :aria-label="`Delete ${order.productName}`"
              @click="emit('delete', order)"
            >
              Delete
            </button>
            <span v-if="isBusy(order)" class="busy-text" role="status">Updating…</span>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.actions {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
  align-items: center;
}

.danger {
  background: #b91c1c;
  color: #ffffff;
}

.busy-text {
  font-size: 0.85rem;
  color: #475569;
}

.status-select {
  appearance: none;
  min-width: 5.5rem;
  padding: 0.35rem 2.2rem 0.35rem 0.8rem;
  border-radius: 999px;
  border: 1px solid transparent;
  font-size: 0.875rem;
  font-weight: 600;
  line-height: 1.2;
  cursor: pointer;
  background-color: #ffffff;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20' fill='none' stroke='%23334155' stroke-width='2'%3E%3Cpath d='M6 8l4 4 4-4' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 0.7rem center;
  background-size: 0.9rem;
  transition: box-shadow 0.15s ease, transform 0.15s ease;
}

.status-select:hover:not(:disabled) {
  box-shadow: 0 2px 6px rgb(15 23 42 / 0.12);
}

.status-select:focus-visible {
  outline: 3px solid #0f766e;
  outline-offset: 2px;
}

.status-select:disabled {
  cursor: not-allowed;
  opacity: 0.9;
  background-image: none;
  padding-right: 0.8rem;
}

.status-select--pending {
  background-color: #fef3c7;
  border-color: #fcd34d;
  color: #92400e;
}

.status-select--progress {
  background-color: #dbeafe;
  border-color: #93c5fd;
  color: #1e40af;
}

.status-select--completed {
  background-color: #dcfce7;
  border-color: #86efac;
  color: #166534;
}

@media (prefers-reduced-motion: reduce) {
  .status-select {
    transition: none;
  }
}
</style>
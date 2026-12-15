<script setup lang="ts">
import { useEditOrderForm } from '../composables/useEditOrderForm';
import type { ProductionOrder, UpdateOrderPayload } from '../types/order';
import { getAllowedTransitions, STATUS_LABELS } from '../utils/order-status';

const props = defineProps<{
  order: ProductionOrder;
  isSaving: boolean;
  errorMessage: string | null;
}>();

const emit = defineEmits<{
  close: [];
  save: [changes: UpdateOrderPayload];
}>();

const { form, errors, minDueDate, submit } = useEditOrderForm(props.order);
const statusOptions = [props.order.status, ...getAllowedTransitions(props.order.status)];

const handleSubmit = (): void => {
  const result = submit();
  if (!result.isValid) return;
  if (result.changes === null) {
    emit('close');
    return;
  }
  emit('save', result.changes);
};
</script>

<template>
  <div class="dialog-backdrop">
    <section
      class="dialog"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-order-title"
      @keydown.esc="emit('close')"
    >
      <header class="dialog-header">
        <h3 id="edit-order-title">Edit production order</h3>
        <button type="button" class="secondary" aria-label="Close edit dialog" @click="emit('close')">
          Close
        </button>
      </header>

      <p v-if="errorMessage" class="dialog-alert" role="alert">{{ errorMessage }}</p>

      <form novalidate @submit.prevent="handleSubmit">
        <div class="field">
          <label for="edit-product-name">Product name</label>
          <input
            id="edit-product-name"
            v-model="form.productName"
            type="text"
            maxlength="150"
            autocomplete="off"
            autofocus
            :aria-invalid="errors.productName ? 'true' : 'false'"
            aria-describedby="edit-product-name-error"
          />
          <p v-if="errors.productName" id="edit-product-name-error" class="field-error">
            {{ errors.productName }}
          </p>
        </div>

        <div class="field">
          <label for="edit-quantity">Quantity</label>
          <input
            id="edit-quantity"
            v-model.number="form.quantity"
            type="number"
            min="1"
            step="1"
            :aria-invalid="errors.quantity ? 'true' : 'false'"
            aria-describedby="edit-quantity-error"
          />
          <p v-if="errors.quantity" id="edit-quantity-error" class="field-error">
            {{ errors.quantity }}
          </p>
        </div>

        <div class="field">
          <label for="edit-due-date">Due date</label>
          <input
            id="edit-due-date"
            v-model="form.dueDate"
            type="date"
            :min="minDueDate"
            :aria-invalid="errors.dueDate ? 'true' : 'false'"
            aria-describedby="edit-due-date-error"
          />
          <p v-if="errors.dueDate" id="edit-due-date-error" class="field-error">
            {{ errors.dueDate }}
          </p>
        </div>

        <footer class="dialog-actions">
          <button type="button" class="secondary" @click="emit('close')">Cancel</button>
          <button type="submit" :disabled="isSaving">
            {{ isSaving ? 'Saving…' : 'Save changes' }}
          </button>
        </footer>
      </form>
    </section>
  </div>
</template>

<style scoped>
.dialog-backdrop {
  position: fixed;
  inset: 0;
  background: rgb(15 23 42 / 0.45);
  display: grid;
  place-items: center;
  padding: 1rem;
  z-index: 1100;
}

.dialog {
  background: #ffffff;
  border-radius: 12px;
  width: min(480px, 100%);
  padding: 1.25rem;
  box-shadow: 0 20px 48px rgb(15 23 42 / 0.25);
}

.dialog-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.dialog-header h3 {
  margin: 0;
}

.dialog-alert {
  color: #b91c1c;
  margin: 0 0 0.75rem;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  margin-bottom: 0.9rem;
}

.field-error {
  margin: 0;
  color: #b91c1c;
  font-size: 0.85rem;
}

.dialog-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
  margin-top: 1rem;
}
</style>
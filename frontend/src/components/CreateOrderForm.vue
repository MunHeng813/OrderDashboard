<script setup lang="ts">
import { useCreateOrderForm } from '../composables/useCreateOrderForm';

const { form, fieldErrors, minDueDate, isSubmitting, submit } = useCreateOrderForm();
</script>

<template>
  <form class="card" novalidate aria-labelledby="create-order-title" @submit.prevent="submit">
    <h2 id="create-order-title">Create production order</h2>

    <div class="field">
      <label for="product-name">Product name</label>
      <input
        id="product-name"
        v-model.trim="form.productName"
        type="text"
        maxlength="150"
        autocomplete="off"
        :aria-invalid="fieldErrors.productName !== ''"
        :aria-describedby="fieldErrors.productName ? 'product-name-error' : undefined"
      />
      <p v-if="fieldErrors.productName" id="product-name-error" class="field-error">{{ fieldErrors.productName }}</p>
    </div>

    <div class="field">
      <label for="quantity">Quantity</label>
      <input
        id="quantity"
        v-model.number="form.quantity"
        type="number"
        min="1"
        step="1"
        inputmode="numeric"
        :aria-invalid="fieldErrors.quantity !== ''"
        :aria-describedby="fieldErrors.quantity ? 'quantity-error' : undefined"
      />
      <p v-if="fieldErrors.quantity" id="quantity-error" class="field-error">{{ fieldErrors.quantity }}</p>
    </div>

    <div class="field">
      <label for="due-date">Due date</label>
      <input
        id="due-date"
        v-model="form.dueDate"
        type="date"
        :min="minDueDate"
        :aria-invalid="fieldErrors.dueDate !== ''"
        :aria-describedby="fieldErrors.dueDate ? 'due-date-error' : undefined"
      />
      <p v-if="fieldErrors.dueDate" id="due-date-error" class="field-error">{{ fieldErrors.dueDate }}</p>
    </div>

    <button type="submit" :disabled="isSubmitting">
      {{ isSubmitting ? 'Creating order…' : 'Create order' }}
    </button>
  </form>
</template>
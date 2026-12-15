<script setup lang="ts">
import robotImage from '../assets/ai-robot.webp';
import type { ChatMessage } from '../types/ai';
import { STATUS_LABELS } from '../utils/order-status';

defineProps<{ message: ChatMessage }>();
</script>

<template>
  <article :class="['chat-message', `chat-message--${message.role}`]">
    <img v-if="message.role === 'assistant'" :src="robotImage" alt="" class="chat-avatar" />

    <div class="chat-message__body">
      <p class="chat-message__bubble">{{ message.content }}</p>

      <div v-if="message.orders.length > 0" class="chat-message__table-wrapper">
        <table class="chat-message__table">
          <caption class="visually-hidden">Matching production orders</caption>
          <thead>
            <tr>
              <th scope="col">Reference</th>
              <th scope="col">Product</th>
              <th scope="col">Qty</th>
              <th scope="col">Status</th>
              <th scope="col">Due</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="order in message.orders" :key="order.reference">
              <td class="mono">{{ order.reference }}</td>
              <td>{{ order.productName }}</td>
              <td>{{ order.quantity.toLocaleString() }}</td>
              <td>{{ STATUS_LABELS[order.status] }}</td>
              <td>{{ order.dueDate }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </article>
</template>

<style scoped>
.chat-message {
  display: flex;
  gap: 0.5rem;
  align-items: flex-end;
}

.chat-message--user {
  justify-content: flex-end;
}

.chat-message__body {
  max-width: 85%;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.chat-message--user .chat-message__body {
  align-items: flex-end;
}

.chat-message__bubble {
  margin: 0;
  padding: 0.6rem 0.9rem;
  border-radius: 14px 14px 14px 4px;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  color: #0f172a;
  line-height: 1.45;
  white-space: pre-wrap;
}

.chat-message--user .chat-message__bubble {
  background: #0f766e;
  border-color: #0f766e;
  color: #ffffff;
  border-radius: 14px 14px 4px 14px;
}

.chat-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  object-fit: cover;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  flex-shrink: 0;
}

.chat-message__table-wrapper {
  overflow-x: auto;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
}

.chat-message__table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.8rem;
}

.chat-message__table th,
.chat-message__table td {
  padding: 0.4rem 0.5rem;
  text-align: left;
  white-space: nowrap;
  border-bottom: 1px solid #e2e8f0;
}
</style>
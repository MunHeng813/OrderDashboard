import { defineStore } from 'pinia';
import { ref } from 'vue';
import { sendChatRequest } from '../api/ai.api';
import type { ChatMessage, ChatOrderCard, ChatRequestMessage, ChatRole } from '../types/ai';
import { getUserFacingError } from '../utils/user-facing-error';

const HISTORY_LIMIT = 10;
const WELCOME_TEXT =
  'Hello. Ask about production orders, due dates, status, or a summary of the production line.';

const createMessage = (
  role: ChatRole,
  content: string,
  orders: ChatOrderCard[] = [],
): ChatMessage => ({
  id: crypto.randomUUID(),
  role,
  content,
  orders,
});

export const useAiChatStore = defineStore('ai-chat', () => {
  const messages = ref<ChatMessage[]>([createMessage('assistant', WELCOME_TEXT)]);
  const isSending = ref(false);
  const errorMessage = ref<string | null>(null);

  const buildHistory = (): ChatRequestMessage[] =>
    messages.value
      .slice(-HISTORY_LIMIT)
      .map(({ role, content }) => ({ role, content }));

  const sendMessage = async (text: string): Promise<boolean> => {
    if (isSending.value) return false;

    const userMessage = createMessage('user', text);
    messages.value.push(userMessage);
    isSending.value = true;
    errorMessage.value = null;

    try {
      const response = await sendChatRequest(buildHistory());
      messages.value.push(createMessage('assistant', response.reply, response.orders));
      return true;
    } catch (error: unknown) {
      // Remove the unsent question so the user can retry without duplicates.
      messages.value = messages.value.filter((item) => item.id !== userMessage.id);
      errorMessage.value = getUserFacingError(error);
      return false;
    } finally {
      isSending.value = false;
    }
  };

  const clearError = (): void => {
    errorMessage.value = null;
  };

  return { messages, isSending, errorMessage, sendMessage, clearError };
});
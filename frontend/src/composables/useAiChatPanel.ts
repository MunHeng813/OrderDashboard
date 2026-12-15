import { computed, ref } from 'vue';
import { useAiChatStore } from '../stores/ai-chat.store';

export const CHAT_MESSAGE_MAX_LENGTH = 1000;

export const useAiChatPanel = () => {
  const chatStore = useAiChatStore();
  const draft = ref('');
  const trimmedDraft = computed(() => draft.value.trim());

  const canSend = computed(
    () =>
      trimmedDraft.value.length > 0 &&
      trimmedDraft.value.length <= CHAT_MESSAGE_MAX_LENGTH &&
      !chatStore.isSending,
  );

  const submit = async (): Promise<void> => {
    if (!canSend.value) return;
    const text = trimmedDraft.value;
    draft.value = '';
    const sent = await chatStore.sendMessage(text);
    // Restore the question if sending failed and the user has not started a new one.
    if (!sent && !draft.value) {
      draft.value = text;
    }
  };

  return { draft, canSend, submit, maxLength: CHAT_MESSAGE_MAX_LENGTH };
};
<script setup lang="ts">
import { nextTick, ref, watch } from 'vue';
import robotImage from '../assets/ai-robot.webp';
import { useAiChatPanel } from '../composables/useAiChatPanel';
import { useAiChatStore } from '../stores/ai-chat.store';
import ChatMessageItem from './ChatMessageItem.vue';

const chatStore = useAiChatStore();
const { draft, canSend, submit, maxLength } = useAiChatPanel();

const isOpen = ref(false);
const launcherRef = ref<HTMLButtonElement | null>(null);
const inputRef = ref<HTMLTextAreaElement | null>(null);
const listRef = ref<HTMLElement | null>(null);

const openPanel = async (): Promise<void> => {
  isOpen.value = true;
  await nextTick();
  inputRef.value?.focus();
};

const closePanel = async (): Promise<void> => {
  isOpen.value = false;
  await nextTick();
  launcherRef.value?.focus();
};

const scrollToLatest = async (): Promise<void> => {
  await nextTick();
  if (listRef.value) {
    listRef.value.scrollTop = listRef.value.scrollHeight;
  }
};

watch(
  [() => chatStore.messages.length, () => chatStore.isSending],
  () => {
    void scrollToLatest();
  },
);

const onInputKeydown = (event: KeyboardEvent): void => {
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault();
    void submit();
  }
};
</script>

<template>
  <button
    ref="launcherRef"
    v-show="!isOpen"
    type="button"
    class="ai-launcher"
    aria-label="Open AI assistant"
    aria-haspopup="dialog"
    :aria-expanded="isOpen ? 'true' : 'false'"
    @click="openPanel"
  >
    <img :src="robotImage" alt="" class="ai-launcher__image" />
  </button>

  <section
    v-if="isOpen"
    class="chat-dialog"
    role="dialog"
    aria-labelledby="ai-chat-title"
    @keydown.esc="closePanel"
  >
    <header class="chat-dialog__header">
      <div class="chat-dialog__identity">
        <img :src="robotImage" alt="" class="chat-avatar" />
        <h3 id="ai-chat-title">Production Assistant</h3>
      </div>
      <button type="button" class="secondary" aria-label="Close assistant" @click="closePanel">
        Close
      </button>
    </header>

    <div ref="listRef" class="chat-dialog__messages" role="log" aria-live="polite" aria-label="Conversation">
      <ChatMessageItem v-for="message in chatStore.messages" :key="message.id" :message="message" />

      <div v-if="chatStore.isSending" class="typing" role="status">
        <img :src="robotImage" alt="" class="chat-avatar" />
        <span class="typing__bubble">
          <span class="visually-hidden">Assistant is typing</span>
          <span class="typing__dot"></span>
          <span class="typing__dot"></span>
          <span class="typing__dot"></span>
        </span>
      </div>
    </div>

    <p v-if="chatStore.errorMessage" class="alert chat-dialog__alert" role="alert">
      {{ chatStore.errorMessage }}
    </p>

    <form class="chat-dialog__form" @submit.prevent="submit()">
      <label class="visually-hidden" for="ai-chat-input">Message to the assistant</label>
      <textarea
        id="ai-chat-input"
        ref="inputRef"
        v-model="draft"
        rows="2"
        :maxlength="maxLength"
        placeholder="Ask about orders, due dates, or status"
        @keydown="onInputKeydown"
      ></textarea>
      <button type="submit" :disabled="!canSend">Send</button>
    </form>
  </section>
</template>

<style scoped>
.ai-launcher {
  position: fixed;
  right: 1.5rem;
  bottom: 1.5rem;
  width: 72px;
  height: 72px;
  padding: 0;
  border: none;
  border-radius: 50%;
  background: #ffffff;
  box-shadow: 0 10px 24px rgb(15 23 42 / 0.18);
  cursor: pointer;
  display: grid;
  place-items: center;
  z-index: 1000;
  animation: launcher-bounce 2.4s ease-in-out infinite;
}

.ai-launcher:focus-visible {
  outline: 3px solid #0f766e;
  outline-offset: 3px;
}

.ai-launcher__image {
  width: 56px;
  height: 56px;
  object-fit: contain;
}

.chat-dialog {
  position: fixed;
  right: 1.5rem;
  bottom: 1.5rem;
  width: min(380px, calc(100vw - 2rem));
  height: min(560px, calc(100vh - 3rem));
  display: flex;
  flex-direction: column;
  background: #ffffff;
  border-radius: 16px;
  box-shadow: 0 20px 48px rgb(15 23 42 / 0.25);
  overflow: hidden;
  z-index: 1000;
}

.chat-dialog__header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem 1rem;
  border-bottom: 1px solid #e2e8f0;
}

.chat-dialog__identity {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.chat-dialog__identity h3 {
  margin: 0;
  font-size: 1rem;
}

.chat-dialog__messages {
  flex: 1;
  overflow-y: auto;
  padding: 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  background: #f8fafc;
}

.chat-dialog__alert {
  margin: 0;
  padding: 0.5rem 1rem;
}

.chat-dialog__form {
  display: flex;
  gap: 0.5rem;
  padding: 0.75rem;
  border-top: 1px solid #e2e8f0;
}

.chat-dialog__form textarea {
  flex: 1;
  resize: none;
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

.typing {
  display: flex;
  align-items: flex-end;
  gap: 0.5rem;
}

.typing__bubble {
  display: inline-flex;
  gap: 4px;
  padding: 0.6rem 0.9rem;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 14px 14px 14px 4px;
}

.typing__dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #64748b;
  animation: typing-dot 1.2s infinite ease-in-out;
}

.typing__dot:nth-child(3) {
  animation-delay: 0.15s;
}

.typing__dot:nth-child(4) {
  animation-delay: 0.3s;
}

@keyframes typing-dot {
  0%,
  60%,
  100% {
    opacity: 0.3;
    transform: translateY(0);
  }
  30% {
    opacity: 1;
    transform: translateY(-3px);
  }
}

@keyframes launcher-bounce {
  0%,
  100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-8px);
  }
}

@media (prefers-reduced-motion: reduce) {
  .ai-launcher,
  .typing__dot {
    animation: none;
  }
}
</style>
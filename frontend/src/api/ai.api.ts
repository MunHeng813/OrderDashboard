import type { ChatRequestMessage, ChatResponse } from '../types/ai';
import { http } from './http';

const AI_REQUEST_TIMEOUT_MS = 30_000;

export const sendChatRequest = async (messages: ChatRequestMessage[]): Promise<ChatResponse> =>
  (
    await http.post<ChatResponse>(
      '/ai/chat',
      { messages },
      { timeout: AI_REQUEST_TIMEOUT_MS },
    )
  ).data;
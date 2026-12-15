import { env } from '../../config/env.js';
import { AppError } from '../../utils/app-error.js';

export interface ToolCall {
  id: string;
  type: 'function';
  function: { name: string; arguments: string };
}

export type ChatMessage =
  | { role: 'system' | 'user'; content: string }
  | { role: 'assistant'; content: string | null; tool_calls?: ToolCall[] }
  | { role: 'tool'; tool_call_id: string; content: string };

export interface ToolDefinition {
  type: 'function';
  function: {
    name: string;
    description: string;
    parameters: Record<string, unknown>;
  };
}

export type AssistantReply = { content: string | null; tool_calls?: ToolCall[] };

interface ProviderResponse {
  choices: Array<{ message: AssistantReply }>;
}

const UNAVAILABLE_MESSAGE = 'The AI assistant is unavailable right now. Please try again later.';

export const aiClient = {
  complete: async (messages: ChatMessage[], tools: ToolDefinition[]): Promise<AssistantReply> => {
    if (!env.AI_API_KEY) {
      console.error('[ai] AI_API_KEY is not set in backend/.env.');
      throw new AppError(503, UNAVAILABLE_MESSAGE);
    }

    const body = {
      model: env.AI_MODEL,
      messages,
      temperature: 0.2,
      max_tokens: env.AI_MAX_TOKENS,
      ...(tools.length > 0 ? { tools, tool_choice: 'auto' } : {}),
    };

    let response: Response;
    try {
      response = await fetch(`${env.AI_BASE_URL}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${env.AI_API_KEY}`,
        },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(20_000),
      });
    } catch (error: unknown) {
      console.error('[ai] Provider request failed.', error);
      throw new AppError(502, UNAVAILABLE_MESSAGE);
    }

    if (!response.ok) {
      console.error('[ai] Provider returned an error.', response.status, await response.text());
      throw new AppError(502, UNAVAILABLE_MESSAGE);
    }

    const data = (await response.json()) as ProviderResponse;
    const reply = data.choices[0]?.message;
    if (!reply) {
      console.error('[ai] Provider returned no choices.');
      throw new AppError(502, UNAVAILABLE_MESSAGE);
    }
    return reply;
  },
};
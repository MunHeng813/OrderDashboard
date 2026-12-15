import { AppError } from '../../utils/app-error.js';
import { aiClient, type ChatMessage } from './ai.client.js';
import type { ChatRequestInput } from './ai.schema.js';
import { aiTools, executeTool, type ChatOrderCard } from './ai.tools.js';
import { formatLocalDate } from '../orders/orders.schema.js';

const MAX_MODEL_ROUNDS = 3;
const EMPTY_REPLY = 'I could not produce an answer for that request. Please rephrase your question.';

const buildSystemPrompt = (): string =>
  [
    'You are the production assistant for a manufacturing ERP dashboard.',
    `Today's date is ${formatLocalDate(new Date())}.`,
    'Answer only from data returned by the tools. Use search_orders to find orders and get_production_summary for totals and overdue counts.',
    'If the tools return no matching data, say so plainly. Never invent orders, quantities, or dates.',
    'Refer to orders by product name and reference code only. Keep answers short and business-focused.',
  ].join('\n');

export interface ChatResult {
  reply: string;
  orders: ChatOrderCard[];
}

export const aiService = {
  chat: async ({ messages }: ChatRequestInput): Promise<ChatResult> => {
    const conversation: ChatMessage[] = [{ role: 'system', content: buildSystemPrompt() }, ...messages];
    const cards = new Map<string, ChatOrderCard>();

    for (let round = 1; round <= MAX_MODEL_ROUNDS; round += 1) {
      // The final round withholds tools so the model must answer in plain text.
      const toolsAvailable = round < MAX_MODEL_ROUNDS;
      const reply = await aiClient.complete(conversation, toolsAvailable ? aiTools : []);
      const toolCalls = toolsAvailable ? (reply.tool_calls ?? []) : [];

      if (toolCalls.length === 0) {
        return {
          reply: reply.content?.trim() || EMPTY_REPLY,
          orders: [...cards.values()],
        };
      }

      conversation.push({ role: 'assistant', content: reply.content, tool_calls: toolCalls });

      for (const call of toolCalls) {
        const result = await executeTool(call.function.name, call.function.arguments);
        for (const card of result.cards) {
          cards.set(card.reference, card);
        }
        conversation.push({ role: 'tool', tool_call_id: call.id, content: result.content });
      }
    }

    throw new AppError(502, 'The assistant could not finish that request. Please try again.');
  },
};
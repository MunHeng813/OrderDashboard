import { z } from 'zod';

export const chatMessageSchema = z.object({
  role: z.enum(['user', 'assistant']),
  content: z
    .string()
    .trim()
    .min(1, 'Message cannot be empty.')
    .max(1000, 'Message must be 1,000 characters or fewer.'),
});

export const chatRequestSchema = z
  .object({
    messages: z
      .array(chatMessageSchema)
      .min(1, 'Send at least one message.')
      .max(20, 'Conversation history is too long.'),
  })
  .refine(
    (value) => value.messages[value.messages.length - 1]?.role === 'user',
    'The last message must come from the user.',
  );

export type ChatRequestInput = z.infer<typeof chatRequestSchema>;
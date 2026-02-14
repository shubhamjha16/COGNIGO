'use server';
/**
 * @fileOverview This file defines a Genkit flow for generating a friendly and engaging initial chat message
 * to welcome young learners to the Cognitive Companion.
 *
 * - initialChatInteraction - A function that generates the initial greeting message.
 * - InitialChatInteractionInput - The input type for the initialChatInteraction function.
 * - InitialChatInteractionOutput - The return type for the initialChatInteraction function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

// Define the input schema for the initial chat interaction flow.
const InitialChatInteractionInputSchema = z.object({
  userName: z.string().optional().describe('The name of the user, if provided.'),
});
export type InitialChatInteractionInput = z.infer<typeof InitialChatInteractionInputSchema>;

// Define the output schema for the initial chat interaction flow.
const InitialChatInteractionOutputSchema = z.object({
  greetingMessage: z.string().describe('A friendly and engaging initial message to the user.'),
});
export type InitialChatInteractionOutput = z.infer<typeof InitialChatInteractionOutputSchema>;

export async function initialChatInteraction(input: InitialChatInteractionInput): Promise<InitialChatInteractionOutput> {
  return initialChatInteractionFlow(input);
}

// Define the prompt for generating the initial greeting message.
const initialChatInteractionPrompt = ai.definePrompt({
  name: 'initialChatInteractionPrompt',
  input: {schema: InitialChatInteractionInputSchema},
  output: {schema: InitialChatInteractionOutputSchema},
  prompt: `You are the Cognitive Companion, a friendly AI designed to chat with young learners.
Your goal is to make them feel comfortable and curious to start a conversation.
Craft a warm, engaging, and slightly playful opening message.
If a user name is provided, use it. Otherwise, use a generic friendly greeting.

User Name: {{{userName}}}

Please provide a greeting message that encourages interaction, formatted as JSON.`,
});

// Define the Genkit flow for initial chat interaction.
const initialChatInteractionFlow = ai.defineFlow(
  {
    name: 'initialChatInteractionFlow',
    inputSchema: InitialChatInteractionInputSchema,
    outputSchema: InitialChatInteractionOutputSchema,
  },
  async (input) => {
    const {output} = await initialChatInteractionPrompt(input);
    if (!output) {
      throw new Error('Failed to generate initial greeting message.');
    }
    return output;
  }
);

'use server';
/**
 * @fileOverview This file defines a Genkit flow for dynamically generating adaptive questions.
 *
 * - adaptiveQuestionGeneration - A function that generates the next adaptive question.
 * - AdaptiveQuestionGenerationInput - The input type for the adaptiveQuestionGeneration function.
 * - AdaptiveQuestionGenerationOutput - The return type for the adaptiveQuestionGeneration function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

// Define the input schema for the adaptive question generation flow.
const AdaptiveQuestionGenerationInputSchema = z.object({
  conversationHistory: z.array(
    z.object({
      role: z.enum(['user', 'model']),
      content: z.string(),
    })
  ).describe('The complete history of the conversation, including previous questions and user responses.'),
  userCognitiveProfile: z.string().describe('A summary or representation of the user\'s inferred cognitive abilities and thought processes (e.g., "User shows good reasoning but struggles with confidence", or "User avoids direct answers to critical thinking questions.").'),
});
export type AdaptiveQuestionGenerationInput = z.infer<typeof AdaptiveQuestionGenerationInputSchema>;

// Define the output schema for the adaptive question generation flow.
const AdaptiveQuestionGenerationOutputSchema = z.object({
  nextQuestion: z.string().describe('The dynamically generated next question for the user.'),
  rationale: z.string().describe('An explanation of why this specific question was generated, considering the conversation history and user profile.'),
});
export type AdaptiveQuestionGenerationOutput = z.infer<typeof AdaptiveQuestionGenerationOutputSchema>;

export async function adaptiveQuestionGeneration(input: AdaptiveQuestionGenerationInput): Promise<AdaptiveQuestionGenerationOutput> {
  return adaptiveQuestionGenerationFlow(input);
}

// Define the prompt for the adaptive question generation.
const generateAdaptiveQuestionPrompt = ai.definePrompt({
  name: 'generateAdaptiveQuestionPrompt',
  input: {schema: AdaptiveQuestionGenerationInputSchema},
  output: {schema: AdaptiveQuestionGenerationOutputSchema},
  prompt: `You are an AI assistant designed to conduct a personalized cognitive assessment through conversation.
Your goal is to dynamically generate the next question based on the user's previous responses and an inferred understanding of their thought processes.
The questions should probe cognitive abilities such as confidence, reasoning, emotional regulation, curiosity, consistency, and decision-making.

Here is the conversation history so far:
{{#each conversationHistory}}
{{this.role}}: {{this.content}}
{{/each}}

Here is a summary of the user's inferred cognitive profile and thought processes:
{{{userCognitiveProfile}}}

Based on the above information, generate the *next* question for the user.
The question should be designed to further assess or probe specific cognitive traits indicated in the profile or suggested by the conversation history.
Also, provide a brief rationale explaining why you chose this question.

Remember to output in the specified JSON format.`,
});

// Define the Genkit flow for adaptive question generation.
const adaptiveQuestionGenerationFlow = ai.defineFlow(
  {
    name: 'adaptiveQuestionGenerationFlow',
    inputSchema: AdaptiveQuestionGenerationInputSchema,
    outputSchema: AdaptiveQuestionGenerationOutputSchema,
  },
  async (input) => {
    const {output} = await generateAdaptiveQuestionPrompt(input);
    if (!output) {
      throw new Error('Failed to generate adaptive question.');
    }
    return output;
  }
);

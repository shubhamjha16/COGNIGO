'use server';
/**
 * @fileOverview A Genkit flow for assessing cognitive and emotional traits from conversational responses.
 *
 * - cognitiveTraitAssessment - A function that assesses various cognitive and emotional traits.
 * - CognitiveTraitAssessmentInput - The input type for the cognitiveTraitAssessment function.
 * - CognitiveTraitAssessmentOutput - The return type for the cognitiveTraitAssessment function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const CognitiveTraitAssessmentInputSchema = z.object({
  conversationHistory: z
    .string()
    .describe("The complete history of the conversation with the user, or the latest user response."),
});
export type CognitiveTraitAssessmentInput = z.infer<typeof CognitiveTraitAssessmentInputSchema>;

const CognitiveTraitAssessmentOutputSchema = z.object({
  confidence: z.object({
    score: z
      .number()
      .min(0)
      .max(10)
      .describe('A score from 0 to 10 assessing the user\'s confidence, where 0 is very low and 10 is very high.'),
    description: z.string().describe('A brief descriptive analysis of the user\'s confidence based on the conversation.'),
  }),
  reasoning: z.object({
    score: z
      .number()
      .min(0)
      .max(10)
      .describe('A score from 0 to 10 assessing the user\'s reasoning ability, where 0 is very low and 10 is very high.'),
    description: z.string().describe('A brief descriptive analysis of the user\'s reasoning ability based on the conversation.'),
  }),
  emotionalRegulation: z.object({
    score: z
      .number()
      .min(0)
      .max(10)
      .describe('A score from 0 to 10 assessing the user\'s emotional regulation, where 0 is very low and 10 is very high.'),
    description: z.string().describe('A brief descriptive analysis of the user\'s emotional regulation based on the conversation.'),
  }),
  curiosity: z.object({
    score: z
      .number()
      .min(0)
      .max(10)
      .describe('A score from 0 to 10 assessing the user\'s curiosity, where 0 is very low and 10 is very high.'),
    description: z.string().describe('A brief descriptive analysis of the user\'s curiosity based on the conversation.'),
  }),
  consistency: z.object({
    score: z
      .number()
      .min(0)
      .max(10)
      .describe('A score from 0 to 10 assessing the user\'s consistency in thoughts and statements, where 0 is very low and 10 is very high.'),
    description: z.string().describe('A brief descriptive analysis of the user\'s consistency based on the conversation.'),
  }),
  decisionMaking: z.object({
    score: z
      .number()
      .min(0)
      .max(10)
      .describe('A score from 0 to 10 assessing the user\'s decision-making skills, where 0 is very low and 10 is very high.'),
    description: z.string().describe('A brief descriptive analysis of the user\'s decision-making skills based on the conversation.'),
  }),
  overallAssessment: z.string().describe('An overall summary of the user\'s psychological profile based on the assessed traits.'),
});
export type CognitiveTraitAssessmentOutput = z.infer<typeof CognitiveTraitAssessmentOutputSchema>;

export async function cognitiveTraitAssessment(
  input: CognitiveTraitAssessmentInput
): Promise<CognitiveTraitAssessmentOutput> {
  return cognitiveTraitAssessmentFlow(input);
}

const cognitiveTraitAssessmentPrompt = ai.definePrompt({
  name: 'cognitiveTraitAssessmentPrompt',
  input: { schema: CognitiveTraitAssessmentInputSchema },
  output: { schema: CognitiveTraitAssessmentOutputSchema },
  prompt: `You are an expert psychological assessor specialized in analyzing conversational responses to determine cognitive and emotional traits.
Based on the following conversation history, assess the user's traits: confidence, reasoning, emotional regulation, curiosity, consistency, and decision-making.

For each trait, provide a numerical score from 0 (very low) to 10 (very high) and a brief descriptive analysis. Also, provide an overall summary of the user's psychological profile.

Conversation History:
{{{conversationHistory}}}

Please provide your assessment in JSON format, strictly adhering to the following structure:
{{json-schema CognitiveTraitAssessmentOutputSchema}}`,
});

const cognitiveTraitAssessmentFlow = ai.defineFlow(
  {
    name: 'cognitiveTraitAssessmentFlow',
    inputSchema: CognitiveTraitAssessmentInputSchema,
    outputSchema: CognitiveTraitAssessmentOutputSchema,
  },
  async (input) => {
    const { output } = await cognitiveTraitAssessmentPrompt(input);
    return output!;
  }
);

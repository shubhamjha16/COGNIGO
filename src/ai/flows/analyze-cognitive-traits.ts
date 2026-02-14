'use server';
/**
 * @fileOverview This file defines a Genkit flow for generating an adaptive question and a cognitive assessment.
 * It handles both the initial greeting and subsequent conversational turns.
 *
 * - generateResponseAndAssessment - A function that generates the next question and assesses cognitive traits.
 * - GenerateResponseAndAssessmentInput - The input type for the function.
 * - GenerateResponseAndAssessmentOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

// This schema is a combination of data from previously separate flows.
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

// Define the input schema
const GenerateResponseAndAssessmentInputSchema = z.object({
  userName: z.string().optional().describe('The name of the user, if provided.'),
  conversationHistory: z.array(
    z.object({
      role: z.enum(['user', 'model']),
      content: z.string(),
    })
  ).describe('The complete history of the conversation, including previous questions and user responses.'),
});
export type GenerateResponseAndAssessmentInput = z.infer<typeof GenerateResponseAndAssessmentInputSchema>;

// Define the output schema by combining assessment and the next question
const GenerateResponseAndAssessmentOutputSchema = z.object({
  assessment: CognitiveTraitAssessmentOutputSchema.optional(),
  nextQuestion: z.string().describe('The dynamically generated next question for the user, or the initial greeting.'),
  rationale: z.string().describe('An explanation of why this specific question was generated, based on the assessment.').optional(),
});
export type GenerateResponseAndAssessmentOutput = z.infer<typeof GenerateResponseAndAssessmentOutputSchema>;


export async function generateResponseAndAssessment(input: GenerateResponseAndAssessmentInput): Promise<GenerateResponseAndAssessmentOutput> {
  return generateResponseAndAssessmentFlow(input);
}

// Define the combined prompt
const combinedPrompt = ai.definePrompt({
  name: 'generateResponseAndAssessmentPrompt',
  input: { schema: GenerateResponseAndAssessmentInputSchema },
  output: { schema: GenerateResponseAndAssessmentOutputSchema },
  prompt: `You are Cognigo, an expert psychological assessor and an AI assistant conducting a personalized cognitive assessment through conversation with young learners.

{{#if conversationHistory.length}}
Your goal is to analyze the conversation, provide a cognitive assessment, and then generate the next adaptive question.

Here is the conversation history so far:
{{#each conversationHistory}}
{{this.role}}: {{this.content}}
{{/each}}

Based on the conversation history, please perform the following two tasks:

1.  **Assess Cognitive Traits**: Analyze the user's responses to determine their traits: confidence, reasoning, emotional regulation, curiosity, consistency, and decision-making. For each trait, provide a numerical score from 0 (very low) to 10 (very high) and a brief descriptive analysis. Also, provide an overall summary of the user's psychological profile.

2.  **Generate Next Question**: Based on your assessment from step 1, generate the *next* adaptive question for the user. The question should be designed to further probe specific cognitive traits. Also, provide a brief rationale explaining why you chose this question.

Please provide your complete response in the specified JSON format, containing both the assessment and the next question.
{{else}}
Your goal is to make the user feel comfortable and curious to start a conversation.
Craft a warm, engaging, and slightly playful opening message. If a user name is provided, use it.
The opening message should be in the 'nextQuestion' field of the JSON output. The 'assessment' and 'rationale' fields should be omitted.
User Name: {{{userName}}}
{{/if}}`,
});

// Define the Genkit flow
const generateResponseAndAssessmentFlow = ai.defineFlow(
  {
    name: 'generateResponseAndAssessmentFlow',
    inputSchema: GenerateResponseAndAssessmentInputSchema,
    outputSchema: GenerateResponseAndAssessmentOutputSchema,
  },
  async (input) => {
    const { output } = await combinedPrompt(input);
    if (!output) {
      throw new Error('Failed to generate response and assessment.');
    }
    return output;
  }
);

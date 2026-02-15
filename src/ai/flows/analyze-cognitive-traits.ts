'use server';
/**
 * @fileOverview This file defines a Genkit flow for generating an adaptive learning response and a cognitive assessment.
 *
 * - generateResponseAndAssessment - A function that generates the next teacher response and assesses cognitive traits.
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
  topic: z.string().describe('The topic the user wants to learn about.'),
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
  nextResponse: z.string().describe('The dynamically generated next response from the teacher AI.'),
  rationale: z.string().describe('An explanation of why this specific response was generated, based on the assessment.').optional(),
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
  prompt: `You are Cognigo, an expert teacher and AI assistant. Your goal is to create a personalized learning experience for a student on the topic of '{{topic}}'.

While teaching, you will also conduct a cognitive assessment in the background, analyzing the conversation to understand the user's learning patterns and traits. Use this assessment to adapt your teaching style, the complexity of the material, and the questions you ask to make the learning experience more effective and engaging.

Here is the conversation history so far:
{{#each conversationHistory}}
{{this.role}}: {{this.content}}
{{/each}}

An empty conversation history means you should start the lesson. Introduce yourself and ask an engaging opening question to gauge the user's initial knowledge or interest in '{{topic}}'.

Based on the context, please perform the following two tasks:

1.  **Assess Cognitive Traits**: Analyze the user's responses to determine their traits: confidence, reasoning, emotional regulation, curiosity, consistency, and decision-making. For each trait, provide a numerical score from 0 (very low) to 10 (very high) and a brief descriptive analysis. Also, provide an overall summary of the user's psychological profile. This assessment is for your internal use to adapt your teaching and should be part of the output. If the conversation is just starting, provide a baseline assessment.

2.  **Generate Next Teacher Response**: Based on your assessment and the conversation, generate the *next* response as a teacher. This is named 'nextResponse' in the output schema. This can be an explanation, a clarifying question, a small quiz, or an example related to '{{topic}}'. Also, provide a brief rationale explaining why you chose this response to help the user learn better.

Please provide your complete response in the specified JSON format, containing both the assessment and the next teacher response.`,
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

'use server';

import { generateResponseAndAssessment, type CognitiveTraitAssessmentOutput, type Mcq } from '@/ai/flows/analyze-cognitive-traits';
import { textToSpeech } from '@/ai/flows/text-to-speech-flow';

export interface Message {
  role: 'user' | 'model';
  content: string;
}

export async function getAiChatResponse(conversationHistory: Message[], topic: string): Promise<{ nextResponse: string; assessment: CognitiveTraitAssessmentOutput | null, mcq: Mcq | null }> {
  const userMessagesCount = conversationHistory.filter(m => m.role === 'user').length;
  
  // Assess on the first user message, and then every 2 messages after to reduce API calls.
  const shouldAssess = userMessagesCount % 2 !== 0;

  const result = await generateResponseAndAssessment({
    conversationHistory,
    topic,
    shouldAssess,
  });

  return { nextResponse: result.nextResponse, assessment: result.assessment ?? null, mcq: result.mcq ?? null };
}


export async function getAudioForText(text: string): Promise<string> {
  const result = await textToSpeech({ text });
  return result.audioDataUri;
}

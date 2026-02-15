'use server';

import { generateResponseAndAssessment, type CognitiveTraitAssessmentOutput } from '@/ai/flows/analyze-cognitive-traits';
import { textToSpeech } from '@/ai/flows/text-to-speech-flow';

export interface Message {
  role: 'user' | 'model';
  content: string;
}

export async function getAiChatResponse(conversationHistory: Message[], topic: string): Promise<{ nextResponse: string; assessment: CognitiveTraitAssessmentOutput | null }> {
  const result = await generateResponseAndAssessment({
    conversationHistory,
    topic,
  });

  return { nextResponse: result.nextResponse, assessment: result.assessment ?? null };
}


export async function getAudioForText(text: string): Promise<string> {
  const result = await textToSpeech({ text });
  return result.audioDataUri;
}

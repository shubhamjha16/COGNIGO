'use server';

import { adaptiveQuestionGeneration, type AdaptiveQuestionGenerationInput } from '@/ai/flows/adaptive-question-generation';
import { cognitiveTraitAssessment, type CognitiveTraitAssessmentOutput } from '@/ai/flows/cognitive-trait-assessment-flow';
import { textToSpeech } from '@/ai/flows/text-to-speech-flow';

export interface Message {
  role: 'user' | 'model';
  content: string;
}

export async function getAiChatResponse(conversationHistory: Message[]): Promise<{ nextQuestion: string; assessment: CognitiveTraitAssessmentOutput | null }> {
  // Use the full history for a more contextual assessment
  const conversationText = conversationHistory.map(m => `${m.role}: ${m.content}`).join('\n');
  
  if (!conversationText) {
    // Should only happen on an empty history, which is handled on the client's initial load.
    // However, if called, generate a fresh question.
    const initialResponse = await adaptiveQuestionGeneration({
      conversationHistory: [],
      userCognitiveProfile: 'The user has just started the assessment. Begin with a welcoming and engaging opening question.',
    });
    return {
      nextQuestion: initialResponse.nextQuestion,
      assessment: null,
    };
  }

  // 1. Generate cognitive assessment based on the conversation so far
  const assessment = await cognitiveTraitAssessment({
    conversationHistory: conversationText,
  });

  // 2. Generate the next question based on the conversation and the new assessment
  const adaptiveInput: AdaptiveQuestionGenerationInput = {
    conversationHistory,
    userCognitiveProfile: assessment.overallAssessment,
  };
  const { nextQuestion } = await adaptiveQuestionGeneration(adaptiveInput);

  return { nextQuestion, assessment };
}


export async function getAudioForText(text: string): Promise<string> {
  const result = await textToSpeech({ text });
  return result.audioDataUri;
}

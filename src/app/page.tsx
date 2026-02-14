import { initialChatInteraction } from '@/ai/flows/initial-chat-interaction';
import CognitiveCompanionClient from './cognitive-companion-client';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Cognitive Companion | AI-Powered Cognitive Assessment',
  description: 'Engage in a conversation with Cognitive Companion to get real-time insights into your cognitive and emotional traits.',
};

export default async function Home() {
  const initialResponse = await initialChatInteraction({});

  return <CognitiveCompanionClient initialQuestion={initialResponse.greetingMessage} />;
}

import CognitiveCompanionClient from './cognitive-companion-client';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Cognigo | AI-Powered Cognitive Assessment',
  description: 'Engage in a conversation with Cognigo to get real-time insights into your cognitive and emotional traits.',
};

export default function Home() {
  const initialQuestion = "Hello! I'm Cognigo. To start our conversation, tell me about something you're curious about right now.";

  return <CognitiveCompanionClient initialQuestion={initialQuestion} />;
}

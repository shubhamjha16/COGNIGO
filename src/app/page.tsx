import CognitiveCompanionClient from './cognitive-companion-client';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Cognigo | Your Personal AI Tutor',
  description: 'Start a conversation with Cognigo to learn about any topic, with an AI that adapts to your learning style.',
};

export default function Home() {
  return <CognitiveCompanionClient />;
}

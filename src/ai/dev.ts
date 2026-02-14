'use server';
import { config } from 'dotenv';
config();

import '@/ai/flows/analyze-cognitive-traits.ts'; // Repurposed for combined flow
import '@/ai/flows/text-to-speech-flow.ts';

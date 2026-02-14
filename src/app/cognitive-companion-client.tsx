"use client";

import { useState, useEffect, useRef } from 'react';
import type { Message } from '@/app/actions';
import { getAiChatResponse, getAudioForText } from '@/app/actions';
import type { CognitiveTraitAssessmentOutput } from '@/ai/flows/cognitive-trait-assessment-flow';
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarFooter,
  SidebarInset,
  SidebarTrigger,
} from '@/components/ui/sidebar';
import { Logo } from '@/components/cognitive-companion/logo';
import { TraitVisualization } from '@/components/cognitive-companion/trait-visualization';
import { ChatInterface } from '@/components/cognitive-companion/chat-interface';
import { Button } from '@/components/ui/button';
import { useToast } from "@/hooks/use-toast";
import { Volume2, VolumeX } from 'lucide-react';

// SpeechRecognition interface for TypeScript
interface SpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start(): void;
  stop(): void;
  onresult: (event: any) => void;
  onend: () => void;
  onerror: (event: any) => void;
}
declare global {
    interface Window {
      SpeechRecognition: { new(): SpeechRecognition };
      webkitSpeechRecognition: { new(): SpeechRecognition };
    }
}
const SpeechRecognitionAPI = (typeof window !== 'undefined') && (window.SpeechRecognition || window.webkitSpeechRecognition);


const initialAssessment: CognitiveTraitAssessmentOutput = {
  confidence: { score: 0, description: "Assessment has not started yet." },
  reasoning: { score: 0, description: "Assessment has not started yet." },
  emotionalRegulation: { score: 0, description: "Assessment has not started yet." },
  curiosity: { score: 0, description: "Assessment has not started yet." },
  consistency: { score: 0, description: "Assessment has not started yet." },
  decisionMaking: { score: 0, description: "Assessment has not started yet." },
  overallAssessment: "Assessment has not started yet.",
};


export default function CognitiveCompanionClient({ initialQuestion }: { initialQuestion: string }) {
  const [messages, setMessages] = useState<Message[]>([{ role: 'model', content: initialQuestion }]);
  const [assessment, setAssessment] = useState<CognitiveTraitAssessmentOutput>(initialAssessment);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isSpeakerOn, setIsSpeakerOn] = useState(false);
  const { toast } = useToast();
  const audioPlayerRef = useRef<HTMLAudioElement>(null);
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  useEffect(() => {
    if (SpeechRecognitionAPI) {
      const recognition = new SpeechRecognitionAPI();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onresult = (event) => {
        let interimTranscript = '';
        let finalTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          } else {
            interimTranscript += event.results[i][0].transcript;
          }
        }
        setInput(finalTranscript + interimTranscript);
      };

      recognition.onend = () => {
        setIsRecording(false);
      };

      recognition.onerror = (event) => {
        console.error('Speech recognition error', event.error);
        toast({
          variant: "destructive",
          title: "Speech Recognition Error",
          description: event.error === 'not-allowed' ? "Microphone access was denied. Please enable it in your browser settings." : "An error occurred during speech recognition.",
        });
        setIsRecording(false);
      };
      recognitionRef.current = recognition;
    }
  }, [toast]);

  const handleRestart = () => {
    setMessages([{ role: 'model', content: initialQuestion }]);
    setAssessment(initialAssessment);
    setInput('');
    setIsLoading(false);
    if (audioPlayerRef.current) {
        audioPlayerRef.current.pause();
        audioPlayerRef.current.currentTime = 0;
    }
  }
  
  const playAudio = async (text: string) => {
    if (!audioPlayerRef.current) return;
    try {
      audioPlayerRef.current.pause();
      audioPlayerRef.current.currentTime = 0;
      const audioDataUri = await getAudioForText(text);
      if (audioPlayerRef.current) {
        audioPlayerRef.current.src = audioDataUri;
        audioPlayerRef.current.play();
      }
    } catch (error) {
      console.error("Error generating audio:", error);
      toast({
        variant: "destructive",
        title: "Audio Error",
        description: "Failed to generate audio for the response.",
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    if (isRecording) {
      recognitionRef.current?.stop();
    }
    
    const newUserMessage: Message = { role: 'user', content: input };
    const newConversationHistory = [...messages, newUserMessage];
    setMessages(newConversationHistory);
    setInput('');
    setIsLoading(true);

    try {
      const result = await getAiChatResponse(newConversationHistory);
      
      if (result.assessment) {
        setAssessment(result.assessment);
      }
      
      const newModelMessage: Message = { role: 'model', content: result.nextQuestion };
      setMessages(prev => [...prev, newModelMessage]);

      if (isSpeakerOn) {
        await playAudio(result.nextQuestion);
      }

    } catch (error) {
      console.error("Error getting AI response:", error);
      toast({
        variant: "destructive",
        title: "An error occurred",
        description: "Failed to get a response from the AI. Please try again.",
      });
      // remove the user message that failed
      setMessages(prev => prev.slice(0, prev.length -1));
    } finally {
      setIsLoading(false);
    }
  };

  const handleMicrophoneClick = () => {
    if (!recognitionRef.current) {
        toast({
            variant: "destructive",
            title: "Browser Not Supported",
            description: "Speech recognition is not supported in your browser.",
        });
        return;
    }
    if (isRecording) {
      recognitionRef.current.stop();
    } else {
      setInput('');
      recognitionRef.current.start();
    }
    setIsRecording(prev => !prev);
  };
  
  const handleSpeakerClick = () => {
    const wasOn = isSpeakerOn;
    setIsSpeakerOn(prev => !prev);
    if(wasOn && audioPlayerRef.current) {
        audioPlayerRef.current.pause();
        audioPlayerRef.current.currentTime = 0;
    } else if (!wasOn && messages.length > 0 && messages[messages.length - 1].role === 'model') {
        playAudio(messages[messages.length - 1].content);
    }
  }

  return (
    <SidebarProvider>
      <Sidebar collapsible="offcanvas" variant="sidebar">
        <SidebarHeader>
          <Logo />
        </SidebarHeader>
        <SidebarContent>
          <TraitVisualization assessment={assessment} />
        </SidebarContent>
        <SidebarFooter>
          <Button variant="ghost" onClick={handleRestart}>Restart Assessment</Button>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset className="flex flex-col h-full">
        <header className="p-4 border-b flex items-center gap-4">
            <SidebarTrigger />
            <Logo />
            <div className="flex-1" />
            <Button variant="ghost" size="icon" onClick={handleSpeakerClick}>
              {isSpeakerOn ? <Volume2 /> : <VolumeX />}
              <span className="sr-only">Toggle Speaker</span>
            </Button>
        </header>
        <ChatInterface
          messages={messages}
          input={input}
          handleInputChange={(e) => setInput(e.target.value)}
          handleSubmit={handleSubmit}
          isLoading={isLoading}
          isRecording={isRecording}
          onMicrophoneClick={handleMicrophoneClick}
        />
        <audio ref={audioPlayerRef} className="hidden" />
      </SidebarInset>
    </SidebarProvider>
  );
}

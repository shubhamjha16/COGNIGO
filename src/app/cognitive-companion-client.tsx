"use client";

import { useState, useEffect, useRef } from 'react';
import type { Message } from '@/app/actions';
import { getAiChatResponse, getAudioForText } from '@/app/actions';
import type { CognitiveTraitAssessmentOutput, Mcq } from '@/ai/flows/analyze-cognitive-traits';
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
import { Input } from '@/components/ui/input';
import { useToast } from "@/hooks/use-toast";
import { Download, Volume2, VolumeX } from 'lucide-react';
import { EddyAnimation } from '@/components/cognitive-companion/eddy-animation';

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


export default function CognitiveCompanionClient() {
  const [topic, setTopic] = useState('');
  const [isStarted, setIsStarted] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [assessment, setAssessment] = useState<CognitiveTraitAssessmentOutput>(initialAssessment);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isSpeakerOn, setIsSpeakerOn] = useState(false);
  const { toast } = useToast();
  const audioPlayerRef = useRef<HTMLAudioElement>(null);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const [currentMcq, setCurrentMcq] = useState<Mcq | null>(null);

  // Eddy's state
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [eddyStatus, setEddyStatus] = useState<'idle' | 'listening' | 'speaking' | 'thinking'>('idle');
  const [eddyEmotion, setEddyEmotion] = useState<'neutral' | 'happy' | 'curious' | 'encouraging' | 'thinking'>('neutral');

   // Determine Eddy's action status based on app state
   useEffect(() => {
    if (isAudioPlaying) {
      setEddyStatus('speaking');
    } else if (isLoading) {
      setEddyStatus('thinking');
    } else if (isRecording) {
      setEddyStatus('listening');
    } else {
      setEddyStatus('idle');
    }
  }, [isAudioPlaying, isLoading, isRecording]);

  // Determine Eddy's emotion based on cognitive assessment
  useEffect(() => {
    // When Eddy is busy, he has a neutral or thinking expression
    if (eddyStatus !== 'idle') {
      if (eddyStatus === 'thinking') {
        setEddyEmotion('thinking');
      } else {
        setEddyEmotion('neutral');
      }
      return;
    }

    // When idle, Eddy's expression is based on the assessment
    if (!assessment || assessment.overallAssessment === "Assessment has not started yet.") {
      setEddyEmotion('neutral');
      return;
    }

    const { confidence, curiosity } = assessment;
    if (confidence.score < 4) {
      setEddyEmotion('encouraging');
    } else if (curiosity.score > 7) {
      setEddyEmotion('curious');
    } else if (confidence.score > 7) {
      setEddyEmotion('happy');
    } else {
      setEddyEmotion('neutral');
    }
  }, [assessment, eddyStatus]);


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
    setMessages([]);
    setAssessment(initialAssessment);
    setInput('');
    setIsLoading(false);
    setCurrentMcq(null);
    if (audioPlayerRef.current) {
        audioPlayerRef.current.pause();
        audioPlayerRef.current.currentTime = 0;
    }
    setTopic('');
    setIsStarted(false);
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

  const handleStart = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const currentTopic = (e.currentTarget.elements.namedItem('topic') as HTMLInputElement).value;
    if (!currentTopic.trim() || isLoading) return;

    setTopic(currentTopic);
    setIsStarted(true);
    setIsLoading(true);

    const initialMessage = `Hello! I'm Cognigo, your personal AI tutor. I'm ready to help you learn about "${currentTopic}". What would you like to know first?`;
    const newModelMessage: Message = { role: 'model', content: initialMessage };
    setMessages([newModelMessage]);
    
    setAssessment(initialAssessment);
    setCurrentMcq(null);

    try {
      if (isSpeakerOn) {
        await playAudio(initialMessage);
      }
    } catch (error) {
      console.error("Error generating initial audio:", error);
      toast({
        variant: "destructive",
        title: "Audio Error",
        description: "Failed to generate audio for the welcome message.",
      });
    } finally {
      setIsLoading(false);
    }
  }

  const handleSendMessage = async (messageContent: string) => {
    if (!messageContent.trim() || isLoading) return;

    if (isRecording) {
      recognitionRef.current?.stop();
    }
    
    if (currentMcq) {
        setCurrentMcq(null);
    }
    
    const newUserMessage: Message = { role: 'user', content: messageContent };
    const newConversationHistory = [...messages, newUserMessage];
    
    setMessages(newConversationHistory);
    setInput('');
    setIsLoading(true);

    try {
      const result = await getAiChatResponse(newConversationHistory, topic);
      
      if (result.assessment) {
        setAssessment(result.assessment);
      }
      
      const newModelMessage: Message = { role: 'model', content: result.nextResponse };
      setMessages(prev => [...prev, newModelMessage]);

      if (result.mcq) {
          setCurrentMcq(result.mcq);
      } else {
          setCurrentMcq(null);
      }

      if (isSpeakerOn) {
        await playAudio(result.nextResponse);
      }

    } catch (error) {
      console.error("Error getting AI response:", error);
      toast({
        variant: "destructive",
        title: "An error occurred",
        description: "Failed to get a response from the AI. Please try again.",
      });
      setMessages(prev => prev.slice(0, prev.length -1));
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    handleSendMessage(input);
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

  const handleDownloadReport = () => {
    if (!assessment || assessment.overallAssessment === "Assessment has not started yet.") {
      toast({
        title: "No report available",
        description: "Please interact with the tutor first to generate an assessment.",
      });
      return;
    }
    const data = JSON.stringify(assessment, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Cognigo-Report-${topic.replace(/\s+/g, '_')}-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (!isStarted) {
    return (
      <div className="flex flex-col items-center justify-center h-full bg-background">
        <div className="w-full max-w-md p-8 space-y-8">
            <div className="text-center space-y-2">
                <Logo className="justify-center" />
                <h2 className="text-2xl font-bold tracking-tight">Your Personal AI Tutor</h2>
                <p className="text-muted-foreground">What would you like to learn about today?</p>
            </div>
            <form onSubmit={handleStart} className="space-y-4">
                <Input
                    name="topic"
                    placeholder="e.g., 'Quantum Physics' or 'The French Revolution'"
                    required
                    disabled={isLoading}
                    className="text-base text-center h-12"
                    autoFocus
                />
                <Button type="submit" className="w-full h-12 text-base" disabled={isLoading}>
                    {isLoading ? 'Preparing your lesson...' : 'Start Learning'}
                </Button>
            </form>
        </div>
    </div>
    )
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
        <SidebarFooter className="flex-row items-center">
            <Button variant="ghost" onClick={handleDownloadReport} size="icon">
                <Download />
                <span className="sr-only">Download Report</span>
            </Button>
          <div className="flex-1" />
          <Button variant="ghost" onClick={handleRestart}>End Lesson</Button>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset className="flex flex-col h-full">
        <header className="p-4 border-b flex items-center gap-4">
            <SidebarTrigger />
            <div className="flex flex-col">
              <span className="text-sm text-muted-foreground">TOPIC</span>
              <h2 className="font-semibold text-lg -mt-1">{topic}</h2>
            </div>
            <div className="flex-1" />
            <Button variant="ghost" size="icon" onClick={handleSpeakerClick}>
              {isSpeakerOn ? <Volume2 /> : <VolumeX />}
              <span className="sr-only">Toggle Speaker</span>
            </Button>
        </header>

        <div className="bg-card p-4 flex justify-center items-center border-b shadow-inner">
          <EddyAnimation status={eddyStatus} emotion={eddyEmotion} />
        </div>

        <ChatInterface
          messages={messages}
          input={input}
          handleInputChange={(e) => setInput(e.target.value)}
          handleSubmit={handleSubmit}
          isLoading={isLoading}
          isRecording={isRecording}
          onMicrophoneClick={handleMicrophoneClick}
          mcq={currentMcq}
          onMcqAnswer={handleSendMessage}
        />
        <audio
          ref={audioPlayerRef}
          className="hidden"
          onPlay={() => setIsAudioPlaying(true)}
          onPlaying={() => setIsAudioPlaying(true)}
          onPause={() => setIsAudioPlaying(false)}
          onEnded={() => setIsAudioPlaying(false)}
        />
      </SidebarInset>
    </SidebarProvider>
  );
}

"use client";

import { useState } from 'react';
import type { Message } from '@/app/actions';
import { getAiChatResponse } from '@/app/actions';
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
  const { toast } = useToast();

  const handleRestart = () => {
    setMessages([{ role: 'model', content: initialQuestion }]);
    setAssessment(initialAssessment);
    setInput('');
    setIsLoading(false);
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const newUserMessage: Message = { role: 'user', content: input };
    setMessages(prev => [...prev, newUserMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const newConversationHistory = [...messages, newUserMessage];
      const result = await getAiChatResponse(newConversationHistory);
      
      if (result.assessment) {
        setAssessment(result.assessment);
      }
      
      const newModelMessage: Message = { role: 'model', content: result.nextQuestion };
      setMessages(prev => [...prev, newModelMessage]);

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

  return (
    <SidebarProvider>
      <Sidebar collapsible="icon" variant="sidebar">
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
        <header className="p-4 border-b flex items-center gap-4 md:hidden">
            <SidebarTrigger />
            <Logo />
        </header>
        <ChatInterface
          messages={messages}
          input={input}
          handleInputChange={(e) => setInput(e.target.value)}
          handleSubmit={handleSubmit}
          isLoading={isLoading}
        />
      </SidebarInset>
    </SidebarProvider>
  );
}

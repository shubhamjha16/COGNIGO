"use client";

import * as React from 'react';
import { Mic, SendHorizontal } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ChatMessage } from './chat-message';
import { Skeleton } from '@/components/ui/skeleton';
import type { Message } from '@/app/actions';
import type { Mcq } from '@/ai/flows/analyze-cognitive-traits';
import { cn } from '@/lib/utils';

interface ChatInterfaceProps {
  messages: Message[];
  input: string;
  handleInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
  isLoading: boolean;
  isRecording: boolean;
  onMicrophoneClick: () => void;
  mcq: Mcq | null;
  onMcqAnswer: (answer: string) => void;
}

const optionColors = [
    'bg-chart-1 text-primary-foreground hover:bg-chart-1/90',
    'bg-chart-2 text-accent-foreground hover:bg-chart-2/90',
    'bg-chart-3 text-primary-foreground hover:bg-chart-3/90', // Assuming dark text is ok
    'bg-chart-4 text-primary-foreground hover:bg-chart-4/90'
];

export function ChatInterface({
  messages,
  input,
  handleInputChange,
  handleSubmit,
  isLoading,
  isRecording,
  onMicrophoneClick,
  mcq,
  onMcqAnswer,
}: ChatInterfaceProps) {
  const scrollAreaRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (scrollAreaRef.current) {
      const viewport = scrollAreaRef.current.querySelector('div[data-radix-scroll-area-viewport]');
      if (viewport) {
        viewport.scrollTop = viewport.scrollHeight;
      }
    }
  }, [messages]);

  return (
    <div className="flex flex-col h-full bg-card">
      <ScrollArea className="flex-1 p-4" ref={scrollAreaRef}>
        <div className="space-y-6 max-w-4xl mx-auto w-full">
          {messages.map((m, i) => (
            <ChatMessage key={i} role={m.role} content={m.content} />
          ))}
          {isLoading && !mcq && ( // Only show skeleton if not showing an MCQ
             <div className="flex items-start gap-4">
                <Skeleton className="h-10 w-10 rounded-full" />
                <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-1/4" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-3/4" />
                </div>
            </div>
          )}
        </div>
      </ScrollArea>
      <div className="p-4 border-t bg-background">
        {mcq && !isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-w-4xl mx-auto">
                {mcq.options.map((option, index) => (
                    <Button 
                        key={index}
                        onClick={() => onMcqAnswer(option)}
                        className={cn("h-full py-4 text-base justify-center text-left break-words whitespace-normal", optionColors[index % 4])}
                        disabled={isLoading}
                    >
                        {option}
                    </Button>
                ))}
            </div>
        ) : (
            <form onSubmit={handleSubmit} className="flex gap-2 max-w-4xl mx-auto">
            <Input
                value={input}
                onChange={handleInputChange}
                placeholder={isLoading ? "Thinking..." : "Type your response or use the microphone..."}
                disabled={isLoading}
                className="flex-1 text-base"
                autoFocus
            />
            <Button
                type="button"
                variant={isRecording ? "destructive" : "ghost"}
                size="icon"
                onClick={onMicrophoneClick}
                disabled={isLoading}
            >
                <Mic />
                <span className="sr-only">{isRecording ? "Stop recording" : "Start recording"}</span>
            </Button>
            <Button type="submit" disabled={isLoading || !input.trim()} size="icon">
                <SendHorizontal />
                <span className="sr-only">Send</span>
            </Button>
            </form>
        )}
      </div>
    </div>
  );
}

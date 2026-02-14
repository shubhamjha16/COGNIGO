"use client";

import * as React from 'react';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip as RechartsTooltip, CartesianGrid } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { BrainCircuit, ShieldCheck, HeartHandshake, Lightbulb, Repeat, GitFork } from 'lucide-react';
import type { CognitiveTraitAssessmentOutput } from '@/ai/flows/analyze-cognitive-traits';
import { Skeleton } from '@/components/ui/skeleton';

const traitDetails = {
  confidence: {
    label: 'Confidence',
    icon: ShieldCheck,
  },
  reasoning: {
    label: 'Reasoning',
    icon: BrainCircuit,
  },
  emotionalRegulation: {
    label: 'Emotional Regulation',
    icon: HeartHandshake,
  },
  curiosity: {
    label: 'Curiosity',
    icon: Lightbulb,
  },
  consistency: {
    label: 'Consistency',
    icon: Repeat,
  },
  decisionMaking: {
    label: 'Decision Making',
    icon: GitFork,
  },
};

type TraitKey = keyof typeof traitDetails;

export function TraitVisualization({ assessment }: { assessment: CognitiveTraitAssessmentOutput | null }) {
  const [isMounted, setIsMounted] = React.useState(false);

  React.useEffect(() => {
    setIsMounted(true);
  }, []);

  const chartData = React.useMemo(() => {
    if (!assessment) return [];
    return Object.keys(traitDetails).map((key) => {
      const traitKey = key as TraitKey;
      return {
        name: traitDetails[traitKey].label,
        score: assessment[traitKey]?.score ?? 0,
      };
    });
  }, [assessment]);

  return (
    <div className="p-2 space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Cognitive Traits</CardTitle>
          <CardDescription>Updated in real-time.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-64 w-full">
            {isMounted ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} tickLine={false} axisLine={false} />
                  <YAxis domain={[0, 10]} tickCount={6} tick={{ fontSize: 12 }} tickLine={false} axisLine={false} />
                  <RechartsTooltip
                      contentStyle={{
                          background: 'hsl(var(--background))',
                          borderColor: 'hsl(var(--border))',
                          borderRadius: 'var(--radius)',
                      }}
                      cursor={{ fill: 'hsl(var(--secondary))' }}
                  />
                  <Bar dataKey="score" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <Skeleton className="h-full w-full" />
            )}
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Trait Analysis</CardTitle>
        </CardHeader>
        <CardContent>
          {!isMounted || !assessment ? (
            <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Analysis will appear here as the conversation progresses.</p>
              {Object.keys(traitDetails).map((key) => (
                <Skeleton key={key} className="h-10 w-full" />
              ))}
            </div>
          ) : (
            <Accordion type="single" collapsible className="w-full">
              {Object.keys(traitDetails).map((key) => {
                const traitKey = key as TraitKey;
                const Icon = traitDetails[traitKey].icon;
                return (
                  <AccordionItem value={traitKey} key={traitKey}>
                    <AccordionTrigger className="text-sm">
                      <div className="flex items-center gap-2">
                        <Icon className="h-4 w-4" />
                        {traitDetails[traitKey].label}
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="text-sm text-muted-foreground">
                      {assessment[traitKey]?.description}
                    </AccordionContent>
                  </AccordionItem>
                );
              })}
            </Accordion>
          )}
        </CardContent>
      </Card>

    </div>
  );
}

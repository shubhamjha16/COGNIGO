"use client";

import * as React from 'react';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip as RechartsTooltip, CartesianGrid } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { BrainCircuit, ShieldCheck, HeartHandshake, Lightbulb, Repeat, GitFork } from 'lucide-react';
import type { CognitiveTraitAssessmentOutput } from '@/ai/flows/cognitive-trait-assessment-flow';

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

  const [confidenceValue, setConfidenceValue] = React.useState([assessment?.confidence.score ?? 5]);

  React.useEffect(() => {
    if (assessment?.confidence.score) {
      setConfidenceValue([assessment.confidence.score]);
    }
  }, [assessment?.confidence.score]);

  return (
    <div className="p-2 space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Cognitive Traits</CardTitle>
          <CardDescription>Updated in real-time.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-64 w-full">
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
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Trait Analysis</CardTitle>
        </CardHeader>
        <CardContent>
          {assessment ? (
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
          ) : (
             <p className="text-sm text-muted-foreground">Analysis will appear here as the conversation progresses.</p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">User Confidence Analysis</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-4">
            Confidence updates with personalized assistance.
          </p>
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline">Adjust Confidence</Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Adjust Confidence</DialogTitle>
                    <DialogDescription>
                        Manually adjust the user's confidence score. This can be useful for personalized assistance.
                    </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="space-y-2">
                        <h4 className="font-medium leading-none">Confidence</h4>
                        <p className="text-sm text-muted-foreground">
                            Current score: {confidenceValue[0]}
                        </p>
                    </div>
                    <Slider
                        value={confidenceValue}
                        onValueChange={setConfidenceValue}
                        max={10}
                        step={1}
                    />
                </div>
                <DialogFooter>
                    <DialogClose asChild>
                        <Button type="button">Done</Button>
                    </DialogClose>
                </DialogFooter>
            </DialogContent>
          </Dialog>
        </CardContent>
      </Card>

    </div>
  );
}

"use client";

import { cn } from '@/lib/utils';
import { useEffect, useState } from 'react';

// Define the types for the component props
type EddyStatus = 'idle' | 'listening' | 'speaking' | 'thinking';
type EddyEmotion = 'neutral' | 'happy' | 'curious' | 'encouraging' | 'thinking';

interface EddyAnimationProps {
  status: EddyStatus;
  emotion: EddyEmotion;
}

// Using a style tag for keyframes is a good way to keep it self-contained
const animations = `
  @keyframes eddy-speaking-mouth {
    0%, 100% { transform: scaleY(0.2); transform-origin: center; }
    50% { transform: scaleY(1); transform-origin: center; }
  }
  @keyframes eddy-blinking {
    0%, 90%, 100% { transform: scaleY(1); }
    95% { transform: scaleY(0.1); }
  }
  @keyframes eddy-thinking-gear {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }
  @keyframes eddy-listening-waves {
    0% { opacity: 0; transform: scale(0.8); }
    50% { opacity: 1; }
    100% { opacity: 0; transform: scale(1.2); }
  }
  @keyframes eddy-listening-ear {
    0%, 100% { transform: scale(1); }
    50% { transform: scale(1.2); }
  }
  .eddy-speaking .mouth-speaking {
    animation: eddy-speaking-mouth 0.4s ease-in-out infinite;
  }
  .eddy-speaking .eyes-blinking {
    transform-origin: center 85px;
    animation: eddy-blinking 4s ease-in-out infinite;
  }
  .eddy-thinking .thinking-gear {
    transform-origin: 100px 35px;
    animation: eddy-thinking-gear 4s linear infinite;
  }
  .eddy-listening .listening-wave-1 {
    animation: eddy-listening-waves 2s ease-out infinite;
  }
  .eddy-listening .listening-wave-2 {
    animation: eddy-listening-waves 2s ease-out 0.5s infinite;
  }
  .eddy-listening .ear-listening {
    transform-origin: 60px 65px;
    animation: eddy-listening-ear 1.5s ease-in-out infinite;
  }
`;

export function EddyAnimation({ status, emotion }: EddyAnimationProps) {
  // Determine the final emotion to show. Status takes precedence for some visuals.
  const displayEmotion = status === 'thinking' ? 'thinking' : emotion;

  // Define emotion-to-color mapping using CSS variables from the theme
  const emotionColorVars: Record<EddyEmotion, string> = {
    neutral: 'var(--primary)',
    happy: 'var(--chart-4)',      // Yellowish
    curious: 'var(--accent)',       // Teal/Blue
    encouraging: 'var(--chart-2)', // Greenish
    thinking: 'var(--muted)',       // Grey
  };
  const bodyFillColorVar = emotionColorVars[displayEmotion] || emotionColorVars.neutral;

  // This is to prevent hydration errors from server/client mismatch on animations
  const [hasMounted, setHasMounted] = useState(false);
  useEffect(() => {
    setHasMounted(true);
  }, []);

  if (!hasMounted) {
    // Render a placeholder on the server to avoid hydration errors
    return <div className="w-36 h-36" />;
  }

  return (
    <>
      <style>{animations}</style>
      <div className={cn('relative w-36 h-36', `eddy-${status}`)} role="img" aria-label={`Animated character showing emotion: ${emotion} and status: ${status}`}>
        <svg viewBox="0 0 200 200" width="100%" height="100%" aria-hidden="true">
          {/* Status Indicators (background) */}
          <g className="status-indicators">
            {/* Listening Waves */}
            <g className={cn('listening-waves', status !== 'listening' && 'hidden')}>
              <circle cx="100" cy="100" r="95" stroke="hsl(var(--accent))" strokeWidth="2" fill="none" className="listening-wave-1" />
              <circle cx="100" cy="100" r="95" stroke="hsl(var(--accent))" strokeWidth="2" fill="none" className="listening-wave-2" />
            </g>
          </g>

          {/* Base Body - moved down to make space for ears */}
          <g transform="translate(0, 20)">
             {/* Ears */}
            <g className="ears">
              <g className="ear-listening">
                <circle cx="60" cy="65" r="30" fill={`hsl(${bodyFillColorVar})`} stroke="hsl(var(--border))" strokeWidth="3" />
                <circle cx="65" cy="70" r="18" fill={`hsl(${bodyFillColorVar} / 0.5)`} />
              </g>
              <circle cx="140" cy="65" r="30" fill={`hsl(${bodyFillColorVar})`} stroke="hsl(var(--border))" strokeWidth="3" />
              <circle cx="135" cy="70" r="18" fill={`hsl(${bodyFillColorVar} / 0.5)`} />
            </g>

            {/* Head */}
            <circle cx="100" cy="100" r="85" fill={`hsl(${bodyFillColorVar})`} />
            <circle cx="100" cy="100" r="85" stroke="hsl(var(--border))" strokeWidth="3" fill="none" />

            {/* Snout */}
            <g className="snout">
              <ellipse cx="100" cy="118" rx="40" ry="30" fill="hsl(var(--background) / 0.6)"/>
              <path d="M 100 112 L 94 105 h 12 Z" fill="hsl(var(--foreground) / 0.7)" />
            </g>

            {/* Eyes */}
            <g className={cn("eyes", status === 'speaking' && 'eyes-blinking')}>
                {/* Neutral Eyes */}
                <g className={cn(
                    displayEmotion !== 'neutral' && 'hidden'
                )}>
                <circle cx="75" cy="85" r="10" fill="white" />
                <circle cx="125" cy="85" r="10" fill="white" />
                <circle cx="75" cy="85" r="5" fill="black" />
                <circle cx="125" cy="85" r="5" fill="black" />
                </g>
                {/* Happy Eyes */}
                <g className={cn(displayEmotion !== 'happy' && 'hidden')}>
                    <path d="M 65 90 C 70 80, 80 80, 85 90" stroke="black" strokeWidth="4" fill="none" strokeLinecap="round" />
                    <path d="M 115 90 C 120 80, 130 80, 135 90" stroke="black" strokeWidth="4" fill="none" strokeLinecap="round" />
                </g>
                {/* Curious Eyes */}
                <g className={cn(displayEmotion !== 'curious' && 'hidden')}>
                <circle cx="75" cy="85" r="14" fill="white" />
                <circle cx="125" cy="85" r="14" fill="white" />
                <circle cx="75" cy="85" r="6" fill="black" />
                <circle cx="125" cy="85" r="6" fill="black" />
                </g>
                {/* Encouraging Eyes */}
                <g className={cn(displayEmotion !== 'encouraging' && 'hidden')}>
                    <path d="M 65 85 C 70 95, 80 95, 85 85" stroke="black" strokeWidth="4" fill="none" strokeLinecap="round" />
                    <path d="M 115 85 C 120 95, 130 95, 135 85" stroke="black" strokeWidth="4" fill="none" strokeLinecap="round" />
                </g>
                {/* Thinking Eyes */}
                <g className={cn(displayEmotion !== 'thinking' && 'hidden')}>
                    <path d="M 70 90 L 80 90" stroke="black" strokeWidth="4" fill="none" strokeLinecap="round" />
                    <path d="M 120 90 L 130 90" stroke="black" strokeWidth="4" fill="none" strokeLinecap="round" />
                </g>
            </g>

            {/* Mouth */}
            <g className="mouth">
                {/* Speaking Mouth */}
                <g className={cn(status !== 'speaking' && 'hidden')}>
                    <ellipse cx="100" cy="128" rx="15" ry="6" fill="white" className="mouth-speaking" />
                </g>
                
                {/* Static Mouths */}
                <g className={cn(status === 'speaking' && 'hidden')}>
                    {/* Neutral Mouth */}
                    <path d="M 90 128 L 110 128" stroke="black" strokeWidth="4" strokeLinecap="round" className={cn(displayEmotion !== 'neutral' && displayEmotion !== 'thinking' && 'hidden')} />
                    {/* Happy/Encouraging Mouth */}
                    <path d="M 85 122 Q 100 142 115 122" stroke="black" strokeWidth="4" fill="none" strokeLinecap="round" className={cn(displayEmotion !== 'happy' && displayEmotion !== 'encouraging' && 'hidden')} />
                    {/* Curious Mouth */}
                    <circle cx="100" cy="128" r="5" stroke="black" strokeWidth="3" fill="none" className={cn(displayEmotion !== 'curious' && 'hidden')} />
                </g>
            </g>
          </g>
          
          {/* Thinking gear */}
          <g className={cn('thinking-gear', status !== 'thinking' && 'hidden')}  transform="translate(0, 20)">
             <path d="M96.21,23.53l-3.44,2,3.44,2-2,3.44-3.44-2v4h-4v-4l-3.44,2-2-3.44,3.44-2-3.44-2,2-3.44,3.44,2v-4h4v4l3.44-2,2,3.44Z" fill="hsl(var(--accent))"/>
             <circle cx="100" cy="35" r="2" fill="white"/>
          </g>
        </svg>
      </div>
    </>
  );
}

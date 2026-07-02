'use client';

import { useEffect, useState } from 'react';
import { THRESHOLDS } from '@lastoor/shared';
import { wsClient } from '@/lib/websocket';

interface ThresholdIndicatorProps {
  initialThreshold: number;
  initialTimeRemaining: number;
}

// Gradient colors from green to red (5 tiers)
const TIER_COLORS = [
  'text-lastoor-primary',      // 1 SOL - green
  'text-yellow-400',           // 2 SOL - yellow
  'text-orange-400',           // 3 SOL - orange
  'text-orange-500',           // 4 SOL - darker orange
  'text-red-500',              // 5 SOL - red
];

// Background colors for active state
const TIER_BG_COLORS = [
  'bg-lastoor-primary/10 border-lastoor-primary/30',  // green
  'bg-yellow-400/10 border-yellow-400/30',            // yellow
  'bg-orange-400/10 border-orange-400/30',            // orange
  'bg-orange-500/10 border-orange-500/30',            // darker orange
  'bg-red-500/10 border-red-500/30',                  // red
];

// Pulse dot colors for active state
const TIER_DOT_COLORS = [
  'bg-lastoor-primary',  // green
  'bg-yellow-400',       // yellow
  'bg-orange-400',       // orange
  'bg-orange-500',       // darker orange
  'bg-red-500',          // red
];

export default function ThresholdIndicator({
  initialThreshold,
  initialTimeRemaining,
}: ThresholdIndicatorProps) {
  const [threshold, setThreshold] = useState(initialThreshold);
  const [timeRemaining, setTimeRemaining] = useState(initialTimeRemaining);

  useEffect(() => {
    const unsubscribe = wsClient.subscribe('TIME_UPDATE', (event) => {
      if (event.threshold !== undefined) {
        setThreshold(event.threshold as number);
      }
      if (event.secondsRemaining !== undefined) {
        setTimeRemaining(event.secondsRemaining as number);
      }
    });

    wsClient.connect();

    return () => unsubscribe();
  }, []);

  return (
    <div className="game-card p-4 md:p-6">
      {/* Header */}
      <h3 className="text-xs md:text-sm uppercase tracking-widest text-gray-500 mb-3 md:mb-4">
        Threshold Tiers
      </h3>

      {/* Tier List */}
      <div className="space-y-1.5 md:space-y-2">
        {THRESHOLDS.map((tier, index) => {
          const isActive = tier.minBuy === threshold;
          const isPast = tier.minBuy < threshold;

          return (
            <div
              key={index}
              className={`flex items-center justify-between p-2 md:p-3 rounded-lg transition-all ${
                isActive
                  ? `${TIER_BG_COLORS[index]} border`
                  : isPast
                  ? 'opacity-40'
                  : 'bg-white/5'
              }`}
            >
              <div className="flex items-center gap-2 md:gap-3">
                {isActive && (
                  <div className={`w-1.5 h-1.5 md:w-2 md:h-2 rounded-full ${TIER_DOT_COLORS[index]} animate-pulse`} />
                )}
                <span className={`text-xs md:text-sm ${isActive ? 'text-white' : 'text-gray-500'}`}>
                  {formatTimeRange(tier.fromSeconds, tier.toSeconds)}
                </span>
              </div>
              <span className={`font-bold text-sm md:text-base ${TIER_COLORS[index]}`}>
                {tier.minBuy} SOL
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function formatTimeRange(from: number, to: number): string {
  const formatSeconds = (s: number) => {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return secs === 0 ? `${mins}:00` : `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return `${formatSeconds(from)} - ${formatSeconds(to)}`;
}

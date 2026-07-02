'use client';

import { useEffect, useState } from 'react';
import { wsClient } from '@/lib/websocket';

interface RoundBadgeProps {
  initialRound: number;
}

export default function RoundBadge({ initialRound }: RoundBadgeProps) {
  const [roundNumber, setRoundNumber] = useState(initialRound);

  useEffect(() => {
    // Listen for round start events
    const unsubscribeRoundStart = wsClient.subscribe('ROUND_START', (event) => {
      if (event.roundNumber !== undefined) {
        setRoundNumber(event.roundNumber as number);
      }
    });

    // Also listen for time updates which may include round number
    const unsubscribeTimeUpdate = wsClient.subscribe('TIME_UPDATE', (event) => {
      if (event.roundNumber !== undefined) {
        setRoundNumber(event.roundNumber as number);
      }
    });

    wsClient.connect();

    return () => {
      unsubscribeRoundStart();
      unsubscribeTimeUpdate();
    };
  }, []);

  return (
    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-lastoor-gray border border-white/10">
      <div className="w-2 h-2 rounded-full bg-lastoor-primary animate-pulse" />
      <span className="text-sm text-gray-400">Round #{roundNumber}</span>
    </div>
  );
}

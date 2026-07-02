'use client';

import { useEffect, useState } from 'react';
import { wsClient } from '@/lib/websocket';

interface JackpotProps {
  initialAmount: number;
}

export default function Jackpot({ initialAmount }: JackpotProps) {
  const [jackpot, setJackpot] = useState(initialAmount);

  useEffect(() => {
    const unsubscribe = wsClient.subscribe('TIME_UPDATE', (event) => {
      if (event.jackpot !== undefined) {
        setJackpot(event.jackpot as number);
      }
    });

    wsClient.connect();

    return () => unsubscribe();
  }, []);

  return (
    <div className="inline-block">
      <p className="text-xs md:text-sm uppercase tracking-widest text-gray-500 mb-1 md:mb-2">
        Current Jackpot
      </p>
      <div className="flex items-baseline justify-center gap-2 md:gap-3">
        <span className="text-4xl sm:text-5xl md:text-6xl font-bold jackpot-glow text-lastoor-primary">
          {jackpot.toFixed(2)}
        </span>
        <span className="text-xl sm:text-2xl md:text-3xl font-medium text-gray-400">
          SOL
        </span>
      </div>
    </div>
  );
}

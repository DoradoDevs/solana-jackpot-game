'use client';

import { useEffect, useState } from 'react';
import { wsClient } from '@/lib/websocket';
import { BUY_URL } from '@/lib/config';

interface BuyButtonProps {
  initialThreshold: number;
}

// URL the "Buy" button links to (token page). Configured via env — see lib/config.ts
const PUMPSWAP_URL = BUY_URL;

export default function BuyButton({ initialThreshold }: BuyButtonProps) {
  const [threshold, setThreshold] = useState(initialThreshold);

  useEffect(() => {
    const unsubscribe = wsClient.subscribe('TIME_UPDATE', (event) => {
      if (event.threshold !== undefined) {
        setThreshold(event.threshold as number);
      }
    });

    wsClient.connect();

    return () => unsubscribe();
  }, []);

  return (
    <div className="gradient-border p-4 md:p-6 flex flex-col justify-center h-full">
      <div className="text-center">
        {/* Label */}
        <p className="text-xs md:text-sm uppercase tracking-widest text-gray-500 mb-2">
          Become the Leader
        </p>

        {/* Threshold Amount */}
        <div className="flex items-baseline justify-center gap-2 mb-4 md:mb-6">
          <span className="text-xs md:text-sm text-gray-400">Buy</span>
          <span className="text-3xl md:text-4xl font-bold text-white">{threshold}+</span>
          <span className="text-lg md:text-xl text-gray-400">SOL</span>
        </div>

        {/* CTA Button */}
        <a
          href={PUMPSWAP_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-primary block w-full text-center text-base md:text-lg"
        >
          Buy on PumpSwap
        </a>

        {/* Helper text */}
        <p className="text-[10px] md:text-xs text-gray-600 mt-3 md:mt-4">
          Any buy meeting the minimum becomes the new leader
        </p>
      </div>
    </div>
  );
}

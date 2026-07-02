'use client';

import { useEffect, useState } from 'react';
import { formatTime } from '@lastoor/shared';
import { wsClient } from '@/lib/websocket';

interface TimerProps {
  initialTime: number;
}

export default function Timer({ initialTime }: TimerProps) {
  const [timeRemaining, setTimeRemaining] = useState(initialTime);

  useEffect(() => {
    // Subscribe to time updates
    const unsubscribe = wsClient.subscribe('TIME_UPDATE', (event) => {
      setTimeRemaining(event.secondsRemaining as number);
    });

    // Connect to WebSocket
    wsClient.connect();

    // Local countdown fallback
    const interval = setInterval(() => {
      setTimeRemaining((prev) => Math.max(0, prev - 1));
    }, 1000);

    return () => {
      unsubscribe();
      clearInterval(interval);
    };
  }, []);

  const isCritical = timeRemaining <= 30;
  const isUrgent = timeRemaining <= 60;

  const getTimerClass = () => {
    if (isCritical) return 'text-red-500 timer-critical';
    if (isUrgent) return 'text-lastoor-secondary timer-urgent';
    return 'text-lastoor-primary timer-normal';
  };

  return (
    <div className="relative">
      {/* Label */}
      <p className="text-xs md:text-sm uppercase tracking-widest text-gray-500 mb-2 md:mb-4">
        Time Remaining
      </p>

      {/* Timer Display */}
      <div
        className={`text-5xl sm:text-6xl md:text-8xl lg:text-9xl font-bold font-mono timer-display ${getTimerClass()}`}
      >
        {formatTime(timeRemaining)}
      </div>

      {/* Critical warning */}
      {isCritical && (
        <div className="mt-3 md:mt-4 inline-flex items-center gap-2 px-3 md:px-4 py-1.5 md:py-2 rounded-full bg-red-500/10 border border-red-500/30">
          <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
          <span className="text-red-400 text-xs md:text-sm font-medium uppercase tracking-wider">
            Final Seconds
          </span>
        </div>
      )}

      {/* Urgent warning */}
      {!isCritical && isUrgent && (
        <div className="mt-3 md:mt-4 inline-flex items-center gap-2 px-3 md:px-4 py-1.5 md:py-2 rounded-full bg-orange-500/10 border border-orange-500/30">
          <span className="w-2 h-2 rounded-full bg-orange-500 animate-pulse" />
          <span className="text-orange-400 text-xs md:text-sm font-medium uppercase tracking-wider">
            Hurry Up
          </span>
        </div>
      )}
    </div>
  );
}

'use client';

import { useEffect, useState } from 'react';
import { truncateWallet, timeAgo, type BuyInfo } from '@lastoor/shared';
import { wsClient } from '@/lib/websocket';

interface BuyFeedProps {
  initialBuys: BuyInfo[];
}

interface DisplayBuy extends BuyInfo {
  isNew?: boolean;
}

export default function BuyFeed({ initialBuys }: BuyFeedProps) {
  const [buys, setBuys] = useState<DisplayBuy[]>(initialBuys);

  useEffect(() => {
    const unsubscribe = wsClient.subscribe('BUY', (event) => {
      const newBuy: DisplayBuy = {
        id: Date.now().toString(),
        wallet: event.wallet as string,
        amount: event.amount as number,
        qualified: event.qualified as boolean,
        becameLeader: false,
        timeRemaining: event.timeRemaining as number,
        timestamp: new Date(),
        isNew: true,
      };

      setBuys((prev) => [newBuy, ...prev.slice(0, 49)]);

      // Remove "new" flag after animation
      setTimeout(() => {
        setBuys((prev) =>
          prev.map((b) => (b.id === newBuy.id ? { ...b, isNew: false } : b))
        );
      }, 1000);
    });

    wsClient.connect();

    return () => unsubscribe();
  }, []);

  return (
    <div className="game-card p-4 md:p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-3 md:mb-4">
        <h3 className="text-xs md:text-sm uppercase tracking-widest text-gray-500">
          Live Buy Feed
        </h3>
        <div className="flex items-center gap-1.5 md:gap-2">
          <div className="w-1.5 h-1.5 md:w-2 md:h-2 rounded-full bg-red-500 animate-pulse" />
          <span className="text-[10px] md:text-xs text-gray-500">Live</span>
        </div>
      </div>

      {/* Feed List */}
      <div className="space-y-1.5 md:space-y-2 max-h-64 md:max-h-80 overflow-y-auto pr-1 md:pr-2">
        {buys.length === 0 ? (
          <div className="text-center py-6 md:py-8">
            <p className="text-gray-600 text-sm md:text-base">No buys yet...</p>
            <p className="text-xs md:text-sm text-gray-700 mt-1">Be the first!</p>
          </div>
        ) : (
          buys.map((buy) => (
            <div
              key={buy.id}
              className={`p-2 md:p-3 rounded-lg transition-all ${
                buy.isNew ? 'feed-item-new' : ''
              } ${
                buy.qualified
                  ? 'bg-lastoor-primary/5 border-l-2 border-lastoor-primary'
                  : 'bg-white/5 border-l-2 border-gray-700'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 md:gap-2">
                  {buy.qualified && (
                    <div className="qualified-indicator" />
                  )}
                  <span className="font-mono text-xs md:text-sm text-white">
                    {truncateWallet(buy.wallet)}
                  </span>
                </div>
                <span
                  className={`font-bold text-sm md:text-base ${
                    buy.qualified ? 'text-lastoor-primary' : 'text-gray-500'
                  }`}
                >
                  {buy.amount.toFixed(2)} SOL
                </span>
              </div>
              <div className="flex items-center justify-between mt-1">
                <span className="text-[10px] md:text-xs text-gray-600">
                  {buy.qualified ? (
                    <span className="text-lastoor-primary/70">Qualified</span>
                  ) : (
                    'Below threshold'
                  )}
                </span>
                <span className="text-[10px] md:text-xs text-gray-600">
                  {timeAgo(new Date(buy.timestamp))}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

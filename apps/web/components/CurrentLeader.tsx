'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { truncateWallet, type Leader } from '@lastoor/shared';
import { wsClient } from '@/lib/websocket';

interface CurrentLeaderProps {
  initialLeader: Leader | null;
}

export default function CurrentLeader({ initialLeader }: CurrentLeaderProps) {
  const [leader, setLeader] = useState<Leader | null>(initialLeader);
  const [isNewLeader, setIsNewLeader] = useState(false);
  const router = useRouter();

  // Refresh the page to get fresh server data
  const refreshPage = useCallback(() => {
    router.refresh();
  }, [router]);

  useEffect(() => {
    // Subscribe to TIME_UPDATE for periodic leader updates
    const unsubscribeTime = wsClient.subscribe('TIME_UPDATE', (event) => {
      if (event.leader !== undefined) {
        const newLeader = event.leader as Leader | null;
        setLeader(newLeader);
      }
    });

    // Subscribe to BUY events for immediate leader changes
    const unsubscribeBuy = wsClient.subscribe('BUY', (event) => {
      if (event.isNewLeader && event.wallet) {
        const newLeader: Leader = {
          wallet: event.wallet as string,
          amount: event.amount as number,
          txSignature: event.txSignature as string,
          timestamp: new Date(),
        };
        setIsNewLeader(true);
        setTimeout(() => setIsNewLeader(false), 2000);
        setLeader(newLeader);
        // Refresh to get updated server data
        refreshPage();
      }
    });

    // Subscribe to LEADER_SOLD events - refresh when leader sells
    const unsubscribeLeaderSold = wsClient.subscribe('LEADER_SOLD', () => {
      setLeader(null);
      refreshPage();
    });

    wsClient.connect();

    return () => {
      unsubscribeTime();
      unsubscribeBuy();
      unsubscribeLeaderSold();
    };
  }, [refreshPage]);

  return (
    <div
      className={`game-card p-4 md:p-6 transition-all ${
        isNewLeader ? 'ring-2 ring-lastoor-primary ring-opacity-50' : ''
      }`}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-3 md:mb-4">
        <h3 className="text-xs md:text-sm uppercase tracking-widest text-gray-500">
          Current Leader
        </h3>
        {leader && (
          <span className="text-xl md:text-2xl crown-float">👑</span>
        )}
      </div>

      {leader ? (
        <div>
          {/* Wallet Address */}
          <div className="font-mono text-lg md:text-xl lg:text-2xl text-white mb-2">
            {truncateWallet(leader.wallet)}
          </div>

          {/* Buy Amount */}
          <div className="flex items-baseline gap-2 mb-3 md:mb-4">
            <span className="text-2xl md:text-3xl font-bold text-lastoor-primary">
              {leader.amount.toFixed(2)}
            </span>
            <span className="text-gray-500 text-sm md:text-base">SOL</span>
          </div>

          {/* Transaction Link */}
          <a
            href={`https://solscan.io/tx/${leader.txSignature}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-xs md:text-sm text-gray-500 hover:text-lastoor-primary transition-colors"
          >
            <span>View Transaction</span>
            <svg className="w-3.5 h-3.5 md:w-4 md:h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
          </a>
        </div>
      ) : (
        <div className="py-3 md:py-4">
          <p className="text-xl md:text-2xl text-gray-600 font-medium">No leader yet</p>
          <p className="text-xs md:text-sm text-gray-500 mt-2">Be the first to buy!</p>
        </div>
      )}
    </div>
  );
}

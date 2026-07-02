'use client';

import Link from 'next/link';
import { truncateWallet, timeAgo, getSolscanTxUrl, type WinnerInfo } from '@lastoor/shared';

interface RecentWinnersProps {
  winners: WinnerInfo[];
}

export default function RecentWinners({ winners }: RecentWinnersProps) {
  return (
    <div className="game-card p-4 md:p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-3 md:mb-4">
        <h3 className="text-xs md:text-sm uppercase tracking-widest text-gray-500">
          Recent Winners
        </h3>
        <span className="text-xl md:text-2xl">🏆</span>
      </div>

      {/* Winners List */}
      <div className="space-y-2 md:space-y-3">
        {winners.length === 0 ? (
          <div className="text-center py-6 md:py-8">
            <p className="text-gray-600 text-sm md:text-base">No winners yet...</p>
            <p className="text-xs md:text-sm text-gray-700 mt-1">You could be the first!</p>
          </div>
        ) : (
          winners.slice(0, 5).map((winner, index) => (
            <div
              key={winner.id}
              className={`flex items-center justify-between p-2 md:p-3 rounded-lg transition-all ${
                index === 0
                  ? 'bg-lastoor-primary/10 border border-lastoor-primary/30'
                  : 'bg-white/5 hover:bg-white/10'
              }`}
            >
              <div className="flex items-center gap-2 md:gap-3">
                <span className="text-gray-500 text-xs md:text-sm w-5 md:w-6">#{winner.roundNumber}</span>
                <span className="font-mono text-white text-xs md:text-sm">
                  {truncateWallet(winner.wallet)}
                </span>
              </div>
              <div className="flex items-center gap-2 md:gap-3">
                <div className="text-right">
                  <span className="font-bold text-lastoor-primary text-sm md:text-base">
                    {winner.amount.toFixed(2)} SOL
                  </span>
                  <p className="text-[10px] md:text-xs text-gray-600">
                    {timeAgo(new Date(winner.timestamp))}
                  </p>
                </div>
                <a
                  href={getSolscanTxUrl(winner.txSignature)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 px-2 py-1 rounded bg-lastoor-primary/20 hover:bg-lastoor-primary/30 transition-colors"
                  title="View payout on Solscan"
                >
                  <svg className="w-3 h-3 md:w-3.5 md:h-3.5 text-lastoor-primary" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/>
                  </svg>
                </a>
              </div>
            </div>
          ))
        )}
      </div>

      {/* View All Link */}
      {winners.length > 0 && (
        <Link
          href="/winners"
          className="flex items-center justify-center gap-2 mt-3 md:mt-4 py-2 md:py-3 rounded-lg bg-white/5 hover:bg-white/10 transition-colors text-xs md:text-sm text-gray-400 hover:text-white"
        >
          <span>View all winners</span>
          <svg className="w-3.5 h-3.5 md:w-4 md:h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </Link>
      )}
    </div>
  );
}

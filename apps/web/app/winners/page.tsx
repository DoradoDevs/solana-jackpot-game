import Link from 'next/link';
import { truncateWallet, getSolscanTxUrl } from '@lastoor/shared';
import { fetchWinners } from '@/lib/api';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function WinnersPage() {
  const response = await fetchWinners();
  const winners = response.success ? response.data! : [];

  const totalPaidOut = winners.reduce((sum, w) => sum + w.amount, 0);
  const largestWin = winners.length > 0 ? Math.max(...winners.map((w) => w.amount)) : 0;

  return (
    <div className="container mx-auto px-4 py-4 md:py-8 max-w-6xl">
      {/* Header */}
      <div className="text-center mb-6 md:mb-12">
        <div className="inline-flex items-center gap-2 px-3 md:px-4 py-1.5 md:py-2 rounded-full bg-lastoor-gray border border-white/10 mb-4 md:mb-6">
          <span className="text-xl md:text-2xl">🏆</span>
          <span className="text-xs md:text-sm text-gray-400">Hall of Fame</span>
        </div>
        <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-2 md:mb-4">Winners</h1>
        <p className="text-sm md:text-base text-gray-500">The legends who held until the end</p>
      </div>

      {winners.length === 0 ? (
        <div className="text-center py-10 md:py-16 game-card">
          <span className="text-5xl md:text-6xl mb-4 md:mb-6 block">🎮</span>
          <p className="text-gray-400 text-lg md:text-xl mb-2">No winners yet...</p>
          <p className="text-gray-600 text-sm md:text-base mb-6 md:mb-8">Be the first to claim victory!</p>
          <Link href="/" className="btn-primary inline-block text-sm md:text-base">
            Play Now
          </Link>
        </div>
      ) : (
        <>
          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 mb-6 md:mb-12">
            <div className="game-card p-4 md:p-6 text-center">
              <p className="text-xs md:text-sm uppercase tracking-widest text-gray-500 mb-1 md:mb-2">
                Total Winners
              </p>
              <p className="text-3xl md:text-4xl font-bold text-white">{winners.length}</p>
            </div>
            <div className="game-card p-4 md:p-6 text-center">
              <p className="text-xs md:text-sm uppercase tracking-widest text-gray-500 mb-1 md:mb-2">
                Total Paid Out
              </p>
              <p className="text-3xl md:text-4xl font-bold text-lastoor-primary">
                {totalPaidOut.toFixed(2)} <span className="text-lg md:text-xl text-gray-400">SOL</span>
              </p>
            </div>
            <div className="game-card p-4 md:p-6 text-center">
              <p className="text-xs md:text-sm uppercase tracking-widest text-gray-500 mb-1 md:mb-2">
                Largest Win
              </p>
              <p className="text-3xl md:text-4xl font-bold text-lastoor-secondary">
                {largestWin.toFixed(2)} <span className="text-lg md:text-xl text-gray-400">SOL</span>
              </p>
            </div>
          </div>

          {/* Winners List - Desktop Table */}
          <div className="hidden md:block game-card overflow-hidden">
            {/* Table Header */}
            <div className="grid grid-cols-12 gap-4 p-4 border-b border-white/10 text-xs uppercase tracking-wider text-gray-500">
              <div className="col-span-1">Round</div>
              <div className="col-span-4">Winner</div>
              <div className="col-span-2 text-right">Won</div>
              <div className="col-span-2 text-right">Buy Amount</div>
              <div className="col-span-2 text-right">Date</div>
              <div className="col-span-1 text-center">TX</div>
            </div>

            {/* Table Body */}
            <div className="divide-y divide-white/5">
              {winners.map((winner, index) => (
                <div
                  key={winner.id}
                  className={`grid grid-cols-12 gap-4 p-4 items-center transition-colors hover:bg-white/5 ${
                    index === 0 ? 'bg-lastoor-primary/5' : ''
                  }`}
                >
                  {/* Round */}
                  <div className="col-span-1">
                    <span className="text-gray-500">#{winner.roundNumber}</span>
                  </div>

                  {/* Winner */}
                  <div className="col-span-4 flex items-center gap-3">
                    {index === 0 && (
                      <span className="text-xl">👑</span>
                    )}
                    <span className="font-mono text-white">
                      {truncateWallet(winner.wallet)}
                    </span>
                    {index === 0 && (
                      <span className="text-xs bg-lastoor-primary text-black px-2 py-0.5 rounded font-bold">
                        LATEST
                      </span>
                    )}
                  </div>

                  {/* Won */}
                  <div className="col-span-2 text-right">
                    <span className="font-bold text-lastoor-primary">
                      {winner.amount.toFixed(2)} SOL
                    </span>
                  </div>

                  {/* Buy Amount */}
                  <div className="col-span-2 text-right text-gray-400">
                    {winner.buyAmount.toFixed(2)} SOL
                  </div>

                  {/* Date */}
                  <div className="col-span-2 text-right text-gray-500 text-sm">
                    {new Date(winner.timestamp).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </div>

                  {/* TX Link */}
                  <div className="col-span-1 text-center">
                    <a
                      href={getSolscanTxUrl(winner.txSignature)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 transition-colors text-gray-400 hover:text-lastoor-primary"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                      </svg>
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Winners List - Mobile Cards */}
          <div className="md:hidden space-y-3">
            {winners.map((winner, index) => (
              <div
                key={winner.id}
                className={`game-card p-3 ${
                  index === 0 ? 'border border-lastoor-primary/30' : ''
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    {index === 0 && <span className="text-lg">👑</span>}
                    <span className="text-gray-500 text-xs">Round #{winner.roundNumber}</span>
                    {index === 0 && (
                      <span className="text-[10px] bg-lastoor-primary text-black px-1.5 py-0.5 rounded font-bold">
                        LATEST
                      </span>
                    )}
                  </div>
                  <a
                    href={getSolscanTxUrl(winner.txSignature)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-gray-500 hover:text-lastoor-primary transition-colors"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                  </a>
                </div>
                <div className="font-mono text-white text-sm mb-2">
                  {truncateWallet(winner.wallet)}
                </div>
                <div className="flex items-center justify-between text-sm">
                  <div>
                    <span className="text-gray-500 text-xs">Won: </span>
                    <span className="font-bold text-lastoor-primary">{winner.amount.toFixed(2)} SOL</span>
                  </div>
                  <div className="text-gray-500 text-xs">
                    {new Date(winner.timestamp).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                    })}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Back to Game CTA */}
          <div className="text-center mt-8 md:mt-12">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-gray-400 hover:text-white transition-colors text-sm md:text-base"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              <span>Back to Game</span>
            </Link>
          </div>
        </>
      )}
    </div>
  );
}

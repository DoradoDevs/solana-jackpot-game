import Timer from '@/components/Timer';
import Jackpot from '@/components/Jackpot';
import CurrentLeader from '@/components/CurrentLeader';
import ThresholdIndicator from '@/components/ThresholdIndicator';
import BuyFeed from '@/components/BuyFeed';
import RecentWinners from '@/components/RecentWinners';
import BuyButton from '@/components/BuyButton';
import HowToPlay from '@/components/HowToPlay';
import RoundBadge from '@/components/RoundBadge';
import { fetchGameState, fetchWinners, fetchBuys } from '@/lib/api';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function HomePage() {
  const [stateRes, winnersRes, buysRes] = await Promise.all([
    fetchGameState(),
    fetchWinners(),
    fetchBuys(),
  ]);

  const state = stateRes.success ? stateRes.data! : null;
  const winners = winnersRes.success ? winnersRes.data! : [];
  const buys = buysRes.success ? buysRes.data! : [];

  // Default values if state not available
  const timeRemaining = state?.timeRemaining ?? 600;
  const jackpot = state?.jackpot ?? 0;
  const threshold = state?.threshold ?? 1;
  const leader = state?.currentLeader ?? null;
  const roundNumber = state?.roundNumber ?? 0;

  return (
    <div className="container mx-auto px-4 py-4 md:py-8 max-w-7xl">
      {/* Hero Section - Timer & Jackpot */}
      <section className="text-center mb-8 md:mb-12">
        {/* Round Badge */}
        <div className="mb-4 md:mb-8">
          <RoundBadge initialRound={roundNumber} />
        </div>

        {/* Main Timer */}
        <Timer initialTime={timeRemaining} />

        {/* Jackpot */}
        <div className="mt-4 md:mt-8">
          <Jackpot initialAmount={jackpot} />
        </div>
      </section>

      {/* Game Stats Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6 mb-8 md:mb-12">
        {/* Current Leader */}
        <CurrentLeader initialLeader={leader} />

        {/* Buy CTA */}
        <BuyButton initialThreshold={threshold} />

        {/* Threshold Info */}
        <ThresholdIndicator
          initialThreshold={threshold}
          initialTimeRemaining={timeRemaining}
        />
      </section>

      {/* Live Feed & Recent Winners */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6 mb-8 md:mb-12">
        <BuyFeed initialBuys={buys} />
        <RecentWinners winners={winners} />
      </section>

      {/* How to Play */}
      <HowToPlay />
    </div>
  );
}

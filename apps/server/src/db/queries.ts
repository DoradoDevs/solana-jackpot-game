import prisma from './prisma';
import type { GameState, Leader, ProcessedBuy, WinnerInfo } from '@lastoor/shared';

/**
 * Create a new round in the database
 */
export async function createRound(roundNumber: number, startsAt: Date, endsAt: Date, jackpot: number) {
  return prisma.round.create({
    data: {
      roundNumber,
      startedAt: startsAt,
      endsAt,
      jackpotAmount: jackpot,
      status: 'active',
    },
  });
}

/**
 * Get the current active round
 */
export async function getActiveRound() {
  return prisma.round.findFirst({
    where: { status: 'active' },
    orderBy: { roundNumber: 'desc' },
  });
}

/**
 * Get round by number
 */
export async function getRoundByNumber(roundNumber: number) {
  return prisma.round.findUnique({
    where: { roundNumber },
  });
}

/**
 * Get the last completed round number
 */
export async function getLastRoundNumber(): Promise<number> {
  const lastRound = await prisma.round.findFirst({
    orderBy: { roundNumber: 'desc' },
  });
  return lastRound?.roundNumber ?? 0;
}

/**
 * Save a buy to the database
 */
export async function saveBuy(buy: Omit<ProcessedBuy, 'id'> & { roundId: string }) {
  return prisma.buy.create({
    data: {
      roundId: buy.roundId,
      wallet: buy.wallet,
      amount: buy.amount,
      txSignature: buy.txSignature,
      timestamp: buy.timestamp,
      qualified: buy.qualified,
      becameLeader: buy.becameLeader,
      timeRemaining: buy.timeRemaining,
      threshold: buy.threshold,
    },
  });
}

/**
 * Update a buy to mark it as became leader
 */
export async function markBuyAsLeader(txSignature: string) {
  return prisma.buy.update({
    where: { txSignature },
    data: { becameLeader: true },
  });
}

/**
 * Update the round's current leader (or clear if null)
 */
export async function updateRoundLeader(roundNumber: number, leader: Leader | null) {
  return prisma.round.update({
    where: { roundNumber },
    data: {
      winnerWallet: leader?.wallet ?? null,
      winnerBuyAmount: leader?.amount ?? null,
      winnerBuyTx: leader?.txSignature ?? null,
    },
  });
}

/**
 * Complete a round with winner info
 */
export async function completeRound(
  roundNumber: number,
  winnerWallet: string | null,
  winnerBuyAmount: number | null,
  winnerBuyTx: string | null,
  jackpotAmount: number,
  payoutTx: string | null
) {
  return prisma.round.update({
    where: { roundNumber },
    data: {
      status: 'completed',
      endedAt: new Date(),
      winnerWallet,
      winnerBuyAmount,
      winnerBuyTx,
      jackpotAmount,
      payoutTx,
    },
  });
}

/**
 * Save winner record
 */
export async function saveWinner(
  roundNumber: number,
  wallet: string,
  amount: number,
  buyAmount: number,
  txSignature: string
) {
  return prisma.winner.create({
    data: {
      roundNumber,
      wallet,
      amount,
      buyAmount,
      txSignature,
      timestamp: new Date(),
    },
  });
}

/**
 * Update winner with social post IDs
 */
export async function updateWinnerSocial(
  roundNumber: number,
  tweetId?: string,
  tgMessageId?: string
) {
  return prisma.winner.updateMany({
    where: { roundNumber },
    data: {
      ...(tweetId && { tweetId }),
      ...(tgMessageId && { tgMessageId }),
    },
  });
}

/**
 * Get recent winners
 */
export async function getRecentWinners(limit: number = 10): Promise<WinnerInfo[]> {
  const winners = await prisma.winner.findMany({
    orderBy: { timestamp: 'desc' },
    take: limit,
  });

  return winners.map((w) => ({
    id: w.id,
    roundNumber: w.roundNumber,
    wallet: w.wallet,
    amount: w.amount,
    buyAmount: w.buyAmount,
    txSignature: w.txSignature,
    timestamp: w.timestamp,
  }));
}

/**
 * Get buys for a round
 */
export async function getRoundBuys(roundId: string, qualifiedOnly: boolean = false) {
  return prisma.buy.findMany({
    where: {
      roundId,
      ...(qualifiedOnly && { qualified: true }),
    },
    orderBy: { timestamp: 'desc' },
  });
}

/**
 * Get recent buys across all rounds
 */
export async function getRecentBuys(limit: number = 20) {
  return prisma.buy.findMany({
    orderBy: { timestamp: 'desc' },
    take: limit,
    include: {
      round: {
        select: { roundNumber: true },
      },
    },
  });
}

/**
 * Add fee to accumulator
 */
export async function addFeeAccumulator(roundId: string, amount: number, txSignature: string) {
  return prisma.feeAccumulator.create({
    data: {
      roundId,
      amount,
      txSignature,
      timestamp: new Date(),
    },
  });
}

/**
 * Get accumulated fees for a round
 */
export async function getAccumulatedFees(roundId: string): Promise<number> {
  const result = await prisma.feeAccumulator.aggregate({
    where: { roundId },
    _sum: { amount: true },
  });
  return result._sum.amount ?? 0;
}

/**
 * Get total accumulated fees (unassigned to rounds)
 */
export async function getTotalUnclaimedFees(): Promise<number> {
  const result = await prisma.feeAccumulator.aggregate({
    _sum: { amount: true },
  });
  return result._sum.amount ?? 0;
}

/**
 * Update round jackpot
 */
export async function updateRoundJackpot(roundNumber: number, jackpot: number) {
  return prisma.round.update({
    where: { roundNumber },
    data: { jackpotAmount: jackpot },
  });
}

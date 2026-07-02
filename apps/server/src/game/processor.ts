import { getState, getSecondsRemaining, setLeader } from './state';
import { getMinimumBuy, isQualifyingBuy } from './thresholds';
import { emit } from '../announce/events';
import { saveBuy, markBuyAsLeader, updateRoundLeader, getRoundByNumber } from '../db/queries';
import { SNIPE_THRESHOLD_SECONDS, type IncomingBuy } from '@lastoor/shared';
import { resetLeaderCheckTimer } from './timer';

/**
 * Process an incoming buy from the blockchain
 */
export async function processBuy(buy: IncomingBuy): Promise<void> {
  const state = getState();

  // Ignore buys if round is not active
  if (state.status !== 'active') {
    console.log(`Buy ignored: Round not active (status: ${state.status})`);
    return;
  }

  const secondsRemaining = getSecondsRemaining();
  const threshold = getMinimumBuy(secondsRemaining);
  const qualified = isQualifyingBuy(buy.amount, secondsRemaining);

  // Get round from DB for the roundId
  const round = await getRoundByNumber(state.roundNumber);
  if (!round) {
    console.error(`Round ${state.roundNumber} not found in database`);
    return;
  }

  // Save buy to DB regardless of qualification
  try {
    await saveBuy({
      wallet: buy.wallet,
      amount: buy.amount,
      txSignature: buy.txSignature,
      timestamp: buy.timestamp,
      roundId: round.id,
      qualified,
      becameLeader: false,
      timeRemaining: secondsRemaining,
      threshold,
    });
  } catch (error) {
    // Handle duplicate transaction
    if ((error as any)?.code === 'P2002') {
      console.log(`Duplicate buy ignored: ${buy.txSignature}`);
      return;
    }
    throw error;
  }

  // Emit buy event for feed
  emit('BUY', {
    wallet: buy.wallet,
    amount: buy.amount,
    qualified,
    timeRemaining: secondsRemaining,
    threshold,
  });

  // If doesn't qualify, stop here
  if (!qualified) {
    console.log(
      `Buy not qualified: ${buy.amount.toFixed(2)} SOL < ${threshold} SOL threshold (${secondsRemaining}s remaining)`
    );
    return;
  }

  // New leader!
  const isSnipe = secondsRemaining <= SNIPE_THRESHOLD_SECONDS;

  console.log(
    `New leader: ${buy.wallet.slice(0, 8)}... with ${buy.amount.toFixed(2)} SOL (${secondsRemaining}s remaining)${
      isSnipe ? ' [SNIPE!]' : ''
    }`
  );

  // Mark buy as became leader
  await markBuyAsLeader(buy.txSignature);

  // Update round leader in DB
  await updateRoundLeader(state.roundNumber, {
    wallet: buy.wallet,
    amount: buy.amount,
    timestamp: buy.timestamp,
    txSignature: buy.txSignature,
  });

  // Update in-memory state
  setLeader({
    wallet: buy.wallet,
    amount: buy.amount,
    timestamp: buy.timestamp,
    txSignature: buy.txSignature,
  });

  // Reset the leader check timer so we don't check their holdings immediately
  resetLeaderCheckTimer();

  // Emit appropriate event
  if (isSnipe) {
    emit('SNIPE', {
      wallet: buy.wallet,
      amount: buy.amount,
      secondsLeft: secondsRemaining,
      jackpot: state.jackpot,
    });
  } else {
    emit('NEW_LEADER', {
      wallet: buy.wallet,
      amount: buy.amount,
      timeRemaining: secondsRemaining,
      jackpot: state.jackpot,
    });
  }
}

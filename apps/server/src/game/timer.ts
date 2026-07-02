import {
  getState,
  getSecondsRemaining,
  initializeRound,
  setStatus,
  isInitialized,
  setJackpot,
} from './state';
import { emit } from '../announce/events';
import { getMinimumBuy } from './thresholds';
import { processWinnerPayout, checkWalletHoldsToken, getFeeWalletBalance, claimCreatorFees } from './payout';
import {
  createRound,
  completeRound,
  getLastRoundNumber,
  updateRoundJackpot,
  updateRoundLeader,
} from '../db/queries';
import {
  ANNOUNCEMENT_TIMES,
  THRESHOLD_CHANGE_TIMES,
  ROUND_DELAY_MS,
  ROUND_DURATION_MS,
} from '@lastoor/shared';

let timerInterval: NodeJS.Timeout | null = null;
let announcedTimes = new Set<number>();
let lastLeaderCheck = Date.now(); // Track last time we checked leader's token holdings
let lastFeeClaim = Date.now(); // Track last time we claimed creator fees

/**
 * Reset the leader check timer - call this when a new leader is set
 * This ensures we don't check their holdings immediately after they become leader
 */
export function resetLeaderCheckTimer(): void {
  lastLeaderCheck = Date.now();
}

/**
 * Start the game timer
 */
export function startTimer(): void {
  if (timerInterval) {
    console.warn('Timer already running');
    return;
  }

  timerInterval = setInterval(() => tick(), 1000);
  console.log('Game timer started');
}

/**
 * Stop the game timer
 */
export function stopTimer(): void {
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
    console.log('Game timer stopped');
  }
}

/**
 * Timer tick - runs every second
 */
async function tick(): Promise<void> {
  if (!isInitialized()) return;

  const state = getState();
  if (state.status !== 'active') return;

  const secondsRemaining = getSecondsRemaining();

  // Check for threshold change announcements
  if (THRESHOLD_CHANGE_TIMES.includes(secondsRemaining) && !announcedTimes.has(secondsRemaining)) {
    announcedTimes.add(secondsRemaining);
    emit('THRESHOLD_CHANGE', {
      newMin: getMinimumBuy(secondsRemaining),
      timeRemaining: secondsRemaining,
      leader: state.currentLeader?.wallet || 'No one',
    });
  }

  // Check for countdown announcements
  if (ANNOUNCEMENT_TIMES.includes(secondsRemaining) && !announcedTimes.has(secondsRemaining)) {
    announcedTimes.add(secondsRemaining);

    if (secondsRemaining <= 10) {
      emit('COUNTDOWN', {
        seconds: secondsRemaining,
        leader: state.currentLeader?.wallet || 'No one',
        jackpot: state.jackpot,
      });
    }
  }

  // Broadcast time update every second for the dashboard
  emit('TIME_UPDATE', {
    roundNumber: state.roundNumber,
    secondsRemaining,
    threshold: getMinimumBuy(secondsRemaining),
    leader: state.currentLeader,
    jackpot: state.jackpot,
  });

  // Check if leader sold their tokens (every 30 seconds)
  const now = Date.now();
  if (state.currentLeader && now - lastLeaderCheck >= 30000) {
    lastLeaderCheck = now;
    checkLeaderHoldings(state.currentLeader.wallet);
  }

  // Auto-claim creator fees (every 30 seconds)
  if (now - lastFeeClaim >= 30000) {
    lastFeeClaim = now;
    claimAndUpdateJackpot();
  }

  // Round ended
  if (secondsRemaining <= 0) {
    await endRound();
  }
}

/**
 * Check if the current leader still holds their tokens
 * If they sold, remove them as leader
 */
async function checkLeaderHoldings(leaderWallet: string): Promise<void> {
  try {
    const stillHolds = await checkWalletHoldsToken(leaderWallet);

    if (!stillHolds) {
      console.log(`Leader ${leaderWallet} sold their tokens - removing as leader`);

      // Get state
      const state = getState();

      // Emit leader sold event first
      emit('LEADER_SOLD', {
        wallet: leaderWallet,
        roundNumber: state.roundNumber,
      });

      // Clear the leader in state
      const { setLeader } = await import('./state.js');
      setLeader(null);

      // Update round in DB to clear leader
      await updateRoundLeader(state.roundNumber, null as any);
    }
  } catch (error) {
    console.error('Error checking leader holdings:', error);
  }
}

/**
 * Claim accumulated PumpSwap creator fees and update the jackpot
 * This ensures the displayed jackpot reflects actual claimable funds
 */
async function claimAndUpdateJackpot(): Promise<void> {
  try {
    // Attempt to claim any accumulated fees
    await claimCreatorFees();

    // Update jackpot to reflect current fee wallet balance
    const newBalance = await getFeeWalletBalance();
    const state = getState();
    const oldJackpot = state.jackpot;

    // Only update if balance changed significantly (> 0.0001 SOL)
    if (Math.abs(newBalance - oldJackpot) > 0.0001) {
      setJackpot(newBalance);

      // Update in DB as well
      await updateRoundJackpot(state.roundNumber, newBalance);

      console.log(`Jackpot updated: ${oldJackpot.toFixed(4)} → ${newBalance.toFixed(4)} SOL`);
    }
  } catch (error) {
    console.error('Error claiming fees/updating jackpot:', error);
  }
}

/**
 * End the current round and process winner
 */
async function endRound(): Promise<void> {
  const state = getState();
  setStatus('completing');

  console.log(`Round ${state.roundNumber} ended`);

  if (state.currentLeader) {
    const winnerAmount = state.jackpot * 0.895; // 89.5% to winner

    console.log(`Winner: ${state.currentLeader.wallet} - ${winnerAmount.toFixed(4)} SOL`);

    // Process payout
    setStatus('payout');
    const payoutTx = await processWinnerPayout(
      state.currentLeader.wallet,
      state.jackpot,
      state.roundNumber,
      state.currentLeader.amount
    );

    // Update round in DB
    await completeRound(
      state.roundNumber,
      state.currentLeader.wallet,
      state.currentLeader.amount,
      state.currentLeader.txSignature,
      state.jackpot,
      payoutTx
    );

    // Emit winner event
    emit('WINNER', {
      wallet: state.currentLeader.wallet,
      amount: winnerAmount,
      roundNumber: state.roundNumber,
      txSignature: payoutTx || 'pending',
    });
  } else {
    // No winner - jackpot rolls over
    console.log(`No winner in round ${state.roundNumber} - jackpot rolls over`);

    await completeRound(state.roundNumber, null, null, null, state.jackpot, null);

    emit('NO_WINNER', {
      jackpot: state.jackpot,
      roundNumber: state.roundNumber,
    });
  }

  // Schedule new round
  console.log(`Next round starting in ${ROUND_DELAY_MS / 1000} seconds...`);

  setTimeout(async () => {
    await startNewRound();
  }, ROUND_DELAY_MS);
}

/**
 * Start a new round
 */
export async function startNewRound(): Promise<void> {
  // Get next round number
  const lastRoundNumber = await getLastRoundNumber();
  const newRoundNumber = lastRoundNumber + 1;

  // Get current fee wallet balance as the jackpot
  // Fees sit in PumpSwap pool until claimed, so wallet balance = claimable fees
  const jackpot = await getFeeWalletBalance();

  const now = new Date();
  const endsAt = new Date(now.getTime() + ROUND_DURATION_MS);

  // Create round in DB
  await createRound(newRoundNumber, now, endsAt, jackpot);

  // Initialize in-memory state
  const newState = initializeRound(newRoundNumber, jackpot);

  // Clear announced times and reset timers
  announcedTimes.clear();
  lastLeaderCheck = Date.now();
  lastFeeClaim = Date.now();

  console.log(`Round ${newRoundNumber} started - Jackpot: ${jackpot.toFixed(4)} SOL`);

  // Emit round start event
  emit('ROUND_START', {
    roundNumber: newRoundNumber,
    jackpot,
  });
}

/**
 * Initialize the game (called on server start)
 */
export async function initializeGame(): Promise<void> {
  console.log('Initializing game...');

  // Check for existing active round
  const { getActiveRound } = await import('../db/queries.js');
  const activeRound = await getActiveRound();

  if (activeRound) {
    // Resume existing round
    const now = new Date();
    const endsAt = new Date(activeRound.endsAt);

    if (endsAt > now) {
      // Round still active - resume it
      console.log(`Resuming round ${activeRound.roundNumber}`);

      initializeRound(activeRound.roundNumber, activeRound.jackpotAmount);

      // Restore leader if any
      if (activeRound.winnerWallet && activeRound.winnerBuyAmount && activeRound.winnerBuyTx) {
        const { setLeader } = await import('./state.js');
        setLeader({
          wallet: activeRound.winnerWallet,
          amount: activeRound.winnerBuyAmount,
          timestamp: now,
          txSignature: activeRound.winnerBuyTx,
        });
      }
    } else {
      // Round expired while server was down - end it and start new
      console.log(`Round ${activeRound.roundNumber} expired - starting new round`);
      await startNewRound();
    }
  } else {
    // No active round - start fresh
    await startNewRound();
  }

  // Start timer
  startTimer();
}

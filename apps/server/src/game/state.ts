import type { GameState, GameStatus, Leader } from '@lastoor/shared';
import { ROUND_DURATION_MS } from '@lastoor/shared';

// In-memory state (backed by DB)
let state: GameState | null = null;

/**
 * Initialize a new round
 */
export function initializeRound(roundNumber: number, seedJackpot: number): GameState {
  const now = new Date();
  state = {
    roundNumber,
    startedAt: now,
    endsAt: new Date(now.getTime() + ROUND_DURATION_MS),
    currentLeader: null,
    jackpot: seedJackpot,
    status: 'active',
  };
  return state;
}

/**
 * Get current game state
 */
export function getState(): GameState {
  if (!state) {
    throw new Error('Game state not initialized');
  }
  return state;
}

/**
 * Check if game state is initialized
 */
export function isInitialized(): boolean {
  return state !== null;
}

/**
 * Get seconds remaining in current round
 */
export function getSecondsRemaining(): number {
  if (!state) return 0;
  return Math.max(0, Math.floor((state.endsAt.getTime() - Date.now()) / 1000));
}

/**
 * Update the current leader (or clear with null)
 */
export function setLeader(leader: Leader | null): void {
  if (!state) return;
  state.currentLeader = leader;
}

/**
 * Add to jackpot
 */
export function addToJackpot(amount: number): void {
  if (!state) return;
  state.jackpot += amount;
}

/**
 * Set jackpot to a specific value
 */
export function setJackpot(amount: number): void {
  if (!state) return;
  state.jackpot = amount;
}

/**
 * Update game status
 */
export function setStatus(status: GameStatus): void {
  if (!state) return;
  state.status = status;
}

/**
 * Get current jackpot
 */
export function getJackpot(): number {
  return state?.jackpot ?? 0;
}

/**
 * Reset state (for testing)
 */
export function resetState(): void {
  state = null;
}

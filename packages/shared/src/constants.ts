import type { ThresholdTier } from './types';

// Game Duration
export const ROUND_DURATION_SECONDS = 600; // 10 minutes
export const ROUND_DURATION_MS = ROUND_DURATION_SECONDS * 1000;

// Payout Split (0.5% stays in fee wallet for tx fees)
export const WINNER_PERCENTAGE = 0.895; // 89.5% to winner
export const TEAM_PERCENTAGE = 0.1; // 10% to team
export const TX_FEE_RESERVE = 0.005; // 0.5% reserved for tx fees

// Threshold Tiers
export const THRESHOLDS: ThresholdTier[] = [
  { fromSeconds: 600, toSeconds: 300, minBuy: 1 }, // 10:00 - 5:00
  { fromSeconds: 300, toSeconds: 120, minBuy: 2 }, // 5:00 - 2:00
  { fromSeconds: 120, toSeconds: 60, minBuy: 3 },  // 2:00 - 1:00
  { fromSeconds: 60, toSeconds: 30, minBuy: 4 },   // 1:00 - 0:30
  { fromSeconds: 30, toSeconds: 0, minBuy: 5 },    // 0:30 - 0:00
];

// Announcement Times (seconds remaining)
export const ANNOUNCEMENT_TIMES = [300, 120, 60, 30, 15, 10, 5, 4, 3, 2, 1];
export const THRESHOLD_CHANGE_TIMES = [300, 120, 60, 30];

// Snipe threshold (seconds remaining to count as a snipe)
export const SNIPE_THRESHOLD_SECONDS = 30;

// Delay between rounds
export const ROUND_DELAY_MS = 10000; // 10 seconds

// WebSocket
export const WS_CHANNEL = 'lastoor';

// Solana
export const LAMPORTS_PER_SOL = 1_000_000_000;

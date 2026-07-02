import { THRESHOLDS } from './constants';

/**
 * Truncate a wallet address for display
 */
export function truncateWallet(wallet: string): string {
  if (!wallet) return 'Unknown';
  return `${wallet.slice(0, 4)}...${wallet.slice(-4)}`;
}

/**
 * Format seconds as MM:SS
 */
export function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

/**
 * Format duration in human-readable format
 */
export function formatDuration(seconds: number): string {
  if (seconds < 60) return `${seconds}s`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ${seconds % 60}s`;
  const hours = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  return `${hours}h ${mins}m`;
}

/**
 * Get relative time string (e.g., "5m ago")
 */
export function timeAgo(date: Date): string {
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (seconds < 60) return `${seconds}s ago`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  return `${Math.floor(seconds / 86400)}d ago`;
}

/**
 * Get minimum buy amount for given seconds remaining
 */
export function getMinimumBuy(secondsRemaining: number): number {
  for (const tier of THRESHOLDS) {
    if (secondsRemaining <= tier.fromSeconds && secondsRemaining > tier.toSeconds) {
      return tier.minBuy;
    }
  }
  return 5; // Default to highest if at 0 or below
}

/**
 * Check if a buy amount qualifies at given time
 */
export function isQualifyingBuy(amountSOL: number, secondsRemaining: number): boolean {
  return amountSOL >= getMinimumBuy(secondsRemaining);
}

/**
 * Format SOL amount with proper decimals
 */
export function formatSOL(amount: number, decimals: number = 2): string {
  return amount.toFixed(decimals);
}

/**
 * Get Solscan transaction URL
 */
export function getSolscanTxUrl(signature: string): string {
  return `https://solscan.io/tx/${signature}`;
}

/**
 * Get Solscan wallet URL
 */
export function getSolscanWalletUrl(wallet: string): string {
  return `https://solscan.io/account/${wallet}`;
}

/**
 * Sleep for given milliseconds
 */
export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Check if we're in the snipe zone (last 30 seconds)
 */
export function isSnipeZone(secondsRemaining: number): boolean {
  return secondsRemaining <= 30;
}

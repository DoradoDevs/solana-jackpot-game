import { THRESHOLDS, type ThresholdTier } from '@lastoor/shared';

/**
 * Get the minimum buy amount for a given time remaining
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
 * Check if a buy amount qualifies at the given time
 */
export function isQualifyingBuy(amountSOL: number, secondsRemaining: number): boolean {
  return amountSOL >= getMinimumBuy(secondsRemaining);
}

/**
 * Get the current threshold tier
 */
export function getCurrentTier(secondsRemaining: number): ThresholdTier | null {
  for (const tier of THRESHOLDS) {
    if (secondsRemaining <= tier.fromSeconds && secondsRemaining > tier.toSeconds) {
      return tier;
    }
  }
  return null;
}

/**
 * Get the next threshold tier (if any)
 */
export function getNextTier(secondsRemaining: number): ThresholdTier | null {
  const currentIndex = THRESHOLDS.findIndex(
    (tier) => secondsRemaining <= tier.fromSeconds && secondsRemaining > tier.toSeconds
  );

  if (currentIndex === -1 || currentIndex === THRESHOLDS.length - 1) {
    return null;
  }

  return THRESHOLDS[currentIndex + 1];
}

/**
 * Check if we're approaching a threshold change (within 10 seconds)
 */
export function isApproachingThresholdChange(secondsRemaining: number): boolean {
  const currentTier = getCurrentTier(secondsRemaining);
  if (!currentTier) return false;

  return secondsRemaining <= currentTier.toSeconds + 10;
}

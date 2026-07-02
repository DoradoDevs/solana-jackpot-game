import { describe, it, expect } from 'vitest';
import { getMinimumBuy, isQualifyingBuy, getCurrentTier } from '../../src/game/thresholds';

describe('thresholds', () => {
  describe('getMinimumBuy', () => {
    it('returns 1 SOL for 10:00 - 5:00', () => {
      expect(getMinimumBuy(600)).toBe(1);
      expect(getMinimumBuy(500)).toBe(1);
      expect(getMinimumBuy(301)).toBe(1);
    });

    it('returns 2 SOL for 5:00 - 2:00', () => {
      expect(getMinimumBuy(300)).toBe(2);
      expect(getMinimumBuy(200)).toBe(2);
      expect(getMinimumBuy(121)).toBe(2);
    });

    it('returns 3 SOL for 2:00 - 1:00', () => {
      expect(getMinimumBuy(120)).toBe(3);
      expect(getMinimumBuy(90)).toBe(3);
      expect(getMinimumBuy(61)).toBe(3);
    });

    it('returns 4 SOL for 1:00 - 0:30', () => {
      expect(getMinimumBuy(60)).toBe(4);
      expect(getMinimumBuy(45)).toBe(4);
      expect(getMinimumBuy(31)).toBe(4);
    });

    it('returns 5 SOL for 0:30 - 0:00', () => {
      expect(getMinimumBuy(30)).toBe(5);
      expect(getMinimumBuy(15)).toBe(5);
      expect(getMinimumBuy(1)).toBe(5);
      expect(getMinimumBuy(0)).toBe(5);
    });

    it('returns 5 SOL for negative values', () => {
      expect(getMinimumBuy(-1)).toBe(5);
    });
  });

  describe('isQualifyingBuy', () => {
    it('qualifies when amount meets threshold', () => {
      expect(isQualifyingBuy(1, 600)).toBe(true);
      expect(isQualifyingBuy(1.5, 400)).toBe(true);
      expect(isQualifyingBuy(2, 300)).toBe(true);
      expect(isQualifyingBuy(5, 10)).toBe(true);
    });

    it('does not qualify when amount is below threshold', () => {
      expect(isQualifyingBuy(0.5, 600)).toBe(false);
      expect(isQualifyingBuy(1, 300)).toBe(false);
      expect(isQualifyingBuy(2, 120)).toBe(false);
      expect(isQualifyingBuy(4.9, 10)).toBe(false);
    });

    it('qualifies when amount exceeds threshold', () => {
      expect(isQualifyingBuy(10, 600)).toBe(true);
      expect(isQualifyingBuy(100, 10)).toBe(true);
    });
  });

  describe('getCurrentTier', () => {
    it('returns correct tier for each time range', () => {
      const tier1 = getCurrentTier(500);
      expect(tier1?.minBuy).toBe(1);

      const tier2 = getCurrentTier(200);
      expect(tier2?.minBuy).toBe(2);

      const tier3 = getCurrentTier(90);
      expect(tier3?.minBuy).toBe(3);

      const tier4 = getCurrentTier(45);
      expect(tier4?.minBuy).toBe(4);

      const tier5 = getCurrentTier(15);
      expect(tier5?.minBuy).toBe(5);
    });

    it('returns null for out of range values', () => {
      expect(getCurrentTier(700)).toBe(null);
    });
  });
});

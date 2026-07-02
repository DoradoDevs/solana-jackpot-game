import { describe, it, expect } from 'vitest';
import {
  truncateWallet,
  formatTime,
  formatDuration,
  formatSOL,
  isSnipeZone,
} from '@lastoor/shared';

describe('shared utils', () => {
  describe('truncateWallet', () => {
    it('truncates a wallet address', () => {
      const wallet = 'ABC123DEF456GHI789JKL012MNO345PQR678STU901';
      expect(truncateWallet(wallet)).toBe('ABC1...U901');
    });

    it('returns Unknown for empty string', () => {
      expect(truncateWallet('')).toBe('Unknown');
    });

    it('handles short wallets', () => {
      expect(truncateWallet('ABC')).toBe('ABC...ABC');
    });
  });

  describe('formatTime', () => {
    it('formats seconds as MM:SS', () => {
      expect(formatTime(600)).toBe('10:00');
      expect(formatTime(300)).toBe('5:00');
      expect(formatTime(65)).toBe('1:05');
      expect(formatTime(9)).toBe('0:09');
      expect(formatTime(0)).toBe('0:00');
    });
  });

  describe('formatDuration', () => {
    it('formats short durations as seconds', () => {
      expect(formatDuration(30)).toBe('30s');
      expect(formatDuration(59)).toBe('59s');
    });

    it('formats medium durations as minutes', () => {
      expect(formatDuration(60)).toBe('1m 0s');
      expect(formatDuration(125)).toBe('2m 5s');
    });

    it('formats long durations as hours', () => {
      expect(formatDuration(3600)).toBe('1h 0m');
      expect(formatDuration(3725)).toBe('1h 2m');
    });
  });

  describe('formatSOL', () => {
    it('formats SOL with default decimals', () => {
      expect(formatSOL(1.234567)).toBe('1.23');
    });

    it('formats SOL with custom decimals', () => {
      expect(formatSOL(1.234567, 4)).toBe('1.2346');
    });
  });

  describe('isSnipeZone', () => {
    it('returns true for 30 seconds or less', () => {
      expect(isSnipeZone(30)).toBe(true);
      expect(isSnipeZone(15)).toBe(true);
      expect(isSnipeZone(1)).toBe(true);
      expect(isSnipeZone(0)).toBe(true);
    });

    it('returns false for more than 30 seconds', () => {
      expect(isSnipeZone(31)).toBe(false);
      expect(isSnipeZone(60)).toBe(false);
      expect(isSnipeZone(600)).toBe(false);
    });
  });
});

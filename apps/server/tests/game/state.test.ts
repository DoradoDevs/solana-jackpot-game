import { describe, it, expect, beforeEach } from 'vitest';
import {
  initializeRound,
  getState,
  getSecondsRemaining,
  setLeader,
  addToJackpot,
  setStatus,
  isInitialized,
  resetState,
} from '../../src/game/state';

describe('state', () => {
  beforeEach(() => {
    resetState();
  });

  describe('initializeRound', () => {
    it('creates a new round with correct properties', () => {
      const state = initializeRound(1, 10.5);

      expect(state.roundNumber).toBe(1);
      expect(state.jackpot).toBe(10.5);
      expect(state.status).toBe('active');
      expect(state.currentLeader).toBe(null);
      expect(state.startedAt).toBeInstanceOf(Date);
      expect(state.endsAt).toBeInstanceOf(Date);
    });

    it('sets endsAt to 10 minutes after start', () => {
      const before = Date.now();
      const state = initializeRound(1, 0);
      const after = Date.now();

      const duration = state.endsAt.getTime() - state.startedAt.getTime();
      expect(duration).toBe(10 * 60 * 1000);
    });
  });

  describe('isInitialized', () => {
    it('returns false before initialization', () => {
      expect(isInitialized()).toBe(false);
    });

    it('returns true after initialization', () => {
      initializeRound(1, 0);
      expect(isInitialized()).toBe(true);
    });
  });

  describe('getState', () => {
    it('throws error when not initialized', () => {
      expect(() => getState()).toThrow('Game state not initialized');
    });

    it('returns state after initialization', () => {
      initializeRound(1, 5);
      const state = getState();
      expect(state.roundNumber).toBe(1);
    });
  });

  describe('getSecondsRemaining', () => {
    it('returns 0 when not initialized', () => {
      expect(getSecondsRemaining()).toBe(0);
    });

    it('returns approximately 600 seconds at start', () => {
      initializeRound(1, 0);
      const remaining = getSecondsRemaining();
      expect(remaining).toBeGreaterThanOrEqual(599);
      expect(remaining).toBeLessThanOrEqual(600);
    });
  });

  describe('setLeader', () => {
    it('updates the current leader', () => {
      initializeRound(1, 0);
      const leader = {
        wallet: 'abc123',
        amount: 2.5,
        timestamp: new Date(),
        txSignature: 'sig123',
      };

      setLeader(leader);
      const state = getState();
      expect(state.currentLeader).toEqual(leader);
    });
  });

  describe('addToJackpot', () => {
    it('increases the jackpot amount', () => {
      initializeRound(1, 10);
      addToJackpot(5.5);
      expect(getState().jackpot).toBe(15.5);
    });

    it('accumulates multiple additions', () => {
      initializeRound(1, 0);
      addToJackpot(1);
      addToJackpot(2);
      addToJackpot(3);
      expect(getState().jackpot).toBe(6);
    });
  });

  describe('setStatus', () => {
    it('updates the game status', () => {
      initializeRound(1, 0);
      setStatus('completing');
      expect(getState().status).toBe('completing');

      setStatus('payout');
      expect(getState().status).toBe('payout');
    });
  });
});

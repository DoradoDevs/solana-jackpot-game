// Game State Types
export interface GameState {
  roundNumber: number;
  startedAt: Date;
  endsAt: Date;
  currentLeader: Leader | null;
  jackpot: number;
  status: GameStatus;
}

export type GameStatus = 'active' | 'completing' | 'payout';

export interface Leader {
  wallet: string;
  amount: number;
  timestamp: Date;
  txSignature: string;
}

// Threshold Types
export interface ThresholdTier {
  fromSeconds: number; // inclusive
  toSeconds: number; // exclusive
  minBuy: number; // SOL
}

// Buy Types
export interface IncomingBuy {
  wallet: string;
  amount: number; // SOL
  txSignature: string;
  timestamp: Date;
}

export interface ProcessedBuy extends IncomingBuy {
  roundId: string;
  qualified: boolean;
  becameLeader: boolean;
  timeRemaining: number;
  threshold: number;
}

// Event Types
export type EventType =
  | 'ROUND_START'
  | 'NEW_LEADER'
  | 'THRESHOLD_CHANGE'
  | 'COUNTDOWN'
  | 'SNIPE'
  | 'WINNER'
  | 'NO_WINNER';

export interface GameEvent {
  type: EventType;
  timestamp: Date;
  [key: string]: unknown;
}

export interface RoundStartEvent extends GameEvent {
  type: 'ROUND_START';
  roundNumber: number;
  jackpot: number;
}

export interface NewLeaderEvent extends GameEvent {
  type: 'NEW_LEADER';
  wallet: string;
  amount: number;
  timeRemaining: number;
  jackpot: number;
}

export interface ThresholdChangeEvent extends GameEvent {
  type: 'THRESHOLD_CHANGE';
  newMin: number;
  timeRemaining: number;
  leader: string;
}

export interface CountdownEvent extends GameEvent {
  type: 'COUNTDOWN';
  seconds: number;
  leader: string;
  jackpot: number;
}

export interface SnipeEvent extends GameEvent {
  type: 'SNIPE';
  wallet: string;
  amount: number;
  secondsLeft: number;
  jackpot: number;
}

export interface WinnerEvent extends GameEvent {
  type: 'WINNER';
  wallet: string;
  amount: number;
  roundNumber: number;
  txSignature: string;
}

export interface NoWinnerEvent extends GameEvent {
  type: 'NO_WINNER';
  jackpot: number;
  roundNumber: number;
}

// WebSocket Message Types
export interface WSMessage {
  channel: string;
  event: GameEvent;
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface GameStateResponse {
  roundNumber: number;
  timeRemaining: number;
  jackpot: number;
  currentLeader: Leader | null;
  threshold: number;
  status: GameStatus;
}

export interface WinnerInfo {
  id: string;
  roundNumber: number;
  wallet: string;
  amount: number;
  buyAmount: number;
  txSignature: string;
  timestamp: Date;
}

export interface BuyInfo {
  id: string;
  wallet: string;
  amount: number;
  qualified: boolean;
  becameLeader: boolean;
  timeRemaining: number;
  timestamp: Date;
}

import type { GameStateResponse, WinnerInfo, BuyInfo, ApiResponse } from '@lastoor/shared';
import { API_URL } from './config';

/**
 * Fetch current game state
 */
export async function fetchGameState(): Promise<ApiResponse<GameStateResponse>> {
  try {
    const response = await fetch(`${API_URL}/api/state`, {
      cache: 'no-store',
    });
    return response.json();
  } catch (error) {
    return {
      success: false,
      error: 'Failed to fetch game state',
    };
  }
}

/**
 * Fetch recent winners
 */
export async function fetchWinners(): Promise<ApiResponse<WinnerInfo[]>> {
  try {
    const response = await fetch(`${API_URL}/api/winners`, {
      cache: 'no-store',
    });
    return response.json();
  } catch (error) {
    return {
      success: false,
      error: 'Failed to fetch winners',
    };
  }
}

/**
 * Fetch recent buys
 */
export async function fetchBuys(): Promise<ApiResponse<BuyInfo[]>> {
  try {
    const response = await fetch(`${API_URL}/api/buys`, {
      cache: 'no-store',
    });
    return response.json();
  } catch (error) {
    return {
      success: false,
      error: 'Failed to fetch buys',
    };
  }
}

/**
 * Public site configuration.
 *
 * All values are read from NEXT_PUBLIC_* environment variables so a fork can be
 * rebranded and pointed at its own token/socials without touching code. Safe,
 * generic defaults are used when a variable is not set, so nothing points at a
 * third-party deployment out of the box.
 */

// Public URL where this site is hosted (used for Open Graph / metadata).
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

// Base URL of the game server's HTTP API.
export const API_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

// WebSocket URL of the game server.
export const WS_URL =
  process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:3002';

// The SPL token contract address players buy. Set after launching your token.
export const TOKEN_CA = process.env.NEXT_PUBLIC_TOKEN_CA || '';

// Link the "Buy" buttons point to. If NEXT_PUBLIC_PUMPSWAP_URL is not set, it is
// derived from the token CA (a pump.fun coin page), falling back to pump.fun.
export const BUY_URL =
  process.env.NEXT_PUBLIC_PUMPSWAP_URL ||
  (TOKEN_CA ? `https://pump.fun/coin/${TOKEN_CA}` : 'https://pump.fun');

// Social / community links shown in the header and footer.
export const TWITTER_URL =
  process.env.NEXT_PUBLIC_TWITTER_URL || 'https://x.com';
export const TELEGRAM_URL =
  process.env.NEXT_PUBLIC_TELEGRAM_URL || 'https://t.me';

// The X/Twitter handle used in link-preview card metadata (e.g. "@yourhandle").
export const TWITTER_HANDLE = process.env.NEXT_PUBLIC_TWITTER_HANDLE || '';

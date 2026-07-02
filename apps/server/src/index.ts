import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { initWebSocket, initWebSocketWithServer } from './websocket';
import heliusRouter from './webhook/helius';
import { initializeGame, stopTimer } from './game/timer';
import { initPayoutWallet } from './game/payout';
import { initTelegram } from './announce/telegram';
import { initTwitter } from './announce/twitter';
import { getState, getSecondsRemaining, isInitialized } from './game/state';
import { getMinimumBuy } from './game/thresholds';
import { getRecentWinners, getRecentBuys } from './db/queries';
import { initSentry, captureError, Sentry } from './lib/sentry';
import { requireValidEnvironment } from './lib/validate-env';

// Validate environment before anything else
requireValidEnvironment();

const app = express();
const PORT = parseInt(process.env.PORT || '3001', 10);
const WS_PORT = parseInt(process.env.WS_PORT || '3002', 10);
const isProduction = process.env.NODE_ENV === 'production';

// Middleware
app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Game state endpoint
app.get('/api/state', (_req, res) => {
  try {
    if (!isInitialized()) {
      res.json({
        success: false,
        error: 'Game not initialized',
      });
      return;
    }

    const state = getState();
    const secondsRemaining = getSecondsRemaining();

    res.json({
      success: true,
      data: {
        roundNumber: state.roundNumber,
        timeRemaining: secondsRemaining,
        jackpot: state.jackpot,
        currentLeader: state.currentLeader,
        threshold: getMinimumBuy(secondsRemaining),
        status: state.status,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to get game state',
    });
  }
});

// Recent winners endpoint
app.get('/api/winners', async (_req, res) => {
  try {
    const winners = await getRecentWinners(20);
    res.json({
      success: true,
      data: winners,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to get winners',
    });
  }
});

// Recent buys endpoint
app.get('/api/buys', async (_req, res) => {
  try {
    const buys = await getRecentBuys(50);
    res.json({
      success: true,
      data: buys,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to get buys',
    });
  }
});

// Webhook routes
app.use('/webhook', heliusRouter);

// Start server
async function start() {
  try {
    console.log('🚀 Starting LASTOOR Game Server...');
    console.log(`📌 Environment: ${isProduction ? 'production' : 'development'}`);

    // Initialize Sentry first
    initSentry();

    // Initialize payout wallet
    initPayoutWallet();

    // Initialize Telegram bot
    initTelegram();

    // Initialize Twitter client
    initTwitter();

    // Initialize game
    await initializeGame();

    if (isProduction) {
      // Production: WebSocket on same port as HTTP (Railway only exposes one port)
      const server = createServer(app);
      initWebSocketWithServer(server);

      server.listen(PORT, () => {
        console.log(`🎮 LASTOOR Server running on port ${PORT}`);
        console.log(`📡 WebSocket available at /ws`);
        console.log(`🔗 Webhook endpoint: /webhook/helius`);
      });
    } else {
      // Development: WebSocket on separate port
      initWebSocket(WS_PORT);

      app.listen(PORT, () => {
        console.log(`🎮 LASTOOR Server running on port ${PORT}`);
        console.log(`📡 WebSocket server on port ${WS_PORT}`);
        console.log(`🔗 Webhook endpoint: /webhook/helius`);
      });
    }
  } catch (error) {
    console.error('Failed to start server:', error);
    captureError(error as Error, { context: 'server_startup' });
    process.exit(1);
  }
}

// Global error handlers
process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
  captureError(error, { context: 'uncaughtException' });
  process.exit(1);
});

process.on('unhandledRejection', (reason) => {
  console.error('Unhandled Rejection:', reason);
  captureError(reason as Error, { context: 'unhandledRejection' });
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('Shutting down...');
  stopTimer();
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('Shutting down...');
  stopTimer();
  process.exit(0);
});

start();

import { Telegraf } from 'telegraf';
import { truncateWallet, formatTime, type GameEvent } from '@lastoor/shared';
import { getState, getSecondsRemaining } from '../game/state';
import { getMinimumBuy } from '../game/thresholds';
import { getRecentWinners } from '../db/queries';

// Public site URL shown in announcements. Set FRONTEND_URL to your deployed site;
// defaults to the local dev server.
const SITE_URL = process.env.FRONTEND_URL || 'http://localhost:3000';

let bot: Telegraf | null = null;
let chatId: string | null = null;

/**
 * Initialize Telegram bot
 */
export function initTelegram(): void {
  const token = process.env.TG_BOT_TOKEN;
  chatId = process.env.TG_CHAT_ID || null;

  if (!token) {
    console.warn('TG_BOT_TOKEN not set - Telegram notifications disabled');
    return;
  }

  bot = new Telegraf(token);

  // Bot commands
  bot.command('lastoor', async (ctx) => {
    try {
      const state = getState();
      const secondsRemaining = getSecondsRemaining();
      const minBuy = getMinimumBuy(secondsRemaining);

      ctx.reply(
        `⏱️ LASTOOR Round #${state.roundNumber}\n\n` +
          `Time: ${formatTime(secondsRemaining)}\n` +
          `Jackpot: ${state.jackpot.toFixed(2)} SOL\n` +
          `Leader: ${state.currentLeader ? truncateWallet(state.currentLeader.wallet) : 'None'}\n` +
          `Min Buy: ${minBuy} SOL\n\n` +
          `🔗 ${SITE_URL}`
      );
    } catch (error) {
      ctx.reply('Game not active');
    }
  });

  bot.command('winners', async (ctx) => {
    const winners = await getRecentWinners(10);
    const list = winners
      .map((w, i) => `${i + 1}. ${truncateWallet(w.wallet)} - ${w.amount.toFixed(2)} SOL`)
      .join('\n');

    ctx.reply(`🏆 Recent Winners:\n\n${list || 'No winners yet!'}`);
  });

  bot.command('help', (ctx) => {
    ctx.reply(
      `🎮 LASTOOR Commands\n\n` +
        `/lastoor - Current game status\n` +
        `/winners - Recent winners\n` +
        `/help - Show this message\n\n` +
        `🔗 Play at ${SITE_URL}`
    );
  });

  // Start bot with error handling
  bot.launch().then(() => {
    console.log('Telegram bot started');
  }).catch((error) => {
    // Handle 409 conflict error (another bot instance running)
    if (error?.response?.error_code === 409) {
      console.warn('Telegram bot conflict detected - another instance may be running. Disabling polling.');
      // Don't crash - just disable bot polling
    } else {
      console.error('Telegram bot launch error:', error);
    }
  });

  // Graceful shutdown
  process.once('SIGINT', () => bot?.stop('SIGINT'));
  process.once('SIGTERM', () => bot?.stop('SIGTERM'));
}

// Helper to format leader display
function formatLeader(wallet: string | undefined | null): string {
  if (!wallet || wallet === 'No one') return 'No leader yet';
  return wallet; // Show full wallet address
}

// Message templates
const MESSAGES: Record<string, (e: GameEvent) => string | null> = {
  ROUND_START: (e) =>
    `🚨 ROUND #${e.roundNumber} STARTED\n\n` +
    `⏱ 10:00 on the clock\n` +
    `💰 Jackpot: ${(e.jackpot as number).toFixed(4)} SOL\n` +
    `🎯 Min buy: 1 SOL\n\n` +
    `🔗 ${SITE_URL}`,

  NEW_LEADER: (e) =>
    `👑 NEW LEADER\n\n` +
    `Wallet: ${e.wallet as string}\n` +
    `Buy: ${(e.amount as number).toFixed(4)} SOL\n` +
    `Time left: ${formatTime(e.timeRemaining as number)}\n` +
    `Jackpot: ${(e.jackpot as number).toFixed(4)} SOL`,

  THRESHOLD_CHANGE: (e) => {
    const leader = formatLeader(e.leader as string);
    const messages: Record<number, string> = {
      300: `⚠️ 5 MINUTES LEFT\n\nMin buy now: 2 SOL\nLeader: ${leader}`,
      120: `🔥 2 MINUTES LEFT\n\nMin buy now: 3 SOL\nLeader: ${leader}`,
      60: `🚨 FINAL MINUTE\n\nMin buy now: 4 SOL\nLeader: ${leader}`,
      30: `💀 30 SECONDS\n\nMin buy now: 5 SOL\nLeader: ${leader}`,
    };
    return messages[e.timeRemaining as number] || null;
  },

  COUNTDOWN: (e) => {
    const seconds = e.seconds as number;
    if (seconds === 10) return `⏰ 10 seconds...`;
    if (seconds <= 5) return ['5️⃣', '4️⃣', '3️⃣', '2️⃣', '1️⃣'][5 - seconds];
    return null;
  },

  SNIPE: (e) =>
    `😱 SNIPE!\n\n` +
    `Wallet: ${e.wallet as string}\n` +
    `Buy: ${(e.amount as number).toFixed(4)} SOL\n` +
    `Time left: ${e.secondsLeft}s`,

  WINNER: (e) =>
    `🏆 ROUND #${e.roundNumber} WINNER 🏆\n\n` +
    `Wallet: ${e.wallet as string}\n` +
    `Won: ${(e.amount as number).toFixed(4)} SOL\n\n` +
    `TX: https://solscan.io/tx/${e.txSignature}\n\n` +
    `Next round in 10 seconds...`,

  NO_WINNER: (e) =>
    `Round #${e.roundNumber} ended - no winner\n` +
    `${(e.jackpot as number).toFixed(4)} SOL rolls over`,

  LEADER_SOLD: (e) =>
    `⚠️ LEADER SOLD\n\n` +
    `${e.wallet as string} sold their tokens!\n` +
    `No current leader - anyone can take the lead!`,
};

/**
 * Send message to Telegram
 */
export async function sendTelegram(event: GameEvent): Promise<void> {
  if (!bot || !chatId) return;

  const getMessage = MESSAGES[event.type];
  if (!getMessage) return;

  const message = getMessage(event);
  if (!message) return;

  try {
    await bot.telegram.sendMessage(chatId, message);
  } catch (error) {
    console.error('Telegram send error:', error);
  }
}

import { TwitterApi } from 'twitter-api-v2';
import { truncateWallet, type GameEvent } from '@lastoor/shared';
import { updateWinnerSocial } from '../db/queries';

// Public site URL included in tweets. Set FRONTEND_URL to your deployed site;
// defaults to the local dev server.
const SITE_URL = process.env.FRONTEND_URL || 'http://localhost:3000';

let twitter: TwitterApi | null = null;

/**
 * Initialize Twitter client
 */
export function initTwitter(): void {
  const apiKey = process.env.TWITTER_API_KEY;
  const apiSecret = process.env.TWITTER_API_SECRET;
  const accessToken = process.env.TWITTER_ACCESS_TOKEN;
  const accessSecret = process.env.TWITTER_ACCESS_SECRET;

  if (!apiKey || !apiSecret || !accessToken || !accessSecret) {
    console.warn('Twitter credentials not set - Twitter notifications disabled');
    return;
  }

  twitter = new TwitterApi({
    appKey: apiKey,
    appSecret: apiSecret,
    accessToken,
    accessSecret,
  });

  console.log('Twitter client initialized');
}

/**
 * Send a tweet for winner announcements
 */
export async function sendTweet(event: GameEvent): Promise<string | null> {
  if (!twitter) return null;
  if (event.type !== 'WINNER') return null;

  try {
    const tweet = await twitter.v2.tweet(
      `🏆 LASTOOR WINNER\n\n` +
        `${truncateWallet(event.wallet as string)} just won ${(event.amount as number).toFixed(2)} SOL!\n\n` +
        `Round #${event.roundNumber}\n\n` +
        `💎 https://solscan.io/tx/${event.txSignature}\n\n` +
        `Play now: ${SITE_URL}\n\n` +
        `$LASTOOR`
    );

    const tweetId = tweet.data.id;
    console.log(`Tweet sent: ${tweetId}`);

    // Update winner record with tweet ID
    await updateWinnerSocial(event.roundNumber as number, tweetId);

    return tweetId;
  } catch (error) {
    console.error('Twitter send error:', error);
    return null;
  }
}

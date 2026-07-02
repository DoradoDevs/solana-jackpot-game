import { Router, type Request, type Response } from 'express';
import crypto from 'crypto';
import { processBuy } from '../game/processor';
import { addToJackpot, getState, isInitialized } from '../game/state';
import { addFeeAccumulator, getRoundByNumber } from '../db/queries';

const router = Router();

const LASTOOR_TOKEN_CA = process.env.LASTOOR_TOKEN_CA;
const FEE_WALLET = process.env.FEE_WALLET;
const HELIUS_WEBHOOK_SECRET = process.env.HELIUS_WEBHOOK_SECRET;

// Simple rate limiting
const RATE_LIMIT_WINDOW = 1000; // 1 second
const RATE_LIMIT_MAX = 100; // max requests per window
const requestCounts = new Map<string, { count: number; resetAt: number }>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const record = requestCounts.get(ip);

  if (!record || now > record.resetAt) {
    requestCounts.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW });
    return false;
  }

  record.count++;
  return record.count > RATE_LIMIT_MAX;
}

// Helius Enhanced Transaction Webhook Format
// See: https://docs.helius.dev/webhooks-and-websockets/webhooks
interface HeliusEnhancedTransaction {
  signature: string;
  timestamp: number;
  type: string; // "SWAP", "TRANSFER", etc.
  source: string; // "PUMP_FUN", "RAYDIUM", etc.
  fee: number;
  feePayer: string;
  slot: number;
  nativeTransfers?: Array<{
    fromUserAccount: string;
    toUserAccount: string;
    amount: number; // in lamports
  }>;
  tokenTransfers?: Array<{
    fromUserAccount: string;
    toUserAccount: string;
    fromTokenAccount: string;
    toTokenAccount: string;
    tokenAmount: number;
    mint: string;
  }>;
  accountData?: Array<{
    account: string;
    nativeBalanceChange: number;
    tokenBalanceChanges: Array<{
      mint: string;
      rawTokenAmount: {
        tokenAmount: string;
        decimals: number;
      };
      userAccount: string;
    }>;
  }>;
  description?: string;
  events?: {
    swap?: {
      nativeInput?: { account: string; amount: string };
      nativeOutput?: { account: string; amount: string };
      tokenInputs?: Array<{ mint: string; tokenAmount: number; userAccount: string }>;
      tokenOutputs?: Array<{ mint: string; tokenAmount: number; userAccount: string }>;
    };
  };
}

type HeliusEvent = HeliusEnhancedTransaction;

/**
 * Verify Helius webhook signature
 */
function verifySignature(payload: string, signature: string | undefined): boolean {
  if (!HELIUS_WEBHOOK_SECRET || !signature) {
    // Skip verification if no secret configured (dev mode)
    return true;
  }

  const hmac = crypto.createHmac('sha256', HELIUS_WEBHOOK_SECRET);
  hmac.update(payload);
  const expectedSignature = hmac.digest('hex');

  return crypto.timingSafeEqual(
    Buffer.from(signature),
    Buffer.from(expectedSignature)
  );
}

/**
 * Helius webhook endpoint
 */
router.post('/helius', async (req: Request, res: Response) => {
  try {
    // Rate limiting
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    if (isRateLimited(ip)) {
      res.status(429).json({ error: 'Too many requests' });
      return;
    }

    // Verify webhook signature
    const signature = req.headers['x-helius-signature'] as string | undefined;
    const payload = JSON.stringify(req.body);

    if (!verifySignature(payload, signature)) {
      console.warn('Invalid webhook signature');
      res.status(401).json({ error: 'Invalid signature' });
      return;
    }

    // Check if game is initialized
    if (!isInitialized()) {
      console.warn('Game not initialized - ignoring webhook');
      res.status(200).json({ success: true, message: 'Game not initialized' });
      return;
    }

    const events: HeliusEvent[] = Array.isArray(req.body) ? req.body : [req.body];

    for (const event of events) {
      await processHeliusEvent(event);
    }

    res.status(200).json({ success: true });
  } catch (error) {
    console.error('Webhook error:', error);
    res.status(500).json({ error: 'Internal error' });
  }
});

const LAMPORTS_PER_SOL = 1_000_000_000;

/**
 * Process a single Helius enhanced transaction event
 */
async function processHeliusEvent(event: HeliusEvent): Promise<void> {
  console.log(`Received ${event.type} event: ${event.signature}`);

  // Handle SWAP events (token buys on PumpFun/PumpSwap)
  if (event.type === 'SWAP') {
    await handleSwapEvent(event);
  }

  // Handle TRANSFER events (fee deposits to our wallet)
  if (event.type === 'TRANSFER') {
    await handleTransferEvent(event);
  }
}

/**
 * Handle swap events - detect buys of LASTOOR token
 */
async function handleSwapEvent(event: HeliusEnhancedTransaction): Promise<void> {
  // Debug: Log the full event structure to understand what Helius sends
  console.log('SWAP event data:', JSON.stringify({
    hasEventsSwap: !!event.events?.swap,
    nativeInput: event.events?.swap?.nativeInput,
    tokenOutputs: event.events?.swap?.tokenOutputs?.map(t => ({ mint: t.mint.slice(0, 8), amount: t.tokenAmount })),
    nativeTransfers: event.nativeTransfers?.map(t => ({
      from: t.fromUserAccount?.slice(0, 8),
      to: t.toUserAccount?.slice(0, 8),
      amount: t.amount / LAMPORTS_PER_SOL
    })),
    tokenTransfers: event.tokenTransfers?.map(t => ({ mint: t.mint.slice(0, 8), to: t.toUserAccount?.slice(0, 8) }))
  }, null, 2));

  // Method 1: Check events.swap for structured swap data
  if (event.events?.swap) {
    const swap = event.events.swap;

    // Check if this is a buy (SOL in, token out)
    if (swap.nativeInput && swap.tokenOutputs?.length) {
      const tokenOutput = swap.tokenOutputs.find((t) => t.mint === LASTOOR_TOKEN_CA);
      if (tokenOutput) {
        const solAmount = parseInt(swap.nativeInput.amount) / LAMPORTS_PER_SOL;
        const wallet = swap.nativeInput.account;

        console.log(`SWAP detected: ${wallet.slice(0, 8)}... bought with ${solAmount.toFixed(4)} SOL`);

        await processBuy({
          wallet,
          amount: solAmount,
          txSignature: event.signature,
          timestamp: new Date(event.timestamp * 1000),
        });
        return;
      }
    }
  }

  // Method 2: Check tokenTransfers for our token
  if (event.tokenTransfers?.length) {
    const tokenTransfer = event.tokenTransfers.find((t) => t.mint === LASTOOR_TOKEN_CA);
    if (tokenTransfer) {
      // This is a transfer involving our token - find the corresponding SOL transfer
      const buyer = tokenTransfer.toUserAccount;

      // Find the LARGEST SOL transfer from this buyer (the main swap, not fees)
      const solTransfers = event.nativeTransfers?.filter(
        (t) => t.fromUserAccount === buyer && t.amount > 0
      ) || [];

      const solTransfer = solTransfers.reduce((max, t) =>
        t.amount > (max?.amount || 0) ? t : max,
        solTransfers[0]
      );

      if (solTransfer) {
        const solAmount = solTransfer.amount / LAMPORTS_PER_SOL;

        console.log(`TOKEN BUY detected: ${buyer.slice(0, 8)}... spent ${solAmount.toFixed(4)} SOL`);

        await processBuy({
          wallet: buyer,
          amount: solAmount,
          txSignature: event.signature,
          timestamp: new Date(event.timestamp * 1000),
        });
        return;
      }
    }
  }

  // Method 3: Check accountData for balance changes
  if (event.accountData?.length) {
    for (const account of event.accountData) {
      // Look for accounts that received our token
      const tokenChange = account.tokenBalanceChanges?.find(
        (t) => t.mint === LASTOOR_TOKEN_CA && parseFloat(t.rawTokenAmount.tokenAmount) > 0
      );

      if (tokenChange && account.nativeBalanceChange < 0) {
        // This account spent SOL and received tokens = buyer
        const solAmount = Math.abs(account.nativeBalanceChange) / LAMPORTS_PER_SOL;

        console.log(`ACCOUNT BUY detected: ${account.account.slice(0, 8)}... spent ${solAmount.toFixed(4)} SOL`);

        await processBuy({
          wallet: account.account,
          amount: solAmount,
          txSignature: event.signature,
          timestamp: new Date(event.timestamp * 1000),
        });
        return;
      }
    }
  }
}

/**
 * Handle transfer events - detect fee deposits to our wallet
 */
async function handleTransferEvent(event: HeliusEnhancedTransaction): Promise<void> {
  // Check native transfers for SOL deposits to our fee wallet
  if (event.nativeTransfers?.length) {
    for (const transfer of event.nativeTransfers) {
      if (transfer.toUserAccount === FEE_WALLET && transfer.amount > 0) {
        const solAmount = transfer.amount / LAMPORTS_PER_SOL;

        console.log(`FEE DEPOSIT: ${solAmount.toFixed(4)} SOL to fee wallet`);

        // Add to current round jackpot
        const state = getState();
        addToJackpot(solAmount);

        // Record in database
        const round = await getRoundByNumber(state.roundNumber);
        if (round) {
          await addFeeAccumulator(round.id, solAmount, event.signature);
        }
        return;
      }
    }
  }
}

/**
 * Health check endpoint for webhook
 */
router.get('/helius/health', (_req: Request, res: Response) => {
  res.json({
    status: 'ok',
    tokenCA: LASTOOR_TOKEN_CA ? 'configured' : 'not configured',
    feeWallet: FEE_WALLET ? 'configured' : 'not configured',
  });
});

export default router;

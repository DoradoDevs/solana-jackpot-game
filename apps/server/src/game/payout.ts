import {
  Connection,
  Keypair,
  LAMPORTS_PER_SOL,
  PublicKey,
  SystemProgram,
  Transaction,
  VersionedTransaction,
  sendAndConfirmTransaction,
} from '@solana/web3.js';
// Note: We use getParsedTokenAccountsByOwner instead of getAssociatedTokenAddress
// because DEXes like PumpSwap may use non-standard token accounts
import bs58 from 'bs58';
import { WINNER_PERCENTAGE, TEAM_PERCENTAGE } from '@lastoor/shared';
import { saveWinner } from '../db/queries';

// Solana connection - use Helius RPC for better reliability
const connection = new Connection(
  process.env.SOLANA_RPC_URL || 'https://api.mainnet-beta.solana.com',
  'confirmed'
);

// Fee wallet keypair for sending payouts
let feeWalletKeypair: Keypair | null = null;
let treasuryWallet: PublicKey | null = null;

/**
 * Initialize the payout wallets from environment
 */
export function initPayoutWallet(): void {
  // Initialize fee wallet (the one that receives PumpSwap creator fees)
  const privateKey = process.env.FEE_WALLET_PRIVATE_KEY;
  if (!privateKey) {
    console.warn('FEE_WALLET_PRIVATE_KEY not set - payouts will be disabled');
    return;
  }

  try {
    const secretKey = bs58.decode(privateKey);
    feeWalletKeypair = Keypair.fromSecretKey(secretKey);
    console.log(`Fee wallet initialized: ${feeWalletKeypair.publicKey.toBase58()}`);
  } catch (error) {
    console.error('Failed to initialize fee wallet:', error);
    return;
  }

  // Initialize treasury wallet (receives 10% of each jackpot)
  const treasuryAddress = process.env.TREASURY_WALLET;
  if (!treasuryAddress) {
    console.warn('TREASURY_WALLET not set - team fees will stay in fee wallet');
  } else {
    try {
      treasuryWallet = new PublicKey(treasuryAddress);
      console.log(`Treasury wallet set: ${treasuryAddress}`);
    } catch (error) {
      console.error('Invalid TREASURY_WALLET address:', error);
    }
  }
}

// Minimum balance to keep in fee wallet for rent-exemption + future tx fees
const MIN_RENT_BALANCE_LAMPORTS = 1_000_000; // 0.001 SOL - covers rent + a few tx fees

/**
 * Process winner payout (90% to winner) and team fee (10% to treasury)
 * Both transfers happen in a single atomic transaction
 * Returns the payout transaction signature
 */
export async function processWinnerPayout(
  winnerWallet: string,
  jackpotAmount: number,
  roundNumber: number,
  buyAmount: number
): Promise<string | null> {
  const winnerAmount = jackpotAmount * WINNER_PERCENTAGE; // 90%
  const teamAmount = jackpotAmount * TEAM_PERCENTAGE; // 10%

  console.log(`Processing payout for Round #${roundNumber}:`);
  console.log(`  Winner (90%): ${winnerAmount.toFixed(4)} SOL to ${winnerWallet}`);
  console.log(`  Team (10%): ${teamAmount.toFixed(4)} SOL to treasury`);

  if (!feeWalletKeypair) {
    console.warn('Payout wallet not initialized - skipping payout');
    await saveWinner(roundNumber, winnerWallet, winnerAmount, buyAmount, 'PAYOUT_DISABLED');
    return null;
  }

  try {
    // Get actual balance and calculate what we can send
    const actualBalance = await connection.getBalance(feeWalletKeypair.publicKey);
    const availableLamports = actualBalance - MIN_RENT_BALANCE_LAMPORTS;

    if (availableLamports <= 0) {
      console.error(`Insufficient balance for payout. Balance: ${actualBalance} lamports, need at least ${MIN_RENT_BALANCE_LAMPORTS} for rent`);
      await saveWinner(roundNumber, winnerWallet, winnerAmount, buyAmount, 'INSUFFICIENT_BALANCE');
      return null;
    }

    const winnerPubkey = new PublicKey(winnerWallet);

    // Calculate lamports based on percentages, but cap to available balance
    let winnerLamports = Math.floor(winnerAmount * LAMPORTS_PER_SOL);
    let teamLamports = Math.floor(teamAmount * LAMPORTS_PER_SOL);
    const totalNeeded = winnerLamports + teamLamports;

    // If we don't have enough, scale down proportionally
    if (totalNeeded > availableLamports) {
      const scale = availableLamports / totalNeeded;
      winnerLamports = Math.floor(winnerLamports * scale);
      teamLamports = Math.floor(teamLamports * scale);
      console.log(`  Scaled payout to available balance: ${(availableLamports / LAMPORTS_PER_SOL).toFixed(4)} SOL available`);
    }

    console.log(`  Actual payout: ${(winnerLamports / LAMPORTS_PER_SOL).toFixed(4)} SOL to winner, ${(teamLamports / LAMPORTS_PER_SOL).toFixed(4)} SOL to treasury`);

    // Create transaction with both transfers
    const transaction = new Transaction();

    // 1. Send 90% to winner
    transaction.add(
      SystemProgram.transfer({
        fromPubkey: feeWalletKeypair.publicKey,
        toPubkey: winnerPubkey,
        lamports: winnerLamports,
      })
    );

    // 2. Send 10% to treasury (if configured and different from fee wallet)
    if (treasuryWallet && !treasuryWallet.equals(feeWalletKeypair.publicKey)) {
      transaction.add(
        SystemProgram.transfer({
          fromPubkey: feeWalletKeypair.publicKey,
          toPubkey: treasuryWallet,
          lamports: teamLamports,
        })
      );
      console.log(`  Treasury transfer added: ${teamAmount.toFixed(4)} SOL`);
    } else {
      console.log(`  Treasury = Fee wallet, skipping internal transfer`);
    }

    // Get recent blockhash
    const { blockhash } = await connection.getLatestBlockhash();
    transaction.recentBlockhash = blockhash;
    transaction.feePayer = feeWalletKeypair.publicKey;

    // Send and confirm transaction
    const signature = await sendAndConfirmTransaction(
      connection,
      transaction,
      [feeWalletKeypair],
      {
        commitment: 'confirmed',
        maxRetries: 3,
      }
    );

    console.log(`Payout successful: ${signature}`);
    console.log(`  View: https://solscan.io/tx/${signature}`);

    // Save winner record
    await saveWinner(roundNumber, winnerWallet, winnerAmount, buyAmount, signature);

    return signature;
  } catch (error) {
    console.error('Payout failed:', error);

    // Save winner record with error
    await saveWinner(
      roundNumber,
      winnerWallet,
      winnerAmount,
      buyAmount,
      `PAYOUT_FAILED: ${(error as Error).message}`
    );

    return null;
  }
}

/**
 * Get current balance of fee wallet
 */
export async function getFeeWalletBalance(): Promise<number> {
  if (!feeWalletKeypair) return 0;

  try {
    const balance = await connection.getBalance(feeWalletKeypair.publicKey);
    return balance / LAMPORTS_PER_SOL;
  } catch (error) {
    console.error('Failed to get fee wallet balance:', error);
    return 0;
  }
}

/**
 * Check if we have enough balance for a payout
 */
export async function canProcessPayout(amount: number): Promise<boolean> {
  const balance = await getFeeWalletBalance();
  const requiredAmount = amount * (WINNER_PERCENTAGE + TEAM_PERCENTAGE);

  // Need enough for payout + rent reserve + tx fee buffer
  const minRequired = requiredAmount + (MIN_RENT_BALANCE_LAMPORTS / LAMPORTS_PER_SOL) + 0.001;
  return balance >= minRequired;
}

/**
 * Check if a wallet holds any of the LASTOOR token
 * Returns true if they hold tokens, false if they sold
 *
 * Note: We check ALL token accounts for this wallet, not just the standard ATA,
 * because DEXes like PumpSwap may use non-standard token accounts.
 */
export async function checkWalletHoldsToken(walletAddress: string): Promise<boolean> {
  const tokenMint = process.env.LASTOOR_TOKEN_CA;
  if (!tokenMint) {
    console.warn('LASTOOR_TOKEN_CA not set - cannot check token holdings');
    return true; // Assume they hold if we can't check
  }

  try {
    const walletPubkey = new PublicKey(walletAddress);
    const mintPubkey = new PublicKey(tokenMint);

    // Get ALL token accounts for this wallet that hold this mint
    // This catches tokens in non-standard accounts (like those created by PumpSwap)
    const tokenAccounts = await connection.getParsedTokenAccountsByOwner(walletPubkey, {
      mint: mintPubkey,
    });

    // Sum up balance across all token accounts
    let totalBalance = 0;
    for (const { account } of tokenAccounts.value) {
      const parsedInfo = account.data.parsed?.info;
      if (parsedInfo?.tokenAmount?.uiAmount) {
        totalBalance += parsedInfo.tokenAmount.uiAmount;
      }
    }

    const holdsTokens = totalBalance > 0;
    console.log(`Token balance check for ${walletAddress.slice(0, 8)}...: ${holdsTokens ? `holds ${totalBalance} tokens` : 'no tokens'} (${tokenAccounts.value.length} accounts)`);
    return holdsTokens;
  } catch (error) {
    // On any error, assume they hold tokens (don't wrongly remove leader)
    console.error(`Error checking token balance for ${walletAddress.slice(0, 8)}...:`, error);
    return true;
  }
}

/**
 * Claim accumulated PumpFun/PumpSwap creator fees
 * Uses the PumpPortal API to build and execute the collect_creator_fee transaction
 * Returns the transaction signature if successful, null otherwise
 */
export async function claimCreatorFees(): Promise<string | null> {
  if (!feeWalletKeypair) {
    console.warn('Fee wallet not initialized - cannot claim creator fees');
    return null;
  }

  const publicKey = feeWalletKeypair.publicKey.toBase58();

  try {
    // Call PumpPortal API to build the collect_creator_fee transaction
    const response = await fetch('https://pumpportal.fun/api/trade-local', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        publicKey,
        action: 'collectCreatorFee',
        priorityFee: 0.00001, // Small priority fee for faster confirmation
      }),
    });

    if (response.status !== 200) {
      const errorText = await response.text();
      // "No fees to collect" is not an error, just means vault is empty
      if (errorText.includes('no fees') || errorText.includes('No fees')) {
        console.log('No creator fees available to claim');
        return null;
      }
      console.error('PumpPortal API error:', response.status, errorText);
      return null;
    }

    // Deserialize the transaction
    const data = await response.arrayBuffer();
    const tx = VersionedTransaction.deserialize(new Uint8Array(data));

    // Sign with our fee wallet
    tx.sign([feeWalletKeypair]);

    // Send the transaction
    const signature = await connection.sendTransaction(tx, {
      maxRetries: 3,
    });

    // Wait for confirmation
    await connection.confirmTransaction(signature, 'confirmed');

    console.log(`Creator fees claimed successfully: ${signature}`);
    console.log(`  View: https://solscan.io/tx/${signature}`);

    return signature;
  } catch (error) {
    // Don't spam logs for expected "no fees" errors
    const errorMsg = (error as Error).message || '';
    if (errorMsg.includes('no fees') || errorMsg.includes('No fees') || errorMsg.includes('insufficient')) {
      console.log('No creator fees available to claim');
      return null;
    }
    console.error('Failed to claim creator fees:', error);
    return null;
  }
}

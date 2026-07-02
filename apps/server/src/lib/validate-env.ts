/**
 * Validate required environment variables for production
 * Call this on server startup to fail fast if config is missing
 */
export function validateEnvironment(): { valid: boolean; errors: string[]; warnings: string[] } {
  const errors: string[] = [];
  const warnings: string[] = [];

  // === CRITICAL - Server won't function without these ===

  if (!process.env.DATABASE_URL) {
    errors.push('DATABASE_URL is required');
  }

  if (!process.env.LASTOOR_TOKEN_CA) {
    errors.push('LASTOOR_TOKEN_CA is required - set this to your token contract address');
  }

  if (!process.env.FEE_WALLET) {
    errors.push('FEE_WALLET is required - this wallet receives PumpSwap creator fees');
  }

  if (!process.env.FEE_WALLET_PRIVATE_KEY) {
    errors.push('FEE_WALLET_PRIVATE_KEY is required - needed to send payouts');
  }

  // === IMPORTANT - Features won't work without these ===

  if (!process.env.HELIUS_API_KEY) {
    warnings.push('HELIUS_API_KEY not set - using public RPC (may be rate limited)');
  }

  if (!process.env.TREASURY_WALLET) {
    warnings.push('TREASURY_WALLET not set - 10% team fees will stay in fee wallet');
  }

  if (!process.env.TG_BOT_TOKEN) {
    warnings.push('TG_BOT_TOKEN not set - Telegram notifications disabled');
  }

  if (!process.env.TWITTER_API_KEY) {
    warnings.push('Twitter credentials not set - Twitter announcements disabled');
  }

  if (!process.env.HELIUS_WEBHOOK_SECRET) {
    warnings.push('HELIUS_WEBHOOK_SECRET not set - webhook signature verification disabled (insecure!)');
  }

  // === OPTIONAL ===

  if (!process.env.SENTRY_DSN) {
    warnings.push('SENTRY_DSN not set - error tracking disabled');
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}

/**
 * Print environment validation results
 */
export function printEnvValidation(): boolean {
  const { valid, errors, warnings } = validateEnvironment();

  console.log('\n========================================');
  console.log('  LASTOOR Environment Check');
  console.log('========================================\n');

  if (errors.length > 0) {
    console.log('❌ ERRORS (must fix before launch):');
    errors.forEach((e) => console.log(`   • ${e}`));
    console.log('');
  }

  if (warnings.length > 0) {
    console.log('⚠️  WARNINGS (optional but recommended):');
    warnings.forEach((w) => console.log(`   • ${w}`));
    console.log('');
  }

  if (valid && warnings.length === 0) {
    console.log('✅ All environment variables configured correctly!\n');
  } else if (valid) {
    console.log('✅ Required variables set, but check warnings above.\n');
  } else {
    console.log('❌ Fix the errors above before launching!\n');
  }

  console.log('========================================\n');

  return valid;
}

/**
 * Fail startup if required env vars missing (production only)
 */
export function requireValidEnvironment(): void {
  const isProduction = process.env.NODE_ENV === 'production';
  const valid = printEnvValidation();

  if (!valid && isProduction) {
    console.error('Refusing to start in production with missing configuration.');
    process.exit(1);
  }

  if (!valid) {
    console.warn('Starting in development mode with incomplete configuration...\n');
  }
}

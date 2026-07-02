import { test, expect } from '@playwright/test';

test.describe('Home Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('has correct title', async ({ page }) => {
    await expect(page).toHaveTitle(/LASTOOR/);
  });

  test('displays LASTOOR header', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'LASTOOR' }).or(page.locator('h1:has-text("LASTOOR")'))).toBeVisible();
  });

  test('shows timer component', async ({ page }) => {
    await expect(page.getByText('Time Remaining')).toBeVisible();
  });

  test('shows jackpot component', async ({ page }) => {
    await expect(page.getByText('Jackpot')).toBeVisible();
    await expect(page.getByText(/SOL/)).toBeVisible();
  });

  test('shows current leader component', async ({ page }) => {
    await expect(page.getByText('Current Leader')).toBeVisible();
  });

  test('shows minimum buy threshold', async ({ page }) => {
    await expect(page.getByText('Minimum Buy to Lead')).toBeVisible();
  });

  test('shows buy button', async ({ page }) => {
    await expect(page.getByRole('link', { name: /Buy on PumpSwap/i })).toBeVisible();
  });

  test('shows how to play section', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'How to Play' })).toBeVisible();
  });

  test('shows threshold table', async ({ page }) => {
    await expect(page.getByText('Minimum Buy Thresholds')).toBeVisible();
    await expect(page.getByText('10:00 - 5:00')).toBeVisible();
    await expect(page.getByText('1 SOL').first()).toBeVisible();
  });

  test('navigation links work', async ({ page }) => {
    await expect(page.getByRole('link', { name: 'Game' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Winners' })).toBeVisible();
  });

  test('buy button links to PumpSwap', async ({ page }) => {
    const buyButton = page.getByRole('link', { name: /Buy on PumpSwap/i });
    await expect(buyButton).toHaveAttribute('target', '_blank');
  });
});

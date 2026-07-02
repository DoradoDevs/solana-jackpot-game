import { test, expect } from '@playwright/test';

test.describe('Responsive Design', () => {
  test('mobile layout renders correctly', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/');

    // Core elements should be visible
    await expect(page.getByText('Time Remaining')).toBeVisible();
    await expect(page.getByText('Jackpot')).toBeVisible();
    await expect(page.getByRole('link', { name: /Buy on PumpSwap/i })).toBeVisible();
  });

  test('tablet layout renders correctly', async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto('/');

    await expect(page.getByText('Time Remaining')).toBeVisible();
    await expect(page.getByText('How to Play')).toBeVisible();
  });

  test('desktop layout renders correctly', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');

    await expect(page.getByText('Time Remaining')).toBeVisible();
    await expect(page.getByText('Live Buy Feed')).toBeVisible();
    await expect(page.getByText('Recent Winners')).toBeVisible();
  });
});

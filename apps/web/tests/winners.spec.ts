import { test, expect } from '@playwright/test';

test.describe('Winners Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/winners');
  });

  test('has correct title', async ({ page }) => {
    await expect(page).toHaveTitle(/LASTOOR/);
  });

  test('displays winners hall of fame heading', async ({ page }) => {
    await expect(page.getByRole('heading', { name: /Winners Hall of Fame/i })).toBeVisible();
  });

  test('shows stats section', async ({ page }) => {
    await expect(page.getByText('Total Winners')).toBeVisible();
    await expect(page.getByText('Total Paid Out')).toBeVisible();
    await expect(page.getByText('Largest Win')).toBeVisible();
  });

  test('has navigation back to game', async ({ page }) => {
    await expect(page.getByRole('link', { name: 'Game' })).toBeVisible();
  });

  test('can navigate back to home', async ({ page }) => {
    await page.getByRole('link', { name: 'Game' }).click();
    await expect(page).toHaveURL('/');
  });
});

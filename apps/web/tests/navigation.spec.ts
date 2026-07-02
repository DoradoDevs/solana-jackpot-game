import { test, expect } from '@playwright/test';

test.describe('Navigation', () => {
  test('can navigate from home to winners', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'Winners' }).click();
    await expect(page).toHaveURL('/winners');
  });

  test('can navigate from winners to home', async ({ page }) => {
    await page.goto('/winners');
    await page.getByRole('link', { name: 'Game' }).click();
    await expect(page).toHaveURL('/');
  });

  test('logo links to home', async ({ page }) => {
    await page.goto('/winners');
    await page.getByText('LASTOOR').first().click();
    // Should stay on or go to home
  });

  test('footer links are present', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('link', { name: 'Twitter' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Telegram' })).toBeVisible();
  });

  test('external links open in new tab', async ({ page }) => {
    await page.goto('/');
    const twitterLink = page.getByRole('link', { name: 'Twitter' });
    await expect(twitterLink).toHaveAttribute('target', '_blank');
    await expect(twitterLink).toHaveAttribute('rel', /noopener/);
  });
});

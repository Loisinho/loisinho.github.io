import { expect, test } from '@playwright/test';

// See here how to get started:
// https://playwright.dev/docs/intro
test('renders the shared app shell at the root url for a Spanish browser locale', async ({
  browser
}) => {
  const context = await browser.newContext({ locale: 'es-MX' });
  const page = await context.newPage();

  await page.goto('/');

  await expect(page).toHaveURL(/\/es$/);
  await expect(page.getByRole('banner')).toBeVisible();
  await expect(page.getByRole('main')).toBeVisible();
  await expect(page.getByRole('main')).toHaveCount(1);
  await expect(page.getByRole('contentinfo')).toBeVisible();

  await context.close();
});

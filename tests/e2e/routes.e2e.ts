import { expect, test } from '@playwright/test';

test('shows localized placeholder pages and project details', async ({ page }) => {
  await page.goto('/es/experience');
  await expect(page.getByRole('heading', { name: 'Experiencia' })).toBeVisible();

  await page.goto('/en/contact');
  await expect(page.getByRole('heading', { name: 'Contact' })).toBeVisible();

  await page.goto('/en/projects/example-project');
  await expect(page.getByRole('heading', { name: 'Project details' })).toBeVisible();
  await expect(page.getByText('example-project')).toBeVisible();
});

test('shows a localized not-found page with a locale-aware home link', async ({ page }) => {
  await page.goto('/en/unknown-page');
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
  await page.getByRole('link', { name: 'Return home' }).click();
  await expect(page).toHaveURL(/\/en$/);

  await page.goto('/es/unknown-page');
  await expect(page.getByRole('heading', { name: 'Página no encontrada' })).toBeVisible();
  await page.getByRole('link', { name: 'Volver al inicio' }).click();
  await expect(page).toHaveURL(/\/es$/);
});

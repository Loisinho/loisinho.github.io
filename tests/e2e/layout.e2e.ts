import { expect, test } from '@playwright/test';

test('renders the localized layout and preserves the current section when switching languages', async ({
  page
}) => {
  await page.goto('/es/skills');

  await expect(page.getByRole('navigation', { name: 'Navegación principal' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Experiencia' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Inicio' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Inicio' })).toHaveAttribute('href', '/es');
  await expect(page.getByRole('main')).toBeVisible();
  await expect(page.getByRole('main')).toHaveCount(1);

  const viewportWidth = page.viewportSize()?.width ?? 0;
  const mainWidth = await page
    .getByRole('main')
    .evaluate((main) => main.getBoundingClientRect().width);
  const navigationContainerWidth = await page
    .getByRole('navigation', { name: 'Navegación principal' })
    .evaluate((navigation) => navigation.parentElement?.getBoundingClientRect().width ?? 0);
  const footerContainerWidth = await page.getByRole('contentinfo').evaluate((footer) => {
    const content = footer.firstElementChild;

    if (!content) {
      throw new Error('Footer content container was not rendered');
    }

    return content.getBoundingClientRect().width;
  });

  expect(mainWidth).toBe(viewportWidth);
  expect(navigationContainerWidth).toBe(viewportWidth);
  expect(footerContainerWidth).toBe(viewportWidth);
  await expect(page.getByRole('contentinfo')).toContainText(
    `© ${new Date().getFullYear()} Diego Lois`
  );

  await expect(page.getByRole('link', { name: 'Volver arriba' })).toBeVisible();
  await page.getByRole('link', { name: 'Volver arriba' }).click();
  await expect(page).toHaveURL(/\/es\/skills#app-layout$/);

  await page.getByRole('link', { name: 'Cambiar idioma a inglés' }).click();

  await expect(page).toHaveURL(/\/en\/skills#app-layout$/);
  await expect(page.getByRole('navigation', { name: 'Main navigation' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Experience' })).toBeVisible();
  await expect(page.getByRole('contentinfo')).toContainText('Diego Lois');
});

test('avoids horizontal overflow at narrow mobile widths', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/es/skills');

  await expect(page.getByRole('navigation', { name: 'Navegación principal' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Cambiar idioma a inglés' })).toBeVisible();

  const hasHorizontalOverflow = await page.evaluate(
    'document.documentElement.scrollWidth > document.documentElement.clientWidth'
  );
  expect(hasHorizontalOverflow).toBe(false);
});

test('toggles and persists the theme preference', async ({ page }) => {
  await page.goto('/es');

  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.getByRole('button', { name: 'Cambiar al tema oscuro' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.getByRole('button', { name: 'Cambiar al tema claro' })).toHaveAttribute(
    'aria-pressed',
    'true'
  );

  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

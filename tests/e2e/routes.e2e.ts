import { expect, test } from '@playwright/test';

test('shows service-backed portfolio content in both languages', async ({ page }) => {
  await page.goto('/es');
  await expect(page.getByRole('heading', { name: 'Diego Lois Espasandín' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Proyectos destacados' })).toBeVisible();

  await page.goto('/es/experience');
  await expect(page.getByRole('heading', { name: 'Experiencia' })).toBeVisible();
  await expect(page.getByText('Lead Full Stack Developer · Plexus Tech')).toBeVisible();

  await page.goto('/en/skills');
  await expect(page.getByRole('heading', { name: 'Skills' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Frontend' })).toBeVisible();

  await page.goto('/es/projects');
  await expect(page.getByRole('heading', { name: 'Proyectos' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'NextBPM' })).toBeVisible();

  await page.goto('/en/projects/obsidian');
  await expect(page.getByRole('heading', { name: 'Project details' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Obsidian' })).toBeVisible();

  await page.goto('/en/contact');
  await expect(page.getByRole('heading', { name: 'Contact' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Send an email' })).toHaveAttribute(
    'href',
    'mailto:diegolois96@gmail.com'
  );
});

test('shows a localized not-found page for an unknown project slug', async ({ page }) => {
  await page.goto('/en/projects/unknown-project');
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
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

test('opens the playground directly in both locales without adding a navigation link', async ({
  page
}) => {
  const localizedPlaygrounds = [
    {
      path: '/es/playground',
      title: 'Zona de pruebas',
      navigationLabel: 'Navegación principal'
    },
    {
      path: '/en/playground',
      title: 'Playground',
      navigationLabel: 'Main navigation'
    }
  ];

  for (const { path, title, navigationLabel } of localizedPlaygrounds) {
    await page.goto(path);
    await expect(page.getByRole('heading', { name: title })).toBeVisible();
    await expect(
      page.getByRole('navigation', { name: navigationLabel }).getByRole('link', { name: title })
    ).toHaveCount(0);
  }
});

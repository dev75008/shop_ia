import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('accueil sans violation axe WCAG A/AA', async ({ page }) => {
  await page.goto('./');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();

  expect(results.violations).toEqual([]);
});

test('panier ouvert sans violation axe WCAG A/AA', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('button', { name: 'Ajouter Gradin Lueur au panier' }).click();
  await page.getByRole('button', { name: 'Panier, 1 article' }).click();
  await expect(page.getByRole('dialog', { name: 'Votre panier' })).toBeVisible();

  const results = await new AxeBuilder({ page })
    .include('dialog[open]')
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();

  expect(results.violations).toEqual([]);
});

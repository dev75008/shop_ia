import { expect, test } from '@playwright/test';

test.describe('Ritournelle & Rivet — parcours de démonstration', () => {
  test('catalogue, recherche, ajout, panier, rechargement et commande simulée', async ({ page }) => {
    const consoleErrors: string[] = [];
    page.on('console', (message) => {
      if (message.type() === 'error') consoleErrors.push(message.text());
    });
    page.on('pageerror', (error) => consoleErrors.push(error.message));

    await page.goto('./');
    await expect(page).toHaveTitle(/Ritournelle & Rivet/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('L’utile, en ritournelle');
    await expect(page.getByText(/Démonstration — boutique fictive/i)).toBeVisible();
    await expect(page.getByRole('article')).toHaveCount(12);

    await page.getByRole('searchbox', { name: /Rechercher un objet/i }).fill('plio');
    await expect(page.getByRole('article')).toHaveCount(1);
    await expect(page.getByRole('heading', { level: 3, name: 'Chevalet Plio' })).toBeVisible();

    await page.getByRole('searchbox', { name: /Rechercher un objet/i }).fill('');
    await page.getByRole('button', { name: 'Cuisine' }).click();
    await expect(page.getByRole('article')).toHaveCount(3);
    await page.getByRole('button', { name: 'Tous les rayons' }).click();
    await expect(page.getByRole('article')).toHaveCount(12);

    await page.getByRole('button', { name: 'Voir Gradin Lueur en détail' }).click();
    await expect(page.getByRole('dialog', { name: /Gradin Lueur/ })).toBeVisible();
    await page.getByRole('dialog', { name: /Gradin Lueur/ }).getByRole('button', { name: 'Fermer l’aperçu' }).click();

    await page.getByRole('button', { name: 'Ajouter Gradin Lueur au panier' }).click();
    await expect(page.getByRole('button', { name: 'Panier, 1 article' })).toBeVisible();
    await page.getByRole('button', { name: 'Panier, 1 article' }).click();

    const cart = page.getByRole('dialog', { name: 'Votre panier' });
    await expect(cart.getByText('Gradin Lueur')).toBeVisible();
    await cart.getByRole('button', { name: 'Augmenter la quantité de Gradin Lueur' }).click();
    await expect(cart.getByTestId('cart-subtotal')).toContainText(/17,80/);
    await cart.getByRole('button', { name: 'Fermer le panier' }).click();
    await expect(page.getByRole('button', { name: 'Panier, 2 articles' })).toBeVisible();

    await page.reload();
    await expect(page.getByRole('button', { name: 'Panier, 2 articles' })).toBeVisible();
    await page.getByRole('button', { name: 'Panier, 2 articles' }).click();
    await page
      .getByRole('dialog', { name: 'Votre panier' })
      .getByRole('button', { name: 'Passer au comptoir' })
      .click();

    const checkout = page.getByRole('dialog', { name: 'Le comptoir — simulation' });
    await expect(checkout.getByText(/Aucun paiement ne sera demandé/i)).toBeVisible();
    await checkout.getByRole('button', { name: 'Confirmer la simulation' }).click();

    const confirmation = page.getByRole('dialog', { name: 'Simulation enregistrée' });
    await expect(confirmation.getByText(/Aucune commande réelle n’a été passée/i)).toBeVisible();
    await expect(confirmation.getByText(/RR-DEMO-/)).toBeVisible();
    await confirmation.getByRole('button', { name: 'Fermer la confirmation' }).click();
    await expect(page.getByRole('button', { name: 'Panier, 0 article' })).toBeVisible();
    expect(consoleErrors).toEqual([]);
  });

  test('mobile 390 px : pas de débordement horizontal et panier utilisable', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('./');

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(1);

    await page.getByRole('button', { name: 'Ajouter Range-fils Galet au panier' }).click();
    await page.getByRole('button', { name: 'Panier, 1 article' }).click();
    const cart = page.getByRole('dialog', { name: 'Votre panier' });
    await expect(cart).toBeVisible();
    const box = await cart.boundingBox();
    expect(box?.width ?? 0).toBeLessThanOrEqual(390);
    await cart.getByRole('button', { name: 'Fermer le panier' }).click();

    const overflowAfter = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflowAfter).toBeLessThanOrEqual(1);
  });
});

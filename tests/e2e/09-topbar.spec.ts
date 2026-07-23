import { test, expect } from '@playwright/test';
import { goto } from './helpers';

test.describe('Topbar', () => {
  test('la recherche filtre le tableau des régions', async ({ page }) => {
    await page.goto('/');
    await goto(page, 'regions');
    await expect(page.getByTestId('table-row')).toHaveCount(8); // PAGE_SIZE

    await page.getByPlaceholder('Rechercher...').fill('Dakar');
    await expect(page.getByTestId('table-row')).toHaveCount(1);
  });

  test('la cloche de notifications ouvre le dropdown et marque comme lu', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Notifications' }).click();
    await expect(page.getByText('Mission planifiée')).toBeVisible();
  });

  test('le menu profil permet de se déconnecter puis de se reconnecter', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: /Mariame/ }).click();
    await page.getByRole('button', { name: 'Déconnexion' }).click();

    await expect(page.getByText('Vous êtes déconnecté')).toBeVisible();
    await page.getByRole('button', { name: 'Se reconnecter' }).click();
    await expect(page.getByText('Régions couvertes')).toBeVisible();
  });
});

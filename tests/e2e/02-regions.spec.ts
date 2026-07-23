import { test, expect } from '@playwright/test';
import { goto, closeSuccessPanel, confirmDeleteWithReason, deleteDialogButton, tableRow } from './helpers';

test.describe('Régions', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await goto(page, 'regions');
  });

  test('affiche la liste et ouvre le détail', async ({ page }) => {
    await expect(page.getByText('Dakar').first()).toBeVisible();

    await tableRow(page, 'Dakar').getByRole('button', { name: 'Détails' }).click();
    await expect(page.getByText('Digitalisation')).toBeVisible();
    await page.getByRole('button', { name: '← Retour aux régions' }).click();
  });

  test('ouvre la vue globale dédiée avec la carte', async ({ page }) => {
    await page.getByRole('button', { name: /Vue globale/ }).click();
    await expect(page.getByText('Répartition nationale')).toBeVisible();
    await expect(page.locator('.leaflet-container')).toBeVisible();
    await page.getByRole('button', { name: '← Retour aux régions' }).click();
    await expect(page.getByText('Répartition nationale')).toHaveCount(0);
  });

  test('crée puis supprime une région (motif obligatoire)', async ({ page }) => {
    const name = `RegionTest-${Date.now()}`;

    await page.getByRole('button', { name: '+ Nouveau' }).click();
    await page.getByLabel('Nom de la région').fill(name);
    await page.getByLabel('Code').fill('RG-TEST');
    await page.getByRole('button', { name: 'Créer' }).click();
    await expect(page.getByText(`Région ${name} créée avec succès`)).toBeVisible();
    await closeSuccessPanel(page);

    await page.getByPlaceholder('Rechercher...').fill(name);
    await tableRow(page, name).getByRole('button', { name: 'Supprimer' }).click();

    await expect(deleteDialogButton(page)).toBeDisabled();
    await confirmDeleteWithReason(page);
    await expect(page.getByText(name)).toHaveCount(0);
  });
});

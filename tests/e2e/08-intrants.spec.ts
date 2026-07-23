import { test, expect } from '@playwright/test';
import { goto, closeSuccessPanel, confirmDeleteWithReason, deleteDialogButton, tableRow } from './helpers';

test.describe('Intrants', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await goto(page, 'intrants');
  });

  test('le tableau ne montre plus la colonne Code variété', async ({ page }) => {
    await expect(page.getByText('Code variété')).toHaveCount(0);
  });

  test('crée puis supprime un intrant', async ({ page }) => {
    const variete = `VarieteTest${Date.now()}`;

    await page.getByRole('button', { name: '+ Nouveau' }).click();
    await page.getByLabel('Catégorie').fill('Catégorie test');
    await page.getByLabel('Variété', { exact: true }).fill(variete);
    await page.getByRole('button', { name: 'Créer' }).click();
    await expect(page.getByText(/créé avec succès/)).toBeVisible();
    await closeSuccessPanel(page);

    await page.getByPlaceholder('Rechercher...').fill(variete);
    await tableRow(page, variete).getByRole('button', { name: 'Supprimer' }).click();
    await expect(deleteDialogButton(page)).toBeDisabled();
    await confirmDeleteWithReason(page);
    await expect(tableRow(page, variete)).toHaveCount(0);
  });
});

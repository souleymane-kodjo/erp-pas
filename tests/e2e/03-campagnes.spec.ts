import { test, expect } from '@playwright/test';
import { goto, closeSuccessPanel, confirmDeleteWithReason, deleteDialogButton, tableRow } from './helpers';

test.describe('Campagnes', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await goto(page, 'campagnes');
  });

  test('crée, consulte le détail puis supprime une campagne', async ({ page }) => {
    await page.getByRole('button', { name: '+ Nouveau' }).click();
    await page.getByLabel('Région').selectOption('Dakar');
    await page.getByLabel('Type').selectOption('Hivernale');
    await page.getByLabel('Année').fill('2099');
    await page.getByLabel('Début (jj/mm/aaaa)').fill('01/06/2099');
    await page.getByLabel('Fin (jj/mm/aaaa)').fill('30/10/2099');
    await page.getByRole('button', { name: 'Créer' }).click();
    await expect(page.getByText(/créée avec succès/)).toBeVisible();
    await closeSuccessPanel(page);

    await page.getByPlaceholder('Rechercher...').fill('Dakar');
    const row = tableRow(page, '2099');
    await expect(row).toBeVisible();

    await row.getByRole('button', { name: 'Détails' }).click();
    await expect(page.getByText('Agents affectés à la campagne')).toBeVisible();
    await page.getByRole('button', { name: '← Retour aux campagnes' }).click();

    await page.getByPlaceholder('Rechercher...').fill('Dakar');
    await tableRow(page, '2099').getByRole('button', { name: 'Supprimer' }).click();
    await expect(deleteDialogButton(page)).toBeDisabled();
    await confirmDeleteWithReason(page);
    await expect(tableRow(page, '2099')).toHaveCount(0);
  });
});

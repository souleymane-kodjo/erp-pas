import { test, expect } from '@playwright/test';
import { goto, closeSuccessPanel, confirmDeleteWithReason, deleteDialogButton } from './helpers';

test.describe('Parc matériel', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await goto(page, 'materiel');
  });

  test('affiche les 3 cartes de stock et la colonne Stock au format X/Y', async ({ page }) => {
    await expect(page.getByText('Stock total')).toBeVisible();
    await expect(page.getByText('Disponible')).toBeVisible();
    await expect(page.getByText('Affecté', { exact: true })).toBeVisible();
    await expect(page.getByText('N° Série')).toHaveCount(0);

    await expect(page.getByTestId('table-row').first().getByText(/^\d+\/\d+$/)).toBeVisible();
  });

  test('crée un matériel, ouvre son détail puis le supprime', async ({ page }) => {
    const serie = `SN-TEST-${Date.now()}`;

    await page.getByRole('button', { name: '+ Nouveau' }).click();
    await page.getByLabel('N° Série').fill(serie);
    await page.getByRole('button', { name: 'Créer' }).click();
    await expect(page.getByText(/créé avec succès/)).toBeVisible();
    await closeSuccessPanel(page);

    await page.getByPlaceholder('Rechercher...').fill(serie);
    // La colonne N° Série n'est plus affichée, on repère la ligne par sa position unique après filtre.
    const row = page.getByTestId('table-row').first();
    await row.getByRole('button', { name: 'Détails' }).click();
    await expect(page.getByText(`N° série : ${serie}`)).toBeVisible();
    await page.getByRole('button', { name: '← Retour au parc matériel' }).click();

    await page.getByPlaceholder('Rechercher...').fill(serie);
    await page.getByTestId('table-row').first().getByRole('button', { name: 'Supprimer' }).click();
    await expect(deleteDialogButton(page)).toBeDisabled();
    await confirmDeleteWithReason(page);
    await expect(page.getByTestId('table-row')).toHaveCount(0);
  });
});

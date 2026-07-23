import { test, expect } from '@playwright/test';
import { goto, closeSuccessPanel, confirmDeleteWithReason, deleteDialogButton, tableRow } from './helpers';

test.describe('Missions', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await goto(page, 'missions');
  });

  test('le tableau ne montre plus Début/Fin', async ({ page }) => {
    await expect(page.getByText('Début', { exact: true })).toHaveCount(0);
    await expect(page.getByText('Fin', { exact: true })).toHaveCount(0);
  });

  test('crée une mission, assigne un agent depuis le détail puis supprime', async ({ page }) => {
    const nom = `Mission Test ${Date.now()}`;

    await page.getByRole('button', { name: '+ Nouveau' }).click();
    await page.getByLabel('Nom de la mission').fill(nom);
    await page.getByLabel('Région').selectOption('Dakar');
    await page.getByLabel('Département').fill('Dakar - Dépt 1');
    await page.getByLabel('Début (jj/mm/aaaa)').fill('01/08/2099');
    await page.getByLabel('Fin (jj/mm/aaaa)').fill('10/08/2099');
    await page.getByRole('button', { name: 'Créer' }).click();
    await expect(page.getByText(/créée avec succès/)).toBeVisible();
    await closeSuccessPanel(page);

    await page.getByPlaceholder('Rechercher...').fill(nom);
    await tableRow(page, nom).getByRole('button', { name: 'Détails' }).click();
    await expect(page.getByText('Agents disponibles dans la région')).toBeVisible();

    const available = page.getByRole('button', { name: 'Assigner' }).first();
    await expect(available).toBeVisible();
    await available.click();
    await expect(page.getByRole('button', { name: 'Retirer' }).first()).toBeVisible({ timeout: 10000 });
    await page.getByRole('button', { name: '← Retour aux missions' }).click();

    await page.getByPlaceholder('Rechercher...').fill(nom);
    await tableRow(page, nom).getByRole('button', { name: 'Supprimer' }).click();
    await expect(deleteDialogButton(page)).toBeDisabled();
    await confirmDeleteWithReason(page);
    await expect(tableRow(page, nom)).toHaveCount(0);
  });
});

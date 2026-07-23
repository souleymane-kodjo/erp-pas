import { test, expect } from '@playwright/test';
import { goto, closeSuccessPanel, confirmDeleteWithReason, deleteDialogButton, tableRow } from './helpers';

test.describe('Agents', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await goto(page, 'agents');
  });

  test('le tableau ne montre plus la colonne Téléphone', async ({ page }) => {
    await expect(page.getByText('Téléphone')).toHaveCount(0);
  });

  test('crée un agent, consulte son détail puis le supprime', async ({ page }) => {
    const prenom = 'Test';
    const nom = `Agent${Date.now()}`;

    await page.getByRole('button', { name: '+ Nouveau' }).click();
    await page.getByLabel('Prénom').fill(prenom);
    await page.getByLabel('Nom', { exact: true }).fill(nom);
    await page.getByLabel('Téléphone').fill('77 000 00 00');
    await page.getByRole('button', { name: 'Créer' }).click();
    await expect(page.getByText(/créé avec succès/)).toBeVisible();
    await closeSuccessPanel(page);

    await page.getByPlaceholder('Rechercher...').fill(nom);
    const row = tableRow(page, nom);
    await expect(row).toBeVisible();

    await row.getByRole('button', { name: 'Détails' }).click();
    await expect(page.getByText(`${prenom} ${nom}`, { exact: true })).toBeVisible();
    await page.getByRole('button', { name: '← Retour aux agents' }).click();

    await page.getByPlaceholder('Rechercher...').fill(nom);
    await tableRow(page, nom).getByRole('button', { name: 'Supprimer' }).click();
    await expect(deleteDialogButton(page)).toBeDisabled();
    await confirmDeleteWithReason(page);
    await expect(tableRow(page, nom)).toHaveCount(0);
  });

  test('un superviseur affiche sa page équipe', async ({ page }) => {
    // Le 2e agent seedé (index 1) a la fonction "Superviseur" (voir src/data/mock.ts).
    await page.getByPlaceholder('Rechercher...').fill('Fatou');
    await tableRow(page, 'Fatou').getByRole('button', { name: 'Détails' }).click();
    await expect(page.getByText('Équipe supervisée')).toBeVisible();
  });
});

import { test, expect } from '@playwright/test';
import { goto, closeSuccessPanel, confirmDeleteWithReason, deleteDialogButton } from './helpers';

test.describe('Affectations', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await goto(page, 'affectations');
  });

  test('la cascade Région → Superviseur → Agent → Campagne fonctionne dans l\'ordre', async ({ page }) => {
    await page.getByRole('button', { name: '+ Nouveau' }).click();

    const superviseurSelect = page.getByLabel(/2\. Superviseur/);
    const agentSelect = page.getByLabel(/3\. Agent de l'équipe/);
    const campagneSelect = page.getByLabel(/4\. Campagne/);

    await expect(superviseurSelect).toBeDisabled();
    await expect(agentSelect).toBeDisabled();
    await expect(campagneSelect).toBeDisabled();

    await page.getByLabel(/1\. Région/).selectOption('Thiès');
    await expect(superviseurSelect).toBeEnabled();

    await superviseurSelect.selectOption({ index: 1 });
    await expect(agentSelect).toBeEnabled();

    await agentSelect.selectOption({ index: 1 });
    await expect(campagneSelect).toBeEnabled();

    await campagneSelect.selectOption({ index: 1 });
    await expect(page.getByRole('button', { name: 'Créer' })).toBeEnabled();

    await page.getByRole('button', { name: 'Créer' }).click();
    await expect(page.getByText(/affecté à la campagne .* avec succès/)).toBeVisible();
    await closeSuccessPanel(page);
  });

  test('ouvre le détail d\'une affectation et gère le matériel lié', async ({ page }) => {
    const row = page.getByTestId('table-row').first();
    await row.getByRole('button', { name: 'Détails' }).click();
    await expect(page.getByText('Stock synchronisé automatiquement')).toBeVisible();
    await page.getByRole('button', { name: '← Retour aux affectations' }).click();
  });

  test('supprime une affectation avec motif obligatoire', async ({ page }) => {
    // Le nombre de lignes affichées est plafonné par la pagination (PAGE_SIZE) : on compare
    // le compteur "X résultats" du tableau plutôt que le nombre de lignes rendues.
    const resultsCounter = page.getByText(/^\d+ résultats$/);
    await expect(resultsCounter).toBeVisible();
    const before = Number((await resultsCounter.innerText()).split(' ')[0]);

    await page.getByTestId('table-row').first().getByRole('button', { name: 'Supprimer' }).click();
    await expect(deleteDialogButton(page)).toBeDisabled();
    await confirmDeleteWithReason(page);

    await expect(resultsCounter).toHaveText(`${before - 1} résultats`);
  });
});

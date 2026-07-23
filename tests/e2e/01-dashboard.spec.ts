import { test, expect } from '@playwright/test';

test.describe('Dashboard', () => {
  test('affiche les KPI et navigue vers les missions', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByText('Régions couvertes')).toBeVisible();
    await expect(page.getByText('Campagnes 2026')).toBeVisible();
    await expect(page.getByText('Agents déployés')).toBeVisible();
    await expect(page.getByText('Taux de couverture par région')).toBeVisible();
    await expect(page.getByText('Missions en cours').first()).toBeVisible();

    await page.getByText('Voir tout →').click();
    await expect(page.getByTestId('nav-missions')).toHaveText(/Missions/);
  });
});

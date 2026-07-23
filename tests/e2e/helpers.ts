import type { Page } from '@playwright/test';

export type NavId =
  | 'dashboard'
  | 'regions'
  | 'campagnes'
  | 'intrants'
  | 'agents'
  | 'affectations'
  | 'materiel'
  | 'missions';

export async function goto(page: Page, nav: NavId) {
  await page.getByTestId(`nav-${nav}`).click();
}

export async function closeSuccessPanel(page: Page) {
  await page.getByRole('button', { name: 'Fermer', exact: true }).click();
}

/** Remplit le motif obligatoire puis confirme une suppression dans le ConfirmDialog ouvert. */
export async function confirmDeleteWithReason(page: Page, reason = 'Suppression de test automatisé') {
  const dialog = page.getByRole('dialog');
  await dialog.getByPlaceholder('Expliquez pourquoi cet élément est supprimé…').fill(reason);
  await dialog.getByRole('button', { name: 'Supprimer' }).click();
}

export function deleteDialogButton(page: Page) {
  return page.getByRole('dialog').getByRole('button', { name: 'Supprimer' });
}

/** Ligne de TableView (data-testid="table-row") contenant le texte donné. */
export function tableRow(page: Page, text: string) {
  return page.getByTestId('table-row').filter({ hasText: text });
}

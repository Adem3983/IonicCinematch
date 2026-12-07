import { expect, test } from '@playwright/test';

test('un visiteur non connecté est redirigé vers la page de connexion', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveURL(/\/login/);
});
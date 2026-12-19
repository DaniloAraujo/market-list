import { test, expect } from '@playwright/test';

test('login não revela o estado da conta', async ({ page }) => {
  await page.route('**/v1/auth/login', route => route.fulfill({
    status: 403, json: { error: { code: 'ACCOUNT_DISABLED', message: 'secret' } },
  }));
  await page.goto('/login');
  await page.locator('input[type=email]').fill('teste@example.com');
  await page.locator('input[type=password]').fill('senha-errada');
  await page.locator('button[type=submit]').click();
  await expect(page.getByRole('alert')).toContainText('E-mail ou senha incorretos');
  await expect(page.getByText('Reativar minha conta')).toHaveCount(0);
});

test('recuperação exibe confirmação neutra', async ({ page }) => {
  await page.route('**/v1/auth/forgot-password', route => route.fulfill({ status: 202, json: {} }));
  await page.goto('/forgot-password');
  await page.locator('input[type=email]').fill('teste@example.com');
  await page.locator('button[type=submit]').click();
  await expect(page.getByText(/Se existir uma conta/)).toBeVisible();
});

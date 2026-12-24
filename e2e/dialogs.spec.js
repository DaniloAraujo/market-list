import { test, expect } from '@playwright/test';
import { signIn } from './session';

const focusInside = (page) => page.evaluate(() => Boolean(document.activeElement?.closest('[role="dialog"], [role="alertdialog"]')));

test('o foco entra no diálogo de edição e volta ao item', async ({ page }) => {
  await signIn(page);
  await page.goto('/app');
  const opener = page.getByRole('button', { name: /Editar Item de Mercado/ });
  await opener.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog')).toBeVisible();
  for (let step = 0; step < 15; step += 1) {
    expect(await focusInside(page)).toBe(true);
    await page.keyboard.press('Tab');
  }
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(opener).toBeFocused();
});

test('compartilhar prende o foco e devolve ao botão', async ({ page }) => {
  await signIn(page);
  await page.goto('/app');
  const opener = page.getByRole('button', { name: 'Compartilhar' }).first();
  await opener.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Tab');
  expect(await focusInside(page)).toBe(true);
  await page.keyboard.press('Escape');
  await expect(opener).toBeFocused();
});

test('sair leva à página inicial, sem guardar a tela anterior', async ({ page }) => {
  await signIn(page);
  await page.goto('/app/perfil');
  await page.locator('aside').getByRole('button', { name: /Ana/ }).click();
  await page.getByRole('menuitem', { name: 'Sair' }).click();
  await expect(page).toHaveURL(/4178\/$/);
});

test('planos com falha na cobrança mostram os preços e como tentar de novo', async ({ page }) => {
  await signIn(page);
  await page.goto('/app/planos');
  await expect(page.getByRole('button', { name: 'Tentar de novo' }).first()).toBeVisible();
  await expect(page.getByText('R$ 0', { exact: true })).toHaveCount(1);
});

test('termos abre no começo do texto', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('contentinfo').getByRole('link', { name: /Termos/ }).click();
  await expect(page.getByRole('heading', { level: 1 })).toBeInViewport();
});

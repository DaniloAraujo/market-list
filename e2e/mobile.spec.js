import { test, expect } from '@playwright/test';
import { signIn } from './session';

test.use({ viewport: { width: 390, height: 844 } });

test('os planos deslizam e começam no plano recomendado', async ({ page }) => {
  await signIn(page);
  await page.goto('/app/planos');
  const row = page.getByLabel('Planos', { exact: true });
  await expect(row.getByRole('heading', { name: 'Plus' })).toBeInViewport();
  await row.evaluate((node) => node.scrollTo({ left: 0 }));
  await expect(row.getByRole('heading', { name: 'Grátis' })).toBeInViewport();
});

test('os detalhes do item aparecem ao tocar no campo', async ({ page }) => {
  await signIn(page);
  await page.goto('/app');
  const details = page.getByRole('button', { name: 'Mais detalhes' });
  await expect(details).toBeHidden();
  await page.getByLabel('Nome do produto').click();
  await details.click();
  await expect(page.getByText('Quantidade').first()).toBeVisible();
});

test('no menu do celular, a conta abre Meu perfil e Sair', async ({ page }) => {
  await signIn(page);
  await page.goto('/app');
  const openAccount = async () => {
    await page.getByRole('button', { name: 'Abrir menu' }).click();
    await page.getByRole('dialog').getByRole('button', { name: /Ana/ }).click();
  };
  await openAccount();
  await expect(page.getByRole('menuitem', { name: 'Sair' })).toBeVisible();
  await page.getByRole('menuitem', { name: 'Meu perfil' }).click();
  await expect(page).toHaveURL(/\/app\/perfil$/);
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await openAccount();
  await page.getByRole('menuitem', { name: 'Sair' }).click();
  await expect(page).toHaveURL(/4178\/$/);
});

test('o orçamento abre sem focar o campo', async ({ page }) => {
  await signIn(page);
  await page.goto('/app');
  await page.getByRole('button', { name: /opções da lista/i }).click();
  await page.getByRole('menuitem', { name: /orçamento/i }).click();
  const field = page.getByLabel('Orçamento da lista em reais');
  await expect(field).toBeVisible();
  await expect(field).not.toBeFocused();
});

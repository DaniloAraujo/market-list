import { test, expect } from '@playwright/test';
import { signIn } from './session';

for (const path of ['perfil', 'graficos', 'historico', 'planos']) {
  test(`clicar em uma lista a partir de ${path} abre a lista`, async ({ page }) => {
    await signIn(page);
    await page.goto(`/app/${path}`);
    await page.locator('aside').getByRole('button', { name: /Churrasco/ }).click();
    await expect(page).toHaveURL(/\/app$/);
    await expect(page.getByText('Item de Churrasco')).toBeVisible();
  });
}

for (const [device, viewport] of Object.entries({ celular: { width: 390, height: 844 }, tablet: { width: 820, height: 1180 }, computador: { width: 1440, height: 900 } })) {
  test(`a faixa de listas troca de lista no ${device}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await signIn(page);
    await page.goto('/app');
    const tabs = page.getByRole('navigation', { name: 'Trocar de lista' });
    await tabs.getByRole('button', { name: /Farmácia/ }).click();
    await expect(page.getByText('Item de Farmácia')).toBeVisible();
    await expect(tabs.getByRole('button', { name: /Farmácia/ })).toHaveAttribute('aria-current', 'page');
  });
}

test('logado, a logo leva para as listas e a página inicial abre o app', async ({ page }) => {
  await signIn(page);
  await page.goto('/app/perfil');
  await page.getByRole('link', { name: 'Tá na Lista, ir para minhas listas' }).first().click();
  await expect(page).toHaveURL(/\/app$/);
  await page.goto('/');
  await expect(page).toHaveURL(/\/app$/);
});

test('sem login, a página inicial mostra os planos', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Comece grátis. Pague só se precisar de mais.' })).toBeVisible();
  await expect(page.getByRole('link', { name: /Testar 30 dias grátis/ })).toBeVisible();
});

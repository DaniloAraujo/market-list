const user = { id: 'u1', name: 'Ana', email: 'ana@example.com', hasPassword: true, avatarUrl: null };
const list = (id, name) => ({ id, name, role: 'owner', owner: { id: 'u1', name: 'Ana' }, itemCount: 1, collectedCount: 0, memberCount: 0, budgetCents: null });
const lists = [list('l1', 'Mercado'), list('l2', 'Churrasco'), list('l3', 'Farmácia')];
const limits = { plan: 'plus', maxLists: 3, maxSharedLists: 3, maxItemsPerList: 150 };
const item = (id, name) => ({ id, name, category: 'alimentos', quantity: 1, unit: 'un', unitPriceCents: 500, note: '', collected: false, createdBy: null, updatedBy: null, createdAt: 1 });

export async function signIn(page) {
  await page.addInitScript(() => localStorage.setItem('auth:token', 'token-de-teste'));
  await page.route('**/v1/**', (route) => {
    const { pathname } = new URL(route.request().url());
    if (pathname === '/v1/me') return route.fulfill({ json: { user, limits, notice: null } });
    if (pathname === '/v1/lists') return route.fulfill({ json: { owned: lists, shared: [], limits } });
    const detail = lists.find((entry) => pathname === `/v1/lists/${entry.id}`);
    if (detail) return route.fulfill({ json: { list: detail, items: [item(`i-${detail.id}`, `Item de ${detail.name}`)], categories: [] } });
    if (pathname === '/v1/purchases') return route.fulfill({ json: { purchases: [], categories: [], hiddenCount: 0, historyDays: 365, plan: 'plus' } });
    if (pathname === '/v1/purchases/suggestions') return route.fulfill({ json: { priceMemory: true, suggestions: [] } });
    return route.fulfill({ status: 503, json: { error: { code: 'UNAVAILABLE', message: 'Indisponível no teste.' } } });
  });
}

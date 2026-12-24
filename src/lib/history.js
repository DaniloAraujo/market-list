const monthFormat = new Intl.DateTimeFormat('pt-BR', { month: 'short' });
const longFormat = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' });

export const monthKey = (ms) => {
  const date = new Date(ms);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
};

const monthDate = (key) => {
  const [year, month] = key.split('-').map(Number);
  return new Date(year, month - 1, 1);
};

export const monthShort = (key) => monthFormat.format(monthDate(key)).replace('.', '');
export const monthLong = (key) => longFormat.format(monthDate(key));

export function buildMonths(purchases, now = Date.now(), count = 6) {
  const totals = new Map();
  for (const purchase of purchases) {
    const key = monthKey(purchase.finishedAt);
    const entry = totals.get(key) ?? { totalCents: 0, count: 0 };
    entry.totalCents += purchase.totalCents;
    entry.count += 1;
    totals.set(key, entry);
  }
  const current = new Date(now);
  return Array.from({ length: count }, (_, index) => {
    const key = monthKey(new Date(current.getFullYear(), current.getMonth() - (count - 1 - index), 1).getTime());
    return { key, totalCents: 0, count: 0, ...totals.get(key) };
  });
}

const cell = (value) => {
  const text = String(value ?? '');
  const safe = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
  return `"${safe.replaceAll('"', '""')}"`;
};

export function purchasesToCsv(purchases) {
  const rows = purchases.map((purchase) => [
    new Date(purchase.finishedAt).toLocaleDateString('pt-BR'),
    purchase.listName,
    purchase.store,
    purchase.itemCount,
    (purchase.totalCents / 100).toFixed(2).replace('.', ','),
  ]);
  return [['Data', 'Lista', 'Local', 'Itens', 'Total (R$)'], ...rows].map((row) => row.map(cell).join(';')).join('\r\n');
}

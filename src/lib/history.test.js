import { describe, expect, it } from 'vitest';
import { budgetStatus } from './budget';
import { buildMonths, purchasesToCsv } from './history';
import { listToText } from './listText';

const at = (year, month, day) => new Date(year, month - 1, day, 12).getTime();

describe('buildMonths', () => {
  it('soma por mês e preenche os meses sem compra', () => {
    const months = buildMonths(
      [
        { finishedAt: at(2027, 1, 5), totalCents: 1000 },
        { finishedAt: at(2027, 1, 9), totalCents: 500 },
        { finishedAt: at(2026, 11, 2), totalCents: 700 },
      ],
      at(2027, 1, 31),
      3
    );
    expect(months).toEqual([
      { key: '2026-11', totalCents: 700, count: 1 },
      { key: '2026-12', totalCents: 0, count: 0 },
      { key: '2027-01', totalCents: 1500, count: 2 },
    ]);
  });
});

describe('purchasesToCsv', () => {
  it('escapa aspas e neutraliza fórmulas', () => {
    const csv = purchasesToCsv([{ finishedAt: at(2026, 12, 1), listName: '=1+1', store: 'Bom "Preço"', itemCount: 2, totalCents: 1234 }]);
    expect(csv).toContain('"\'=1+1"');
    expect(csv).toContain('"Bom ""Preço"""');
    expect(csv).toContain('"12,34"');
  });
});

describe('budgetStatus', () => {
  it('avisa perto e acima do limite', () => {
    expect(budgetStatus(null, 10)).toBeNull();
    expect(budgetStatus(100, 50).level).toBe('ok');
    expect(budgetStatus(100, 85).level).toBe('near');
    expect(budgetStatus(100, 100).level).toBe('near');
    expect(budgetStatus(100, 130)).toMatchObject({ level: 'over', remaining: -30 });
  });
});

describe('listToText', () => {
  it('manda só o que falta pegar, por categoria', () => {
    const text = listToText('Mercado', [
      { name: 'Leite', category: 'alimentos', quantity: 2, unit: 'un', unitPrice: 5, note: 'integral', collected: false },
      { name: 'Pão', category: 'padaria', quantity: 1, unit: 'un', unitPrice: 0, note: '', collected: true },
    ]);
    expect(text).toContain('- Leite (2 un.) - integral');
    expect(text).not.toContain('Pão');
  });
});

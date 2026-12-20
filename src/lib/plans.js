export const PLAN_FEATURES = {
  free: { name: 'Grátis', ownLists: 1, sharedLists: 1, items: 50 },
  plus: { name: 'Plus', ownLists: 3, sharedLists: 3, items: 150 },
  premium: { name: 'Premium', ownLists: 5, sharedLists: 5, items: 200 },
};

export const PERIODS = [
  { key: 'monthly', label: 'Mensal', months: 1, per: 'mês' },
  { key: 'quarterly', label: 'Trimestral', months: 3, per: '3 meses' },
  { key: 'semiannual', label: 'Semestral', months: 6, per: '6 meses' },
  { key: 'annual', label: 'Anual', months: 12, per: 'ano' },
];

export const formatCents = (cents) =>
  (cents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: cents % 100 ? 2 : 0 });

export const formatDay = (ms) => new Date(ms).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });

export const pluralLists = (n, kind) => `${n} ${n === 1 ? 'lista' : 'listas'} ${kind}${n === 1 ? '' : 's'}`;

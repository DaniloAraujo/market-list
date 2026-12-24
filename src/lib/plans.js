export const TRIAL_DAYS = 30;

export const PLAN_FEATURES = {
  free: { name: 'Grátis', ownLists: 1, sharedLists: 1, items: 50 },
  plus: { name: 'Plus', ownLists: 3, sharedLists: 3, items: 150 },
  premium: { name: 'Premium', ownLists: 5, sharedLists: 5, items: 200 },
};

export const PLAN_RANK = { free: 0, plus: 1, premium: 2 };

export const PLAN_PRICES = {
  plus: { monthly: 500, quarterly: 1300, semiannual: 2500, annual: 4500 },
  premium: { monthly: 800, quarterly: 2100, semiannual: 4000, annual: 7200 },
};

export const PLAN_BENEFITS = {
  free: [
    '1 lista sua e 1 compartilhada com você',
    'Até 50 itens por lista',
    'Compartilhar, orçamento e total na hora',
    'Histórico dos últimos 30 dias',
  ],
  plus: [
    '3 listas suas e 3 compartilhadas com você',
    'Até 150 itens por lista',
    'Último preço pago e menor preço de cada produto',
    'Histórico de gastos de 12 meses',
  ],
  premium: [
    '5 listas suas e 5 compartilhadas com você',
    'Até 200 itens por lista',
    'Tudo do Plus',
    'Histórico sem limite e exportação em planilha',
  ],
};

export const PERIODS = [
  { key: 'monthly', label: 'Mensal', months: 1, per: 'mês' },
  { key: 'quarterly', label: 'Trimestral', months: 3, per: '3 meses' },
  { key: 'semiannual', label: 'Semestral', months: 6, per: '6 meses' },
  { key: 'annual', label: 'Anual', months: 12, per: 'ano' },
];

export const annualSavings = (plan) => PLAN_PRICES[plan].monthly * 12 - PLAN_PRICES[plan].annual;

export const formatCents = (cents) =>
  (cents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: cents % 100 ? 2 : 0 });

export const formatDay = (ms) => new Date(ms).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });

export const daysLeft = (ms, now = Date.now()) => Math.max(0, Math.ceil((ms - now) / 86_400_000));

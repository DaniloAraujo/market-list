export function budgetStatus(budget, total) {
  if (!budget) return null;
  const used = Math.round((total / budget) * 100);
  const level = total > budget ? 'over' : used >= 85 ? 'near' : 'ok';
  return { used, level, remaining: budget - total };
}

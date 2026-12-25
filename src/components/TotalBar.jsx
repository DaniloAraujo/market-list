import { ReceiptText } from 'lucide-react';
import { BudgetBar } from '@/components/app/BudgetCard';
import { Button } from '@/components/ui/button';
import { budgetStatus } from '@/lib/budget';
import { cn } from '@/lib/utils';
import { formatBRL } from '@/utils/currencyUtils';
import { lineTotal } from '@/utils/quantityUtils';

export default function TotalBar({ products, budget = 0, onBudget, onFinish, className }) {
  const total = products.reduce((sum, p) => sum + lineTotal(p), 0);
  const collected = products.filter((p) => p.collected);
  const inCart = collected.reduce((sum, p) => sum + lineTotal(p), 0);
  const status = budgetStatus(budget, total);
  const canFinish = onFinish && collected.length > 0;
  if (total <= 0 && !status && !canFinish) return null;

  return (
    <div className={cn('sticky bottom-0 z-20 -mx-4 !-mb-4 border-t bg-card px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 sm:-mx-6 sm:!-mb-6 sm:px-6 lg:-mx-10 lg:!-mb-8 lg:px-10', className)}>
      {status && (
        <button type="button" onClick={onBudget} disabled={!onBudget} className="mb-1.5 block min-h-10 w-full text-left" aria-label="Alterar orçamento">
          <BudgetBar status={status} className="h-1.5" />
          <span className={cn('mt-1 block text-xs', status.level === 'over' ? 'font-medium text-destructive' : 'text-muted-foreground')}>
            {status.level === 'over' ? `Passou ${formatBRL(-status.remaining)} do orçamento` : `Ainda cabem ${formatBRL(status.remaining)} no orçamento`}
          </span>
        </button>
      )}
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="font-display text-xl font-semibold leading-tight tabular-nums">{formatBRL(total)}</p>
          <p className="truncate text-xs text-muted-foreground">
            <span className="tabular-nums">{formatBRL(inCart)}</span> no carrinho · {collected.length} de {products.length}
          </p>
        </div>
        {canFinish && (
          <Button onClick={onFinish} className="h-11 shrink-0">
            <ReceiptText /> Finalizar
          </Button>
        )}
      </div>
    </div>
  );
}

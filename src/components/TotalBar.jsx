import { cn } from '@/lib/utils';
import { formatBRL } from '@/utils/currencyUtils';
import { lineTotal } from '@/utils/quantityUtils';

export default function TotalBar({ products, className }) {
  const total = products.reduce((sum, p) => sum + lineTotal(p), 0);
  if (total <= 0) return null;

  const inCart = products.filter((p) => p.collected).reduce((sum, p) => sum + lineTotal(p), 0);

  return (
    <div className={cn('sticky bottom-0 z-20 -mx-4 mt-6 flex items-baseline justify-between border-t bg-surface px-4 py-3 sm:-mx-6 sm:px-6 lg:-mx-10 lg:px-10', className)}>
      <p className="text-sm text-muted-foreground">
        Total <span className="ml-1 font-display text-lg font-semibold tabular-nums text-foreground">{formatBRL(total)}</span>
      </p>
      <p className="text-sm text-muted-foreground">
        No carrinho <span className="ml-1 font-medium tabular-nums text-foreground">{formatBRL(inCart)}</span>
      </p>
    </div>
  );
}

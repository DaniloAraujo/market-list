import { Lock, X } from 'lucide-react';
import { requestUpgrade } from '@/lib/upgrade';
import { formatBRL } from '@/utils/currencyUtils';
import { lineTotal } from '@/utils/quantityUtils';

export default function LockedProducts({ products, max, canEdit, onDelete }) {
  if (products.length === 0) return null;
  return (
    <section className="rounded-xl border border-dashed bg-card p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b pb-3">
        <div className="min-w-0">
          <h2 className="flex items-center gap-2 font-sans text-xs font-medium uppercase tracking-wider text-muted-foreground">
            <Lock className="h-3.5 w-3.5" aria-hidden="true" /> Fora do plano
            <span className="tabular-nums">{products.length}</span>
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Seu plano permite {max} itens por lista. Estes itens ficam guardados, mas não entram nos totais nem nas ações da
            lista. {canEdit ? 'Você pode removê-los ou assinar um plano para liberar.' : ''}
          </p>
        </div>
        <button
          type="button"
          onClick={() => requestUpgrade({ code: 'ITEM_LOCKED' })}
          className="shrink-0 rounded-full bg-primary-soft px-4 py-2.5 text-xs font-medium text-accent-foreground hover:bg-primary-soft/70"
        >
          Ver planos
        </button>
      </div>
      <ul>
        {products.map((product) => (
          <li key={product.id} className="flex items-center gap-3 border-b py-3 text-muted-foreground last:border-b-0">
            <span aria-hidden="true" className="h-5 w-5 shrink-0 rounded-full border border-dashed" />
            <button
              type="button"
              onClick={() => requestUpgrade({ code: 'ITEM_LOCKED' })}
              className="min-w-0 flex-1 truncate text-left text-[15px] leading-tight"
              aria-label={`${product.name} está bloqueado`}
            >
              {product.name}
            </button>
            {product.unitPrice > 0 && <span className="text-sm tabular-nums line-through">{formatBRL(lineTotal(product))}</span>}
            {canEdit && (
              <button
                type="button"
                onClick={() => onDelete(product)}
                aria-label={`Remover ${product.name}`}
                className="grid h-11 w-10 shrink-0 place-content-center rounded-md text-muted-foreground transition hover:bg-muted hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

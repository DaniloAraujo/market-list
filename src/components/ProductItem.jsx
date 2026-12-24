import { forwardRef } from 'react';
import { motion } from 'motion/react';
import { Check, X } from 'lucide-react';
import { formatBRL } from '@/utils/currencyUtils';
import { formatQuantity, lineTotal, priceSuffix, showQuantity, unitOf } from '@/utils/quantityUtils';
import { cn } from '@/lib/utils';

const ProductItem = forwardRef(({ product, onToggle, onEdit, onDelete, readOnly = false, currentUserId }, ref) => {
  const { name, unitPrice, collected, updatedBy, note } = product;
  const editedByOther = updatedBy && updatedBy.id !== currentUserId ? updatedBy.name : null;
  const hasPrice = unitPrice > 0;
  const separator = unitOf(product) === 'kg' ? ' · ' : ' × ';
  const amount = showQuantity(product)
    ? hasPrice
      ? `${unitOf(product) === 'kg' ? formatQuantity(product) : product.quantity}${separator}${formatBRL(unitPrice)}${priceSuffix(unitOf(product))}`
      : formatQuantity(product)
    : null;
  const details = [
    amount,
    editedByOther ? `por ${editedByOther}` : null,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <motion.li
      ref={ref}
      layout="position"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.12 } }}
      transition={{ type: 'spring', stiffness: 500, damping: 40 }}
      className="group flex items-center border-b last:border-b-0"
    >
      <button
        type="button"
        role="checkbox"
        aria-checked={collected}
        aria-label={collected ? `Desmarcar ${name}` : `Marcar ${name} como pego`}
        onClick={() => onToggle(product.id)}
        disabled={readOnly}
        className={cn(
          'group/check -ml-3 grid h-12 w-12 shrink-0 place-content-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring/50 disabled:cursor-default'
        )}
      >
        <span
          className={cn(
            'grid h-6 w-6 place-content-center rounded-full border-2 transition-colors',
            collected
              ? 'border-success bg-success text-success-foreground'
              : 'border-input text-transparent group-hover/check:border-foreground/50'
          )}
        >
          <Check className="h-3.5 w-3.5" strokeWidth={3} />
        </span>
      </button>

      <button
        type="button"
        onClick={() => onEdit(product)}
        disabled={readOnly}
        aria-label={readOnly ? name : `Editar ${name}`}
        className="min-h-12 min-w-0 flex-1 rounded py-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 disabled:cursor-default"
      >
        <span
          className={cn(
            'line-clamp-2 break-words text-[15px] leading-tight',
            collected && 'text-muted-foreground line-through'
          )}
        >
          {name}
        </span>
        {details && <span className="mt-1 block truncate text-xs text-muted-foreground">{details}</span>}
        {note && (
          <span className="mt-1 line-clamp-2 block whitespace-pre-line break-words text-xs text-muted-foreground">{note}</span>
        )}
      </button>

      {hasPrice && (
        <span className={cn('ml-3 text-sm tabular-nums', collected ? 'text-muted-foreground' : 'text-foreground')}>
          {formatBRL(lineTotal(product))}
        </span>
      )}
      {!readOnly && (
      <button
        type="button"
        onClick={() => onDelete(product)}
        aria-label={`Excluir ${name}`}
        className="-mr-2 ml-1 grid h-11 w-10 shrink-0 place-content-center rounded-md text-muted-foreground transition hover:text-destructive focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:focus-visible:opacity-100"
      >
        <X className="h-4 w-4" />
      </button>
      )}
    </motion.li>
  );
});
ProductItem.displayName = 'ProductItem';

export default ProductItem;

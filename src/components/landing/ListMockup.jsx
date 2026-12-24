import { Check, ReceiptText, Share2 } from 'lucide-react';
import { cn } from '@/lib/utils';

const GROUPS = [
  { emoji: '🥕', label: 'Hortifruti', total: 'R$ 12,39', items: [{ name: 'Tomate italiano', meta: '1 kg · R$ 8,90/kg', price: 'R$ 8,90' }, { name: 'Alface crespa', price: 'R$ 3,49' }] },
  { emoji: '🍝', label: 'Alimentos', total: 'R$ 51,80', items: [{ name: 'Arroz 5 kg', price: 'R$ 27,90' }, { name: 'Café', meta: '1 pacote do forte', price: 'R$ 23,90' }] },
];
const DONE = [
  { name: 'Patinho moído', price: 'R$ 21,45' },
  { name: 'Pão de forma', price: 'R$ 9,99' },
];

function Row({ item, done }) {
  return (
    <li className="flex items-center gap-3 px-5 py-2.5">
      <span className={cn('grid h-5 w-5 shrink-0 place-content-center rounded-full border-2', done ? 'border-success bg-success text-success-foreground' : 'border-input')}>
        {done && <Check className="h-3 w-3" strokeWidth={3} />}
      </span>
      <span className="min-w-0 flex-1">
        <span className={cn('block truncate text-sm', done && 'text-muted-foreground line-through')}>{item.name}</span>
        {item.meta && <span className="block text-xs text-muted-foreground">{item.meta}</span>}
      </span>
      <span className={cn('text-sm tabular-nums', done && 'text-muted-foreground')}>{item.price}</span>
    </li>
  );
}

export default function ListMockup() {
  return (
    <div aria-hidden="true" className="relative mx-auto w-full max-w-md select-none">
      <div className="absolute -inset-6 -z-10 rounded-[2rem] bg-primary-soft/70 blur-2xl" />
      <div className="overflow-hidden rounded-2xl border bg-card shadow-lift">
        <div className="flex items-center justify-between border-b px-5 py-4">
          <div>
            <p className="font-display text-lg font-semibold">Mercado da semana</p>
            <p className="mt-0.5 text-xs text-muted-foreground">Compartilhada com Ana e Pedro</p>
          </div>
          <span className="inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium">
            <Share2 className="h-3.5 w-3.5" /> Compartilhar
          </span>
        </div>
        {GROUPS.map((group) => (
          <div key={group.label}>
            <p className="flex items-center gap-2 px-5 pt-3 text-sm font-semibold">
              {group.emoji} <span className="flex-1">{group.label}</span>
              <span className="text-xs font-normal tabular-nums text-muted-foreground">{group.total}</span>
            </p>
            <ul className="divide-y">
              {group.items.map((item) => (
                <Row key={item.name} item={item} />
              ))}
            </ul>
          </div>
        ))}
        <p className="border-t px-5 pt-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">No carrinho 2</p>
        <ul className="divide-y">
          {DONE.map((item) => (
            <Row key={item.name} item={item} done />
          ))}
        </ul>
        <div className="border-t bg-surface px-5 py-4">
          <div className="h-1.5 overflow-hidden rounded-full bg-muted">
            <div className="h-full w-[80%] rounded-full bg-primary" />
          </div>
          <p className="mt-1.5 text-xs text-muted-foreground">Ainda cabem R$ 24,37 no orçamento</p>
          <div className="mt-2 flex items-center justify-between">
            <span className="font-display text-xl font-semibold tabular-nums">R$ 95,63</span>
            <span className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-3 text-xs font-medium text-primary-foreground">
              <ReceiptText className="h-3.5 w-3.5" /> Finalizar compra
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

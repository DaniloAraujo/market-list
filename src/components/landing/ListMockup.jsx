import { Check, Share2 } from 'lucide-react';
import { cn } from '@/lib/utils';

const ITEMS = [
  { emoji: '🥬', name: 'Alface crespa', meta: '1 un · R$ 3,49', done: true },
  { emoji: '🍅', name: 'Tomate italiano', meta: '1 kg · R$ 8,90', done: true },
  { emoji: '🥩', name: 'Patinho moído', meta: '500 g · R$ 21,45', done: false },
  { emoji: '🍞', name: 'Pão de forma', meta: '1 un · R$ 9,99', done: false },
  { emoji: '🧀', name: 'Queijo minas', meta: '1 un · R$ 18,90', done: false },
];

export default function ListMockup() {
  return (
    <div aria-hidden="true" className="relative mx-auto w-full max-w-md select-none">
      <div className="absolute -inset-6 -z-10 rounded-[2rem] bg-primary-soft/70 blur-2xl" />
      <div className="overflow-hidden rounded-2xl border bg-card shadow-lift">
        <div className="flex items-center justify-between border-b px-5 py-4">
          <div>
            <p className="font-display text-lg font-semibold">Mercado da semana</p>
            <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
              <span className="h-1.5 w-1.5 rounded-full bg-success" /> Ana e Pedro editando agora
            </p>
          </div>
          <span className="inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium">
            <Share2 className="h-3.5 w-3.5" /> Compartilhar
          </span>
        </div>
        <ul className="divide-y">
          {ITEMS.map((item) => (
            <li key={item.name} className="flex items-center gap-3 px-5 py-3">
              <span
                className={cn(
                  'grid h-5 w-5 shrink-0 place-content-center rounded-md border',
                  item.done ? 'border-success bg-success text-success-foreground' : 'border-input'
                )}
              >
                {item.done && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
              </span>
              <span className="text-lg">{item.emoji}</span>
              <span className="min-w-0 flex-1">
                <span className={cn('block truncate text-sm font-medium', item.done && 'text-muted-foreground line-through')}>{item.name}</span>
                <span className="block text-xs text-muted-foreground">{item.meta}</span>
              </span>
            </li>
          ))}
        </ul>
        <div className="flex items-baseline justify-between border-t bg-surface px-5 py-3">
          <span className="text-sm text-muted-foreground">
            Total <span className="ml-1 font-display text-base font-semibold text-foreground">R$ 62,73</span>
          </span>
          <span className="text-xs text-muted-foreground">2 de 5 no carrinho</span>
        </div>
      </div>
    </div>
  );
}

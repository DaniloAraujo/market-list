import { ListPlus, Plus } from 'lucide-react';
import { COMMON_PRODUCTS } from '@/lib/guessCategory';
import { resolveCategory } from '@/utils/categoryUtils';

const STARTERS = ['Arroz', 'Feijão', 'Leite', 'Café', 'Ovos', 'Pão de forma', 'Banana', 'Tomate', 'Papel higiênico', 'Detergente'];
const DEFAULTS = COMMON_PRODUCTS.filter((product) => STARTERS.includes(product.name));

export default function EmptyState({ canEdit = true, suggestions = [], onAdd }) {
  const known = suggestions.length >= 4;
  const options = known ? suggestions.slice(0, 12) : DEFAULTS;
  return (
    <section className="rounded-xl border border-dashed bg-card px-5 py-10 text-center">
      <span className="mx-auto grid h-12 w-12 place-content-center rounded-full bg-primary-soft text-accent-foreground">
        <ListPlus className="h-6 w-6" aria-hidden="true" />
      </span>
      <h2 className="mt-4 font-display text-lg font-semibold">Esta lista está vazia</h2>
      {canEdit ? (
        <>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-muted-foreground">
            {known ? 'Toque no que você costuma comprar' : 'Toque para começar'} ou digite acima. Dá para colar uma lista pronta do WhatsApp.
          </p>
          <ul className="mx-auto mt-6 flex max-w-xl flex-wrap justify-center gap-2">
            {options.map((product) => (
              <li key={product.name}>
                <button
                  type="button"
                  onClick={() => onAdd(product)}
                  className="inline-flex h-10 items-center gap-2 rounded-full border bg-card px-4 text-sm transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                >
                  <span aria-hidden="true">{resolveCategory(product.category).emoji}</span>
                  {product.name}
                  <Plus className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className="mt-1.5 text-sm text-muted-foreground">Quando alguém adicionar itens, eles aparecem aqui.</p>
      )}
    </section>
  );
}

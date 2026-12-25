import { useMemo, useRef, useState } from 'react';
import { AnimatePresence } from 'motion/react';
import { CheckCheck, Eraser, MoreHorizontal, RotateCcw, Search, Trash2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import ProductItem from '@/components/ProductItem';
import { useCategories } from '@/categories/categories-context';
import { normalizeName } from '@/lib/quickAdd';
import { resolveCategory } from '@/utils/categoryUtils';
import { formatBRL } from '@/utils/currencyUtils';
import { lineTotal } from '@/utils/quantityUtils';
import { cn } from '@/lib/utils';

const groupByCategory = (items, custom) => {
  const groups = new Map();
  for (const item of items) {
    const info = resolveCategory(item.category, custom);
    const group = groups.get(info.key) ?? { key: info.key, info, items: [] };
    group.items.push(item);
    groups.set(info.key, group);
  }
  return [...groups.values()].sort((a, b) => {
    if (a.info.isDefault !== b.info.isDefault) return a.info.isDefault ? 1 : -1;
    return a.info.label.localeCompare(b.info.label, 'pt-BR');
  });
};

function SectionTitle({ title, count }) {
  return (
    <h2 className="flex items-center gap-2 border-b pb-2 font-sans text-xs font-medium uppercase tracking-wider text-muted-foreground">
      {title}
      <span className="tabular-nums">{count}</span>
    </h2>
  );
}

function CategoryGroup({ group, renderItem, headed, readOnly }) {
  const total = group.items.reduce((sum, item) => sum + lineTotal(item), 0);
  return (
    <div>
      {headed && (
        <h3 className="flex items-center gap-2 pb-1 pt-4 font-sans text-sm font-semibold tracking-normal">
          <span aria-hidden="true">{group.info.emoji}</span>
          <span className="min-w-0 flex-1 truncate">{group.info.label}</span>
          {total > 0 && <span className={cn('text-xs font-normal tabular-nums text-muted-foreground', !readOnly && 'pr-9')}>{formatBRL(total)}</span>}
        </h3>
      )}
      <ul>
        <AnimatePresence initial={false}>{group.items.map(renderItem)}</AnimatePresence>
      </ul>
    </div>
  );
}

function CategoryChip({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        'inline-flex shrink-0 items-center h-10 gap-1.5 rounded-full px-3.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 lg:h-8',
        active ? 'bg-foreground text-background' : 'bg-muted text-muted-foreground hover:text-foreground'
      )}
    >
      {children}
    </button>
  );
}

export default function ProductList({
  products,
  onToggle,
  onEdit,
  onDelete,
  onCheckAll,
  onUncheckAll,
  onClearPrices,
  onClear,
  readOnly = false,
  currentUserId,
}) {
  const [query, setQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const searchRef = useRef(null);
  const [category, setCategory] = useState('todos');
  const { custom } = useCategories();

  const categories = useMemo(() => [...new Set(products.map((p) => p.category))], [products]);
  const activeCategory = category === 'todos' || categories.includes(category) ? category : 'todos';

  const filtered = useMemo(() => {
    const q = normalizeName(query);
    return products.filter(
      (p) => (activeCategory === 'todos' || p.category === activeCategory) && (!q || normalizeName(p.name).includes(q))
    );
  }, [products, query, activeCategory]);

  const pending = filtered.filter((p) => !p.collected);
  const collected = filtered.filter((p) => p.collected);
  const pendingGroups = useMemo(() => groupByCategory(pending, custom), [pending, custom]);
  const compact = categories.length > 1;

  const toggleSearch = () => {
    setQuery('');
    setSearching(!searching);
    if (!searching) requestAnimationFrame(() => searchRef.current?.focus());
  };

  const renderItem = (p) => (
    <ProductItem
      key={p.id}
      product={p}
      onToggle={onToggle}
      onEdit={onEdit}
      onDelete={onDelete}
      readOnly={readOnly}
      currentUserId={currentUserId}
    />
  );

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-wrap items-center gap-2 sm:gap-y-3">
          <div className={cn('relative min-w-0 flex-1', compact && 'max-sm:order-4 max-sm:basis-full', compact && !searching && 'max-sm:hidden')}>
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              ref={searchRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar na lista"
              aria-label="Buscar na lista"
              className="pl-9 pr-9 [&::-webkit-search-cancel-button]:hidden"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Limpar busca"
                className="absolute right-0.5 top-1/2 grid h-9 w-9 -translate-y-1/2 place-content-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          {compact && (
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleSearch}
              aria-expanded={searching}
              aria-label={searching ? 'Fechar busca' : 'Abrir busca'}
              className="max-sm:order-2 sm:hidden"
            >
              {searching ? <X /> : <Search />}
            </Button>
          )}
          {!readOnly && (
          <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Ações da lista" className="max-sm:order-3 max-sm:-ml-2">
                <MoreHorizontal />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onSelect={onCheckAll}>
                <CheckCheck /> Marcar todos como pegos
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={onUncheckAll}>
                <RotateCcw /> Desmarcar todos
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={onClearPrices}>
                <Eraser /> Limpar valores
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem destructive onSelect={onClear}>
                <Trash2 /> Esvaziar lista
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          )}

        {compact && (
          <div className="scrollbar-none -ml-3 flex min-w-0 flex-1 gap-2 overflow-x-auto pl-3 max-sm:order-1 sm:ml-0 sm:basis-full sm:flex-wrap sm:pl-0">
            <CategoryChip active={activeCategory === 'todos'} onClick={() => setCategory('todos')}>
              Todos
            </CategoryChip>
            {categories.map((cat) => {
              const info = resolveCategory(cat, custom);
              return (
                <CategoryChip key={cat} active={activeCategory === cat} onClick={() => setCategory(activeCategory === cat ? 'todos' : cat)}>
                  <span aria-hidden>{info.emoji}</span>
                  {info.label}
                </CategoryChip>
              );
            })}
          </div>
        )}
      </div>

      {filtered.length === 0 && (
        <div className="py-8 text-center text-sm text-muted-foreground">
          Nenhum item encontrado{query.trim() && <> para &ldquo;{query.trim()}&rdquo;</>}.
        </div>
      )}

      {pending.length > 0 && (
        <section>
          <SectionTitle title="A pegar" count={pending.length} />
          {pendingGroups.map((group) => (
            <CategoryGroup key={group.key} group={group} readOnly={readOnly} renderItem={renderItem} headed={pendingGroups.length > 1 || !group.info.isDefault} />
          ))}
        </section>
      )}

      {collected.length > 0 && (
        <section>
          <SectionTitle title="No carrinho" count={collected.length} />
          <ul>
            <AnimatePresence initial={false}>{collected.map(renderItem)}</AnimatePresence>
          </ul>
        </section>
      )}
    </div>
  );
}

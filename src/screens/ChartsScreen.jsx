import { useMemo, useState } from 'react';
import { useCategories } from '@/categories/categories-context';
import { PageBody, PageHeader } from '@/components/app/PageHeader';
import CategoryDonut from '@/components/charts/CategoryDonut';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { usePageTitle } from '@/hooks/usePageTitle';
import { useStore } from '@/stores/store-context';
import { categoryChartColor, resolveCategory } from '@/utils/categoryUtils';
import { formatBRL } from '@/utils/currencyUtils';
import { lineTotal } from '@/utils/quantityUtils';
import { moveRadio } from '@/lib/radioKeys';
import { cn } from '@/lib/utils';

const METRICS = [
  { value: 'items', label: 'Itens' },
  { value: 'value', label: 'Valor' },
];

function Stat({ label, value, strong }) {
  return (
    <div className="min-w-0 rounded-xl border bg-card px-4 py-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className={cn('mt-0.5 truncate font-display tabular-nums', strong ? 'text-xl font-semibold sm:text-2xl' : 'text-lg font-medium')}>
        {value}
      </p>
    </div>
  );
}

function MetricToggle({ value, onChange }) {
  return (
    <div role="radiogroup" onKeyDown={moveRadio} aria-label="O que mostrar no gráfico" className="inline-flex rounded-lg bg-muted p-0.5">
      {METRICS.map((metric) => (
        <button
          key={metric.value}
          type="button"
          role="radio"
          aria-checked={value === metric.value}
          onClick={() => onChange(metric.value)}
          className={cn(
            'h-10 rounded-md px-3 text-xs font-medium text-muted-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 lg:h-8',
            value === metric.value && 'bg-card text-foreground'
          )}
        >
          {metric.label}
        </button>
      ))}
    </div>
  );
}

export default function ChartsScreen() {
  usePageTitle('Gráficos');
  const store = useStore();
  const { custom } = useCategories();
  const { owned, shared, currentList, products } = store;
  const [metric, setMetric] = useState('value');

  const lists = useMemo(() => [...owned, ...shared], [owned, shared]);

  const stats = useMemo(() => {
    const priced = lineTotal;
    const total = products.reduce((sum, product) => sum + priced(product), 0);
    const inCart = products.filter((product) => product.collected).reduce((sum, product) => sum + priced(product), 0);
    const collected = products.filter((product) => product.collected).length;
    return { total, inCart, remaining: total - inCart, collected, count: products.length };
  }, [products]);

  const hasValue = stats.total > 0;
  const activeMetric = hasValue ? metric : 'items';

  const slices = useMemo(() => {
    const groups = new Map();
    for (const product of products) {
      const category = resolveCategory(product.category, custom);
      const entry = groups.get(category.key) ?? { category, items: 0, value: 0 };
      entry.items += 1;
      entry.value += lineTotal(product);
      groups.set(category.key, entry);
    }
    return [...groups.values()]
      .map(({ category, items, value }) => ({
        key: category.key,
        label: category.label,
        emoji: category.emoji,
        color: categoryChartColor(category),
        value: activeMetric === 'items' ? items : value,
      }))
      .filter((slice) => slice.value > 0)
      .sort((a, b) => b.value - a.value);
  }, [products, custom, activeMetric]);

  const sliceTotal = slices.reduce((sum, slice) => sum + slice.value, 0);
  const format = (value) => (activeMetric === 'items' ? `${value}` : formatBRL(value));

  const listPicker = store.ready && currentList && (
    <Select value={currentList.id} onValueChange={store.selectList}>
      <SelectTrigger aria-label="Escolher a lista do gráfico" className="w-full sm:w-64">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {lists.map((list) => (
          <SelectItem key={list.id} value={list.id}>
            {list.name}
            {list.role !== 'owner' && list.owner ? ` · de ${list.owner.name}` : ''}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );

  const progress = stats.count ? Math.round((stats.collected / stats.count) * 100) : 0;

  return (
    <>
      <PageHeader title="Gráficos" description="Para onde vai o dinheiro de cada lista." actions={listPicker} actionsClassName="w-full sm:w-auto" />
      <PageBody className="space-y-6">
        {!store.ready ? (
          <p className="py-16 text-center text-sm text-muted-foreground">Carregando suas listas...</p>
        ) : lists.length === 0 || !currentList ? (
          <p className="rounded-xl border border-dashed bg-card px-4 py-16 text-center text-sm text-muted-foreground">
            Crie uma lista para ver os gráficos dela.
          </p>
        ) : stats.count === 0 ? (
          <p className="rounded-xl border border-dashed bg-card px-4 py-16 text-center text-sm text-muted-foreground">
            Esta lista ainda não tem itens. Adicione itens para ver o gráfico.
          </p>
        ) : (
          <>
            <section className="grid grid-cols-2 gap-3 xl:grid-cols-4" aria-label="Resumo da lista">
              <Stat label="Valor da lista" value={hasValue ? formatBRL(stats.total) : 'Sem preço'} strong />
              <Stat label="No carrinho" value={hasValue ? formatBRL(stats.inCart) : 'Sem preço'} strong />
              <Stat label="Falta pegar" value={hasValue ? formatBRL(stats.remaining) : 'Sem preço'} strong />
              <div className="min-w-0 rounded-xl border bg-card px-4 py-3">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="text-xs text-muted-foreground">Itens pegos</p>
                  <p className="text-xs tabular-nums text-muted-foreground">{progress}%</p>
                </div>
                <p className="mt-0.5 font-display text-2xl font-semibold tabular-nums">
                  {stats.collected} <span className="text-base font-medium text-muted-foreground">de {stats.count}</span>
                </p>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
                  <div className="h-full rounded-full bg-success" style={{ width: `${progress}%` }} />
                </div>
              </div>
            </section>

            {!hasValue && (
              <p className="rounded-xl border bg-card px-4 py-3 text-sm text-muted-foreground">
                Nenhum item desta lista tem valor. Informe o valor unitário nos itens para ver os totais em reais.
              </p>
            )}

            <section className="rounded-xl border bg-card" aria-label="Itens por categoria">
              <div className="flex items-center justify-between gap-3 border-b px-5 py-4">
                <div>
                  <h2 className="font-display text-base font-semibold">Por categoria</h2>
                  <p className="mt-0.5 text-sm text-muted-foreground">
                    {activeMetric === 'items' ? 'Quantidade de itens' : 'Valor'} em cada categoria da lista.
                  </p>
                </div>
                {hasValue && <MetricToggle value={metric} onChange={setMetric} />}
              </div>

              {slices.length > 0 ? (
                <div className="grid grid-cols-[minmax(0,1fr)] items-center gap-8 p-4 sm:p-6 lg:grid-cols-[320px_minmax(0,1fr)]">
                  <CategoryDonut
                    slices={slices}
                    total={sliceTotal}
                    centerValue={activeMetric === 'items' ? `${sliceTotal}` : formatBRL(sliceTotal)}
                    centerLabel={activeMetric === 'items' ? (sliceTotal === 1 ? 'item' : 'itens') : 'em valor'}
                    label={`Distribuição ${activeMetric === 'items' ? 'de itens' : 'de valor'} por categoria`}
                  />
                  <ul className="space-y-3">
                    {slices.map((slice) => {
                      const share = Math.round((slice.value / sliceTotal) * 100);
                      return (
                        <li key={slice.key} className="text-sm">
                          <div className="flex items-center gap-3">
                            <span aria-hidden="true">{slice.emoji}</span>
                            <span className="min-w-0 flex-1 truncate font-medium">{slice.label}</span>
                            <span className="w-12 text-right tabular-nums text-muted-foreground">{share}%</span>
                            <span className="w-24 text-right font-medium tabular-nums">{format(slice.value)}</span>
                          </div>
                          <div className="ml-7 mt-1.5 h-2 overflow-hidden rounded-full bg-muted">
                            <div className="h-full rounded-full" style={{ width: `${share}%`, backgroundColor: slice.color }} />
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ) : (
                <p className="py-10 text-center text-sm text-muted-foreground">Sem dados para este gráfico.</p>
              )}
            </section>
          </>
        )}
      </PageBody>
    </>
  );
}

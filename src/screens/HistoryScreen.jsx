import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, Download, Lock, ReceiptText, Store, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { PageBody, PageHeader } from '@/components/app/PageHeader';
import ConfirmModal from '@/components/modals/ConfirmModal';
import { Button } from '@/components/ui/button';
import { usePageTitle } from '@/hooks/usePageTitle';
import { api } from '@/lib/api';
import { buildMonths, monthKey, monthLong, monthShort, purchasesToCsv } from '@/lib/history';
import { APP_HOME } from '@/lib/routes';
import { requestUpgrade } from '@/lib/upgrade';
import { moveRadio } from '@/lib/radioKeys';
import { cn } from '@/lib/utils';
import { useStore } from '@/stores/store-context';
import { resolveCategory } from '@/utils/categoryUtils';
import { formatBRL } from '@/utils/currencyUtils';
import { formatQuantity } from '@/utils/quantityUtils';

const money = (cents) => formatBRL(cents / 100);
const dayFormat = new Intl.DateTimeFormat('pt-BR', { weekday: 'short', day: '2-digit', month: 'short' });
const plural = (count, one, many) => `${count} ${count === 1 ? one : many}`;

function Stat({ label, value, hint }) {
  return (
    <div className="min-w-0 rounded-xl border bg-card px-4 py-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-0.5 truncate font-display text-xl font-semibold tabular-nums sm:text-2xl">{value}</p>
      {hint && <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

function MonthBars({ months, selected, onSelect }) {
  const max = Math.max(...months.map((month) => month.totalCents), 1);
  const scroller = useRef(null);

  useEffect(() => {
    const node = scroller.current;
    if (node) node.scrollLeft = node.scrollWidth;
  }, []);

  return (
    <div ref={scroller} role="radiogroup" onKeyDown={moveRadio} aria-label="Escolher o mês" className="scrollbar-none -mx-1 flex items-end gap-1 overflow-x-auto px-1 sm:gap-2">
      {months.map((month) => {
        const active = month.key === selected;
        return (
          <button
            key={month.key}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={`${monthLong(month.key)}: ${money(month.totalCents)} em ${plural(month.count, 'compra', 'compras')}`}
            title={`${monthLong(month.key)}: ${money(month.totalCents)}`}
            onClick={() => onSelect(month.key)}
            className="group flex min-w-11 flex-1 sm:min-w-0 flex-col items-center gap-2 rounded-lg p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
          >
            <span className={cn('h-4 max-w-full truncate text-[11px] tabular-nums', active ? 'font-medium text-foreground' : 'text-muted-foreground')}>
              {month.totalCents > 0 ? Math.round(month.totalCents / 100).toLocaleString('pt-BR') : ''}
            </span>
            <span className="flex h-32 w-full items-end justify-center border-b">
              <span
                className={cn(
                  'w-full max-w-10 rounded-t transition-colors',
                  active ? 'bg-primary' : 'bg-primary/30 group-hover:bg-primary/50',
                  month.totalCents === 0 && 'bg-transparent group-hover:bg-transparent'
                )}
                style={{ height: `${Math.max((month.totalCents / max) * 100, month.totalCents > 0 ? 3 : 0)}%` }}
              />
            </span>
            <span className={cn('text-xs', active ? 'font-medium text-foreground' : 'text-muted-foreground')}>{monthShort(month.key)}</span>
          </button>
        );
      })}
    </div>
  );
}

function CategorySpend({ rows, month }) {
  const entries = rows
    .filter((row) => row.month === month)
    .map((row) => {
      const known = resolveCategory(row.category);
      return { key: row.category, label: row.name ?? known.label, emoji: row.emoji ?? known.emoji, total: row.total };
    })
    .sort((a, b) => b.total - a.total);
  const total = entries.reduce((sum, entry) => sum + entry.total, 0);

  return (
    <section className="rounded-xl border bg-card p-5" aria-label="Gastos por categoria">
      <h2 className="font-display text-base font-semibold">Para onde foi o dinheiro</h2>
      <p className="mt-0.5 text-sm text-muted-foreground first-letter:uppercase">{monthLong(month)}</p>
      {entries.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">Nenhum gasto com preço neste mês.</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {entries.map((entry) => (
            <li key={entry.key} className="text-sm">
              <div className="flex items-center gap-2">
                <span aria-hidden="true">{entry.emoji}</span>
                <span className="min-w-0 flex-1 truncate font-medium">{entry.label}</span>
                <span className="text-xs tabular-nums text-muted-foreground">{Math.round((entry.total / total) * 100)}%</span>
                <span className="w-24 text-right font-medium tabular-nums">{money(entry.total)}</span>
              </div>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted">
                <div className="h-full rounded-full bg-primary" style={{ width: `${(entry.total / entries[0].total) * 100}%` }} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function PurchaseRow({ purchase, onDelete }) {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState(null);
  const [failed, setFailed] = useState(false);

  const load = () => {
    setFailed(false);
    api(`/v1/purchases/${purchase.id}`)
      .then((data) => setItems(data.items))
      .catch(() => setFailed(true));
  };

  const toggle = () => {
    if (!open && !items) load();
    setOpen((value) => !value);
  };

  return (
    <li>
      <button
        type="button"
        onClick={toggle}
        aria-expanded={open}
        className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition-colors hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring/50 sm:px-5"
      >
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-medium">{purchase.store || purchase.listName}</span>
          <span className="block truncate text-xs text-muted-foreground">
            {[
              dayFormat.format(purchase.finishedAt).replaceAll('.', ''),
              plural(purchase.itemCount, 'item', 'itens'),
              purchase.store ? purchase.listName : null,
              purchase.finishedBy ? `por ${purchase.finishedBy}` : null,
            ]
              .filter(Boolean)
              .join(' · ')}
          </span>
        </span>
        <span className="font-display text-base font-semibold tabular-nums">{money(purchase.totalCents)}</span>
        <ChevronDown className={cn('h-4 w-4 shrink-0 text-muted-foreground transition-transform', open && 'rotate-180')} aria-hidden="true" />
      </button>
      {open && (
        <div className="border-t bg-surface/60 px-4 py-3 sm:px-5">
          {failed ? (
            <Button variant="outline" size="sm" onClick={load}>
              Não carregou. Tentar de novo
            </Button>
          ) : !items ? (
            <p className="text-sm text-muted-foreground">Carregando itens...</p>
          ) : (
            <ul className="space-y-2">
              {items.map((item) => (
                <li key={item.id} className="flex items-baseline gap-3 text-sm">
                  <span className="min-w-0 flex-1 break-words">
                    {item.name} <span className="text-xs text-muted-foreground">{formatQuantity(item)}</span>
                  </span>
                  <span className="shrink-0 tabular-nums text-muted-foreground">{item.totalCents > 0 ? money(item.totalCents) : 'sem preço'}</span>
                </li>
              ))}
            </ul>
          )}
          {purchase.canDelete && (
            <Button variant="ghost" size="sm" className="-ml-3 mt-3 text-muted-foreground hover:text-destructive" onClick={() => onDelete(purchase)}>
              <Trash2 /> Apagar do histórico
            </Button>
          )}
        </div>
      )}
    </li>
  );
}

function UpgradeCard({ data }) {
  if (data.plan === 'premium') return null;
  const free = data.plan === 'free';
  return (
    <section className="flex flex-col gap-4 rounded-xl border bg-primary-soft p-5 text-accent-foreground sm:flex-row sm:items-center">
      <Lock className="h-5 w-5 shrink-0" aria-hidden="true" />
      <div className="min-w-0 flex-1 text-sm">
        <p className="font-medium">
          {data.hiddenCount > 0
            ? `${plural(data.hiddenCount, 'compra mais antiga está guardada', 'compras mais antigas estão guardadas')}`
            : free
              ? 'No plano Grátis você vê os últimos 30 dias'
              : 'No plano Plus você vê os últimos 12 meses'}
        </p>
        <p className="mt-0.5">
          {free
            ? 'Com o Plus você compara 12 meses e vê o último preço pago de cada produto.'
            : 'Com o Premium o histórico não tem limite e você exporta tudo em planilha.'}
        </p>
      </div>
      <Button asChild className="shrink-0">
        <Link to={`${APP_HOME}/planos`}>Ver planos</Link>
      </Button>
    </section>
  );
}

const monthName = (key) => monthLong(key).replace(/ de \d{4}$/, '');

function EmptyHistory() {
  return (
    <section className="rounded-xl border bg-card px-6 py-14 text-center">
      <span className="mx-auto grid h-12 w-12 place-content-center rounded-full bg-primary-soft text-accent-foreground">
        <ReceiptText className="h-6 w-6" aria-hidden="true" />
      </span>
      <h2 className="mt-4 font-display text-xl font-semibold">Seu histórico começa na próxima compra</h2>
      <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
        Marque os itens conforme coloca no carrinho e toque em “Finalizar compra”. Aqui você vê quanto gastou em cada mês e em quê.
      </p>
      <Button asChild className="mt-6">
        <Link to={APP_HOME}>Ir para minhas listas</Link>
      </Button>
    </section>
  );
}

function HistoryContent({ data, onDeleted }) {
  const [now] = useState(() => Date.now());
  const months = useMemo(() => buildMonths(data.purchases, now, data.plan === 'free' ? 6 : 12), [data, now]);
  const [selected, setSelected] = useState(() => monthKey(data.purchases[0]?.finishedAt ?? now));
  const [removing, setRemoving] = useState(null);

  const index = months.findIndex((month) => month.key === selected);
  const current = months[index] ?? months.at(-1);
  const previous = months[index - 1];
  const difference = previous?.totalCents > 0 && current.totalCents > 0 ? current.totalCents - previous.totalCents : null;
  const visible = data.purchases.filter((purchase) => monthKey(purchase.finishedAt) === current.key);

  const remove = async () => {
    try {
      await api(`/v1/purchases/${removing.id}`, { method: 'DELETE' });
      onDeleted(removing.id);
      toast('Compra apagada do histórico.');
    } catch (error) {
      toast.error(error.message);
      throw error;
    }
  };

  return (
    <>
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4" aria-label="Resumo do mês">
        <Stat label={`Gasto em ${monthName(current.key)}`} value={money(current.totalCents)} />
        <Stat label="Compras no mês" value={current.count} />
        <Stat label="Média por compra" value={current.count > 0 ? money(current.totalCents / current.count) : 'Sem dados'} />
        <Stat
          label="Comparação"
          value={difference === null ? 'Sem dados' : `${difference > 0 ? '+' : ''}${money(difference)}`}
          hint={difference === null ? null : difference === 0 ? `igual a ${monthName(previous.key)}` : `${difference > 0 ? 'a mais' : 'a menos'} que em ${monthName(previous.key)}`}
        />
      </section>

      <div className="grid gap-4 xl:grid-cols-2 xl:items-start [&>*]:min-w-0">
        <section className="rounded-xl border bg-card p-5" aria-label="Gasto por mês">
          <h2 className="font-display text-base font-semibold">Gasto por mês</h2>
          <p className="mb-4 mt-0.5 text-sm text-muted-foreground">Em reais. Toque em um mês para ver os detalhes.</p>
          <MonthBars months={months} selected={current.key} onSelect={setSelected} />
        </section>
        <CategorySpend rows={data.categories} month={current.key} />
      </div>

      <section className="overflow-hidden rounded-xl border bg-card" aria-label="Compras do mês">
        <h2 className="border-b px-4 py-4 font-display text-base font-semibold sm:px-5">Compras de {monthLong(current.key)}</h2>
        {visible.length > 0 ? (
          <ul className="divide-y">
            {visible.map((purchase) => (
              <PurchaseRow key={purchase.id} purchase={purchase} onDelete={setRemoving} />
            ))}
          </ul>
        ) : (
          <p className="flex items-center justify-center gap-2 py-10 text-sm text-muted-foreground">
            <Store className="h-4 w-4" aria-hidden="true" /> Nenhuma compra neste mês.
          </p>
        )}
      </section>

      <UpgradeCard data={data} />

      <ConfirmModal
        open={Boolean(removing)}
        onOpenChange={(open) => !open && setRemoving(null)}
        title="Apagar esta compra?"
        description={`A compra de ${money(removing?.totalCents ?? 0)} sai do histórico e dos totais. Isso não pode ser desfeito.`}
        confirmLabel="Apagar"
        busyLabel="Apagando..."
        onConfirm={remove}
      />
    </>
  );
}

export default function HistoryScreen() {
  usePageTitle('Histórico');
  const { mode } = useStore();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    setError('');
    return api('/v1/purchases')
      .then(setData)
      .catch((err) => setError(err.message));
  }, []);

  useEffect(() => {
    if (mode !== 'cloud') return undefined;
    let cancelled = false;
    api('/v1/purchases')
      .then((next) => !cancelled && setData(next))
      .catch((err) => !cancelled && setError(err.message));
    return () => {
      cancelled = true;
    };
  }, [mode]);

  const onDeleted = () => load();

  const exportCsv = () => {
    if (data.plan !== 'premium') {
      requestUpgrade({ code: 'EXPORT_LOCKED' });
      return;
    }
    const url = URL.createObjectURL(new Blob([`\uFEFF${purchasesToCsv(data.purchases)}`], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'historico-ta-na-lista.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const hasPurchases = data?.purchases.length > 0;

  return (
    <>
      <PageHeader
        title="Histórico"
        description="Quanto você gastou, onde e em quê."
        actions={
          hasPurchases && (
            <Button variant="outline" onClick={exportCsv}>
              {data.plan === 'premium' ? <Download /> : <Lock />} Exportar
            </Button>
          )
        }
      />
      <PageBody className="space-y-4">
        {mode !== 'cloud' ? (
          <p className="py-16 text-center text-sm text-muted-foreground">Entre na sua conta para guardar o histórico das compras.</p>
        ) : error && !data ? (
          <div className="py-16 text-center">
            <p className="text-sm text-muted-foreground">{error}</p>
            <Button variant="outline" className="mt-4" onClick={load}>
              Tentar de novo
            </Button>
          </div>
        ) : !data ? (
          <p className="py-16 text-center text-sm text-muted-foreground">Carregando seu histórico...</p>
        ) : hasPurchases ? (
          <HistoryContent data={data} onDeleted={onDeleted} />
        ) : (
          <>
            <EmptyHistory />
            {data.hiddenCount > 0 && <UpgradeCard data={data} />}
          </>
        )}
      </PageBody>
    </>
  );
}

import { ReceiptText, Share2, Users } from 'lucide-react';
import BudgetCard from '@/components/app/BudgetCard';
import { Button } from '@/components/ui/button';
import { formatBRL } from '@/utils/currencyUtils';
import { lineTotal } from '@/utils/quantityUtils';

function Row({ label, value, strong }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className={strong ? 'font-display text-xl font-semibold tabular-nums' : 'text-sm font-medium tabular-nums'}>{value}</dd>
    </div>
  );
}

function Kbd({ children }) {
  return <kbd className="rounded border bg-muted px-1.5 py-0.5 font-sans text-[11px] font-medium text-foreground">{children}</kbd>;
}

export default function ListSummary({ list, products, onShare, canEdit, onBudget, onFinish }) {
  const total = products.reduce((sum, p) => sum + lineTotal(p), 0);
  const inCart = products.filter((p) => p.collected).reduce((sum, p) => sum + lineTotal(p), 0);
  const collected = products.filter((p) => p.collected).length;
  const progress = products.length ? Math.round((collected / products.length) * 100) : 0;
  const members = list.role === 'owner' ? (list.memberCount ?? 0) : 0;

  return (
    <div className="space-y-4">
      <section className="rounded-xl border bg-card p-5" aria-label="Resumo da lista">
        <h2 className="font-display text-base font-semibold">Resumo</h2>
        <div className="mt-4">
          <div className="flex items-baseline justify-between text-sm">
            <span className="text-muted-foreground">Progresso</span>
            <span className="font-medium tabular-nums">
              {collected} de {products.length}
            </span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
            <div className="h-full rounded-full bg-success transition-[width] duration-300" style={{ width: `${progress}%` }} />
          </div>
        </div>
        <dl className="mt-5 space-y-2.5 border-t pt-4">
          <Row label="Total da lista" value={formatBRL(total)} strong />
          <Row label="No carrinho" value={formatBRL(inCart)} />
          <Row label="Falta pegar" value={formatBRL(Math.max(0, total - inCart))} />
        </dl>
        {onFinish && (
          <Button className="mt-5 w-full" onClick={onFinish} disabled={collected === 0}>
            <ReceiptText /> Finalizar compra
          </Button>
        )}
        {onFinish && collected === 0 && (
          <p className="mt-2 text-center text-xs text-muted-foreground">Marque o que já está no carrinho para finalizar.</p>
        )}
      </section>

      <BudgetCard key={list.id} budget={(list.budgetCents ?? 0) / 100} total={total} canEdit={canEdit} onSave={onBudget} />

      {(members > 0 || list.role !== 'owner') && (
      <section className="rounded-xl border bg-card p-5" aria-label="Compartilhamento">
        <h2 className="flex items-center gap-2 font-display text-base font-semibold">
          <Users className="h-4 w-4 text-muted-foreground" /> Compartilhamento
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          {list.role !== 'owner'
            ? `Lista de ${list.owner?.name ?? 'outra pessoa'}.`
            : `Compartilhada com ${members} ${members === 1 ? 'pessoa' : 'pessoas'}.`}
        </p>
        <Button variant="outline" size="sm" className="mt-4 w-full" onClick={onShare}>
          <Share2 /> {list.role === 'owner' ? 'Gerenciar' : 'Ver participantes'}
        </Button>
      </section>
      )}

      {canEdit && (
        <p className="px-1 text-xs text-muted-foreground">
          Atalhos: <Kbd>N</Kbd> novo item · <Kbd>/</Kbd> buscar
        </p>
      )}
    </div>
  );
}

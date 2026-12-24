import { useState } from 'react';
import { Pencil, Target, TriangleAlert } from 'lucide-react';
import CurrencyInput from '@/components/form/CurrencyInput';
import { Button } from '@/components/ui/button';
import { budgetStatus } from '@/lib/budget';
import { cn } from '@/lib/utils';
import { centsToReais, formatBRL, reaisToCents } from '@/utils/currencyUtils';

export function BudgetBar({ status, className }) {
  return (
    <div
      role="progressbar"
      aria-label="Quanto do orçamento já foi usado"
      aria-valuenow={Math.min(status.used, 100)}
      aria-valuemin={0}
      aria-valuemax={100}
      className={cn('h-2 overflow-hidden rounded-full bg-muted', className)}
    >
      <div
        className={cn('h-full rounded-full transition-[width] duration-300', status.level === 'over' ? 'bg-destructive' : 'bg-primary')}
        style={{ width: `${Math.min(status.used, 100)}%` }}
      />
    </div>
  );
}

export function BudgetForm({ budget, onSave, onClose }) {
  const [cents, setCents] = useState(reaisToCents(budget));
  const [busy, setBusy] = useState(false);

  const save = async (value) => {
    setBusy(true);
    const saved = await onSave(value);
    setBusy(false);
    if (saved !== false) onClose();
  };

  return (
    <form
      className="mt-3 space-y-3"
      onSubmit={(event) => {
        event.preventDefault();
        save(centsToReais(cents) || null);
      }}
    >
      <CurrencyInput value={cents} onChange={setCents} aria-label="Orçamento da lista em reais" autoFocus />
      <div className="flex flex-wrap gap-2">
        <Button type="submit" size="sm" disabled={busy}>
          Salvar
        </Button>
        <Button type="button" size="sm" variant="ghost" onClick={onClose} disabled={busy}>
          Cancelar
        </Button>
        {budget > 0 && (
          <Button type="button" size="sm" variant="ghost" className="ml-auto text-muted-foreground" onClick={() => save(null)} disabled={busy}>
            Remover
          </Button>
        )}
      </div>
    </form>
  );
}

export default function BudgetCard({ budget, total, canEdit, onSave, className }) {
  const [editing, setEditing] = useState(false);
  const status = budgetStatus(budget, total);
  if (!status && !canEdit) return null;

  return (
    <section className={cn('rounded-xl border bg-card p-5', className)} aria-label="Orçamento">
      <div className="flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 font-display text-base font-semibold">
          <Target className="h-4 w-4 text-muted-foreground" aria-hidden="true" /> Orçamento
        </h2>
        {status && canEdit && !editing && (
          <Button variant="ghost" size="icon-sm" onClick={() => setEditing(true)} aria-label="Alterar orçamento">
            <Pencil />
          </Button>
        )}
      </div>
      {editing ? (
        <BudgetForm budget={budget} onSave={onSave} onClose={() => setEditing(false)} />
      ) : status ? (
        <div className="mt-3 space-y-2" aria-live="polite">
          <BudgetBar status={status} />
          <p className="text-sm text-muted-foreground">
            {formatBRL(total)} de <span className="font-medium text-foreground">{formatBRL(budget)}</span>
          </p>
          <p className={cn('flex items-center gap-1.5 text-sm font-medium', status.level === 'over' && 'text-destructive')}>
            {status.level !== 'ok' && <TriangleAlert className="h-4 w-4 shrink-0" aria-hidden="true" />}
            {status.level === 'over' ? `Passou ${formatBRL(-status.remaining)} do orçamento` : `Ainda cabem ${formatBRL(status.remaining)}`}
          </p>
        </div>
      ) : (
        <>
          <p className="mt-2 text-sm text-muted-foreground">Defina quanto quer gastar e veja o que ainda cabe antes do caixa.</p>
          <Button variant="outline" size="sm" className="mt-4 w-full" onClick={() => setEditing(true)}>
            Definir orçamento
          </Button>
        </>
      )}
    </section>
  );
}

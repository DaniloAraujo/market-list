import { useState } from 'react';
import { ReceiptText, RotateCcw, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import Field from '@/components/form/Field';
import { Input } from '@/components/ui/input';
import { moveRadio } from '@/lib/radioKeys';
import { cn } from '@/lib/utils';
import { formatBRL } from '@/utils/currencyUtils';
import { lineTotal } from '@/utils/quantityUtils';

const MODES = [
  { value: 'remove', Icon: Trash2, label: 'Tirar da lista', hint: 'O que você comprou sai. O que faltou continua.' },
  { value: 'uncheck', Icon: RotateCcw, label: 'Repetir na próxima', hint: 'Tudo volta desmarcado para a próxima compra.' },
];

function FinishForm({ collected, pendingCount, onConfirm, onClose }) {
  const [store, setStore] = useState('');
  const [mode, setMode] = useState('remove');
  const [busy, setBusy] = useState(false);
  const total = collected.reduce((sum, product) => sum + lineTotal(product), 0);
  const unpriced = collected.filter((product) => !(product.unitPrice > 0)).length;

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    const done = await onConfirm({ store: store.trim(), mode });
    setBusy(false);
    if (done) onClose();
  };

  return (
    <form onSubmit={submit} className="space-y-5">
      <dl className="grid grid-cols-2 gap-3 rounded-xl bg-muted p-4">
        <div>
          <dt className="text-xs text-muted-foreground">Total da compra</dt>
          <dd className="font-display text-2xl font-semibold tabular-nums">{formatBRL(total)}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">No carrinho</dt>
          <dd className="font-display text-2xl font-semibold tabular-nums">
            {collected.length} {collected.length === 1 ? 'item' : 'itens'}
          </dd>
        </div>
      </dl>
      {(unpriced > 0 || pendingCount > 0) && (
        <p className="text-xs text-muted-foreground">
          {unpriced > 0 && `${unpriced} ${unpriced === 1 ? 'item está' : 'itens estão'} sem preço e não ${unpriced === 1 ? 'entra' : 'entram'} no total. `}
          {pendingCount > 0 && `${pendingCount} ${pendingCount === 1 ? 'item ainda não foi marcado e fica' : 'itens ainda não foram marcados e ficam'} na lista.`}
        </p>
      )}
      <Field label="Onde você comprou" optional>
        <Input value={store} onChange={(event) => setStore(event.target.value)} maxLength={60} placeholder="Ex: Mercado do bairro" />
      </Field>
      <div role="radiogroup" onKeyDown={moveRadio} aria-label="O que fazer com os itens comprados" className="grid gap-2 sm:grid-cols-2">
        {MODES.map(({ value, Icon, label, hint }) => (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={mode === value}
            onClick={() => setMode(value)}
            className={cn(
              'rounded-lg border p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50',
              mode === value ? 'border-foreground bg-muted' : 'hover:bg-muted/60'
            )}
          >
            <span className="flex items-center gap-2 text-sm font-medium">
              <Icon className="h-4 w-4" aria-hidden="true" /> {label}
            </span>
            <span className="mt-1 block text-xs text-muted-foreground">{hint}</span>
          </button>
        ))}
      </div>
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button type="button" variant="ghost" onClick={onClose} disabled={busy}>
          Voltar para a lista
        </Button>
        <Button type="submit" disabled={busy || collected.length === 0}>
          <ReceiptText /> {busy ? 'Salvando...' : 'Finalizar compra'}
        </Button>
      </div>
    </form>
  );
}

export default function FinishPurchaseModal({ open, onOpenChange, products, onConfirm }) {
  const collected = products.filter((product) => product.collected);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Finalizar compra</DialogTitle>
          <DialogDescription>Guardamos o que você comprou e quanto gastou no seu histórico.</DialogDescription>
        </DialogHeader>
        {open && (
          <FinishForm
            collected={collected}
            pendingCount={products.length - collected.length}
            onConfirm={onConfirm}
            onClose={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

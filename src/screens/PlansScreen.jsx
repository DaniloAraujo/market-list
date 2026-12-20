import { useCallback, useEffect, useState } from 'react';
import { Check, ExternalLink, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { PageBody, PageHeader } from '@/components/app/PageHeader';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { API_ENABLED, api } from '@/lib/api';
import { formatCents, formatDay, PERIODS, PLAN_FEATURES, pluralLists } from '@/lib/plans';
import { useStore } from '@/stores/store-context';
import { cn } from '@/lib/utils';

const maskDocument = (value) => {
  const digits = value.replace(/\D/g, '').slice(0, 14);
  if (digits.length <= 11) {
    return digits.replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d{1,2})$/, '$1-$2');
  }
  return digits
    .replace(/^(\d{2})(\d)/, '$1.$2')
    .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/\.(\d{3})(\d)/, '.$1/$2')
    .replace(/(\d{4})(\d)/, '$1-$2');
};

function Feature({ children }) {
  return (
    <li className="flex items-start gap-2 text-sm">
      <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
      <span>{children}</span>
    </li>
  );
}

function PlanCard({ planKey, price, period, current, highlight, action }) {
  const plan = PLAN_FEATURES[planKey];
  const option = PERIODS.find((p) => p.key === period);
  const months = option?.months ?? 1;
  const per = option?.per ?? 'mês';
  return (
    <article
      className={cn(
        'flex flex-col rounded-xl border bg-card p-6',
        highlight && 'border-primary shadow-sm ring-1 ring-primary/30'
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-display text-xl font-semibold tracking-tight">{plan.name}</h2>
        {current && (
          <span className="rounded-full bg-primary-soft px-2.5 py-0.5 text-xs font-medium text-accent-foreground">Seu plano</span>
        )}
      </div>
      <p className="mt-4">
        {price === null ? (
          <span className="font-display text-3xl font-semibold">R$ 0</span>
        ) : (
          <>
            <span className="font-display text-3xl font-semibold">{formatCents(price)}</span>
            <span className="text-sm text-muted-foreground"> / {per}</span>
          </>
        )}
      </p>
      <p className="mt-1 h-5 text-xs text-muted-foreground">
        {price !== null && months > 1 ? `equivale a ${formatCents(Math.round(price / months))} por mês` : ''}
      </p>
      <ul className="mt-5 flex-1 space-y-2.5">
        <Feature>{pluralLists(plan.ownLists, 'própria')}</Feature>
        <Feature>{pluralLists(plan.sharedLists, 'compartilhada')} com você</Feature>
        <Feature>Até {plan.items} itens por lista</Feature>
        <Feature>Compartilhar, gráficos e sincronização</Feature>
      </ul>
      <div className="mt-6">{action}</div>
    </article>
  );
}

function DocumentDialog({ open, onOpenChange, onConfirm, busy }) {
  const [value, setValue] = useState('');
  const submit = (event) => {
    event.preventDefault();
    onConfirm(value);
  };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Informe seu CPF ou CNPJ</DialogTitle>
          <DialogDescription>
            O Asaas, que processa os pagamentos, exige o documento para emitir a cobrança. Pedimos só uma vez.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="cpf-cnpj">CPF ou CNPJ</Label>
            <Input
              id="cpf-cnpj"
              inputMode="numeric"
              autoComplete="off"
              value={value}
              onChange={(event) => setValue(maskDocument(event.target.value))}
              placeholder="000.000.000-00"
              autoFocus
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={busy || value.replace(/\D/g, '').length < 11}>
              {busy && <Loader2 className="animate-spin" />} Continuar para o pagamento
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function StatusCard({ billing, onCancel, busy }) {
  if (billing.billingStatus === 'free' && !billing.selectedPlan) return null;
  const plan = PLAN_FEATURES[billing.limits.plan];
  const selected = billing.selectedPlan ? PLAN_FEATURES[billing.selectedPlan] : null;
  const period = PERIODS.find((p) => p.key === billing.period);
  let text;
  if (billing.billingStatus === 'active' && billing.autoRenew) {
    text = `Plano ${plan.name} ativo. Próxima cobrança em ${formatDay(billing.paidUntil)}${billing.priceCents ? ` (${formatCents(billing.priceCents)}, ${period?.label.toLowerCase()})` : ''}.`;
  } else if (billing.billingStatus === 'active') {
    text = `Plano ${plan.name} ativo até ${formatDay(billing.paidUntil)}, sem renovação automática.`;
  } else if (billing.billingStatus === 'grace') {
    text = `O pagamento do plano ${plan.name} venceu. Você tem até ${formatDay(billing.graceEndsAt)} para pagar antes de voltar ao plano Grátis.`;
  } else if (billing.autoRenew && selected) {
    text = `Assinatura do plano ${selected.name} criada. Assim que o pagamento for confirmado, o plano é liberado.`;
  } else {
    text = 'Seu plano pago terminou. Suas listas e itens continuam guardados; assine de novo para liberar tudo.';
  }
  const awaitingPayment = billing.autoRenew && billing.paymentUrl;
  return (
    <section className="flex flex-col gap-4 rounded-xl border bg-card p-5 sm:flex-row sm:items-center">
      <p className="flex-1 text-sm">{text}</p>
      <div className="flex shrink-0 flex-wrap gap-2">
        {awaitingPayment && (
          <Button asChild size="sm">
            <a href={billing.paymentUrl} target="_blank" rel="noreferrer">
              <ExternalLink /> Pagar agora
            </a>
          </Button>
        )}
        {billing.autoRenew && (
          <Button variant="ghost" size="sm" onClick={onCancel} disabled={busy} className="text-muted-foreground">
            Cancelar renovação
          </Button>
        )}
      </div>
    </section>
  );
}

export default function PlansScreen() {
  const store = useStore();
  const [billing, setBilling] = useState(null);
  const [period, setPeriod] = useState('monthly');
  const [pending, setPending] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const data = await api('/v1/billing');
    setBilling(data);
    if (data.period) setPeriod(data.period);
    return data;
  }, []);

  useEffect(() => {
    if (!API_ENABLED || store.mode !== 'cloud') return;
    load().catch((error) => toast.error(error.message));
  }, [load, store.mode]);

  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState !== 'visible' || !billing) return;
      load()
        .then(() => store.refresh?.())
        .catch(() => {});
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, [billing, load, store]);

  const subscribe = async (plan, cpfCnpj) => {
    const paymentWindow = window.open('', '_blank');
    setBusy(true);
    try {
      const data = await api('/v1/billing/subscribe', {
        method: 'POST',
        body: { plan, period, ...(cpfCnpj ? { cpfCnpj } : {}) },
      });
      setBilling(data);
      setPending(null);
      if (data.paymentUrl && paymentWindow) {
        paymentWindow.location.href = data.paymentUrl;
      } else {
        paymentWindow?.close();
      }
      toast.success(
        data.paymentUrl
          ? 'Abrimos a página de pagamento. Assim que o Asaas confirmar, seu plano é liberado.'
          : 'Plano atualizado.'
      );
    } catch (error) {
      paymentWindow?.close();
      const field = error.details?.find?.((detail) => detail.field === 'cpfCnpj');
      if (field && !cpfCnpj) setPending(plan);
      else toast.error(field?.message ?? error.message);
    } finally {
      setBusy(false);
    }
  };

  const choose = (plan) => {
    if (!billing?.hasDocument) setPending(plan);
    else subscribe(plan);
  };

  const cancel = async () => {
    setBusy(true);
    try {
      setBilling(await api('/v1/billing/cancel', { method: 'POST', body: {} }));
      toast('Renovação cancelada. Seu plano continua até o fim do período pago.');
    } catch (error) {
      toast.error(error.message);
    } finally {
      setBusy(false);
    }
  };

  const currentPlan = billing?.limits.plan ?? store.limits?.plan ?? 'free';
  const catalog = billing?.catalog.paid ?? [];
  const priceOf = (planKey) => catalog.find((p) => p.key === planKey)?.prices.find((p) => p.period === period)?.valueCents ?? null;
  const isSelected = (planKey) =>
    billing?.autoRenew && billing.selectedPlan === planKey && billing.period === period;

  const actionFor = (planKey) => {
    if (store.mode !== 'cloud') {
      return (
        <Button className="w-full" variant="outline" disabled>
          Entre na sua conta para assinar
        </Button>
      );
    }
    if (!billing) return <Button className="w-full" variant="outline" disabled>Carregando…</Button>;
    if (!billing.enabled) return <Button className="w-full" variant="outline" disabled>Em breve</Button>;
    if (isSelected(planKey)) {
      return billing.paymentUrl ? (
        <Button asChild className="w-full">
          <a href={billing.paymentUrl} target="_blank" rel="noreferrer">
            <ExternalLink /> Pagar agora
          </a>
        </Button>
      ) : (
        <Button className="w-full" variant="outline" disabled>
          Plano atual
        </Button>
      );
    }
    const label = billing.autoRenew ? `Mudar para ${PLAN_FEATURES[planKey].name}` : `Assinar ${PLAN_FEATURES[planKey].name}`;
    return (
      <Button className="w-full" variant={planKey === 'premium' ? 'default' : 'outline'} onClick={() => choose(planKey)} disabled={busy}>
        {busy && <Loader2 className="animate-spin" />} {label}
      </Button>
    );
  };

  return (
    <>
      <PageHeader title="Planos" description="Mais listas e mais itens para organizar suas compras." />
      <PageBody className="space-y-6">
        {billing && <StatusCard billing={billing} onCancel={cancel} busy={busy} />}

        <div className="flex justify-center">
          <div role="radiogroup" aria-label="Período de cobrança" className="inline-flex rounded-full bg-muted p-1">
            {PERIODS.map((option) => (
              <button
                key={option.key}
                type="button"
                role="radio"
                aria-checked={period === option.key}
                onClick={() => setPeriod(option.key)}
                className={cn(
                  'rounded-full px-3 py-1.5 text-sm font-medium transition-colors sm:px-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50',
                  period === option.key ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
                )}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <PlanCard
            planKey="free"
            price={null}
            period={period}
            current={currentPlan === 'free'}
            action={
              <Button className="w-full" variant="outline" disabled>
                {currentPlan === 'free' ? 'Plano atual' : 'Incluído'}
              </Button>
            }
          />
          {['plus', 'premium'].map((planKey) => (
            <PlanCard
              key={planKey}
              planKey={planKey}
              price={priceOf(planKey) ?? null}
              period={period}
              current={currentPlan === planKey}
              highlight={planKey === 'premium'}
              action={actionFor(planKey)}
            />
          ))}
        </div>

        <p className="mx-auto max-w-2xl text-center text-xs text-muted-foreground">
          Pagamento por Pix, boleto ou cartão, processado pelo Asaas. A cobrança se renova a cada período e você pode cancelar
          quando quiser: o plano continua até o fim do período pago. Se o plano terminar, nada é apagado: as listas e itens além do
          limite ficam bloqueados até você assinar de novo.
        </p>
      </PageBody>

      <DocumentDialog
        open={Boolean(pending)}
        onOpenChange={(open) => !open && setPending(null)}
        busy={busy}
        onConfirm={(value) => subscribe(pending, value)}
      />
    </>
  );
}

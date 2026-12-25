import { useCallback, useEffect, useState } from 'react';
import { Check, ExternalLink, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { PageBody, PageHeader } from '@/components/app/PageHeader';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { API_ENABLED, api } from '@/lib/api';
import ConfirmModal from '@/components/modals/ConfirmModal';
import { usePageTitle } from '@/hooks/usePageTitle';
import { formatCents, formatDay, PERIODS, PLAN_BENEFITS, PLAN_FEATURES, PLAN_PRICES } from '@/lib/plans';
import { useStore } from '@/stores/store-context';
import { moveRadio } from '@/lib/radioKeys';
import SwipeRow, { SWIPE_CARD } from '@/components/landing/SwipeRow';
import { cn } from '@/lib/utils';

const safePaymentUrl = (url) => (url && /^https:\/\//i.test(url) ? url : null);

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

function PlanCard({ planKey, price, period, current, action }) {
  const plan = PLAN_FEATURES[planKey];
  const option = PERIODS.find((p) => p.key === period);
  const months = option?.months ?? 1;
  const featured = planKey === 'plus';
  const saved = price === null ? 0 : PLAN_PRICES[planKey].monthly * months - price;
  return (
    <article className={cn(SWIPE_CARD, 'flex flex-col rounded-xl border bg-card p-6 md:p-5 lg:p-6', featured && 'border-primary sm:shadow-lift')}>
      <div className="flex min-h-6 flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-xl font-semibold tracking-tight">{plan.name}</h2>
        {current ? (
          <span className="rounded-full bg-primary-soft px-2.5 py-1 text-xs font-semibold text-accent-foreground">Seu plano</span>
        ) : (
          featured && <span className="rounded-full bg-primary px-2.5 py-1 text-xs font-semibold text-primary-foreground">Recomendado</span>
        )}
      </div>
      <p className="mt-4 font-display text-3xl font-semibold tabular-nums">
        {formatCents(price === null ? 0 : Math.round(price / months))}
        {price !== null && <span className="font-sans text-sm font-normal text-muted-foreground"> /mês</span>}
      </p>
      <p className="mt-1 min-h-10 text-sm text-muted-foreground">
        {price === null
          ? 'Para sempre, sem cartão.'
          : months > 1
            ? `${formatCents(price)} a cada ${option.per}. Você economiza ${formatCents(saved)}.`
            : 'Cobrado todo mês. Cancele quando quiser.'}
      </p>
      <ul className="mt-5 flex-1 space-y-2.5">
        {PLAN_BENEFITS[planKey].map((benefit) => (
          <Feature key={benefit}>{benefit}</Feature>
        ))}
      </ul>
      <div className="mt-6">{action}</div>
    </article>
  );
}

function DocumentDialog({ open, onOpenChange, onConfirm, busy, error }) {
  const [value, setValue] = useState('');
  const digits = value.replace(/\D/g, '').length;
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
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? 'cpf-cnpj-error' : undefined}
            />
            {error && (
              <p id="cpf-cnpj-error" role="alert" className="text-xs font-medium text-destructive">
                {error}
              </p>
            )}
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={busy || (digits !== 11 && digits !== 14)}>
              {busy && <Loader2 className="animate-spin" />} Continuar para o pagamento
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

const choiceText = ({ plan, period }) =>
  `${PLAN_FEATURES[plan].name} ${PERIODS.find((option) => option.key === period)?.label.toLowerCase() ?? ''}`.trim();

function statusText(billing) {
  if (billing.billingStatus === 'grace' && !billing.autoRenew) {
    const ended = billing.complimentary ? 'Seu período grátis do plano' : 'Seu plano';
    return `${ended} ${PLAN_FEATURES[billing.limits.plan].name} terminou. Você ainda pode usar até ${formatDay(billing.graceEndsAt)}. Depois, a conta passa para o Grátis e nada é apagado.`;
  }
  const plan = PLAN_FEATURES[billing.limits.plan];
  const next = billing.pendingChange;
  if (billing.billingStatus === 'grace') {
    return `O pagamento do plano ${plan.name} venceu. Você tem até ${formatDay(billing.graceEndsAt)} para pagar antes de voltar ao plano Grátis.`;
  }
  if (billing.billingStatus !== 'active') {
    return billing.autoRenew && billing.selectedPlan
      ? `Assinatura do plano ${PLAN_FEATURES[billing.selectedPlan].name} criada. Assim que o pagamento for confirmado, o plano é liberado.`
      : 'Seu plano pago terminou. Suas listas e itens continuam guardados; assine de novo para liberar tudo.';
  }
  const until = formatDay(billing.paidUntil);
  const base = billing.complimentary
    ? `Você está usando o plano ${plan.name} de graça até ${until}.${next && billing.autoRenew ? '' : ' Nada será cobrado sozinho.'}`
    : billing.autoRenew && !next
      ? `Plano ${plan.name} ativo. Próxima cobrança em ${until}${billing.priceCents ? `, de ${formatCents(billing.priceCents)}` : ''}.`
      : `Plano ${plan.name} ativo até ${until}.`;
  if (!next || !billing.autoRenew) return billing.complimentary ? base : billing.autoRenew ? base : `${base} A renovação está cancelada.`;
  if (next.upgrade) return `${base} O ${choiceText(next)} é liberado assim que o pagamento for confirmado, e o tempo que resta entra como crédito.`;
  return `${base} A assinatura do ${choiceText(next)} já está criada e começa a valer com o próximo pagamento.`;
}

function StatusCard({ billing, onCancel, busy }) {
  if (billing.billingStatus === 'free' && !billing.selectedPlan) return null;
  const paymentUrl = billing.autoRenew ? safePaymentUrl(billing.paymentUrl) : null;
  return (
    <section className="flex flex-col gap-4 rounded-xl border bg-card p-5 sm:flex-row sm:items-center">
      <p className="flex-1 text-sm" role="status">{statusText(billing)}</p>
      <div className="flex shrink-0 flex-wrap gap-2 empty:hidden">
        {paymentUrl && (
          <Button asChild>
            <a href={paymentUrl} target="_blank" rel="noreferrer">
              <ExternalLink /> Pagar agora
            </a>
          </Button>
        )}
        {billing.autoRenew && (
          <Button variant="ghost" onClick={onCancel} disabled={busy} className="text-muted-foreground">
            Cancelar assinatura
          </Button>
        )}
      </div>
    </section>
  );
}

export default function PlansScreen() {
  usePageTitle('Planos');
  const store = useStore();
  const [billing, setBilling] = useState(null);
  const [period, setPeriod] = useState('annual');
  const [pending, setPending] = useState(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [documentError, setDocumentError] = useState('');
  const [cancelOpen, setCancelOpen] = useState(false);

  const load = useCallback(async () => {
    const data = await api('/v1/billing');
    setBilling(data);
    setFailed(false);
    if (data.period) setPeriod(data.period);
    return data;
  }, []);

  useEffect(() => {
    if (!API_ENABLED || store.mode !== 'cloud') return;
    load().catch(() => setFailed(true));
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
    if (paymentWindow) paymentWindow.opener = null;
    setBusy(true);
    setDocumentError('');
    try {
      const data = await api('/v1/billing/subscribe', {
        method: 'POST',
        body: { plan, period, ...(cpfCnpj ? { cpfCnpj } : {}) },
      });
      setBilling(data);
      setPending(null);
      const paymentUrl = safePaymentUrl(data.paymentUrl);
      if (paymentUrl && paymentWindow) {
        paymentWindow.location.href = paymentUrl;
      } else {
        paymentWindow?.close();
      }
      toast.success(
        paymentUrl
          ? 'Abrimos a página de pagamento. Assim que o Asaas confirmar, seu plano é liberado.'
          : data.billingStatus === 'active' && !data.pendingChange
            ? 'Plano atualizado.'
            : 'Assinatura criada. O link de pagamento aparece aqui em instantes.'
      );
    } catch (error) {
      paymentWindow?.close();
      const field = error.details?.find?.((detail) => detail.field === 'cpfCnpj');
      if (field && !cpfCnpj) setPending(plan);
      else if (field) setDocumentError(field.message);
      else toast.error(error.message);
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
      toast('Assinatura cancelada. Seu plano continua até o fim do período pago.');
    } catch (error) {
      toast.error(error.message);
      throw error;
    } finally {
      setBusy(false);
    }
  };

  const currentPlan = billing?.limits.plan ?? store.limits?.plan ?? 'free';
  const catalog = billing?.catalog.paid ?? [];
  const priceOf = (planKey) => catalog.find((p) => p.key === planKey)?.prices.find((p) => p.period === period)?.valueCents ?? PLAN_PRICES[planKey][period];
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
    if (!billing && failed) {
      return (
        <Button className="w-full" variant="outline" onClick={() => load().catch((error) => toast.error(error.message))}>
          Tentar de novo
        </Button>
      );
    }
    if (!billing) return <Button className="w-full" variant="outline" disabled>Carregando…</Button>;
    if (!billing.enabled) return <Button className="w-full" variant="outline" disabled>Em breve</Button>;
    if (isSelected(planKey)) {
      const paymentUrl = safePaymentUrl(billing.paymentUrl);
      return paymentUrl ? (
        <Button asChild className="w-full">
          <a href={paymentUrl} target="_blank" rel="noreferrer">
            <ExternalLink /> Pagar agora
          </a>
        </Button>
      ) : billing.billingStatus === 'active' ? (
        <Button className="w-full" variant="outline" disabled>
          {billing.pendingChange ? 'Próximo plano' : 'Plano atual'}
        </Button>
      ) : (
        <Button className="w-full" variant="outline" onClick={() => load().catch((error) => toast.error(error.message))}>
          Atualizar link de pagamento
        </Button>
      );
    }
    const label = billing.autoRenew ? `Mudar para ${PLAN_FEATURES[planKey].name}` : `Assinar ${PLAN_FEATURES[planKey].name}`;
    return (
      <Button className="w-full" variant={planKey === 'plus' ? 'default' : 'outline'} onClick={() => choose(planKey)} disabled={busy}>
        {busy && <Loader2 className="animate-spin" />} {label}
      </Button>
    );
  };

  return (
    <>
      <PageHeader title="Planos" description="Mais listas, preços guardados e histórico completo das compras." />
      <PageBody className="space-y-5 sm:space-y-6">
        {failed && !billing && (
          <p role="alert" className="rounded-xl border bg-card p-5 text-sm">
            Não foi possível carregar sua assinatura. Confira a conexão e tente de novo.
          </p>
        )}
        {billing && <StatusCard billing={billing} onCancel={() => setCancelOpen(true)} busy={busy} />}

        <div className="flex justify-center">
          <div role="radiogroup" onKeyDown={moveRadio} aria-label="Período de cobrança" className="grid w-full max-w-md grid-cols-4 rounded-full bg-muted p-1">
            {PERIODS.map((option) => (
              <button
                key={option.key}
                type="button"
                role="radio"
                aria-checked={period === option.key}
                onClick={() => setPeriod(option.key)}
                className={cn(
                  'flex h-11 flex-col items-center justify-center rounded-full text-[13px] font-medium leading-tight transition-colors sm:text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50',
                  period === option.key ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
                )}
              >
                {option.label}
                {option.key === 'annual' && <span className="text-[11px] font-semibold text-success">25% off</span>}
              </button>
            ))}
          </div>
        </div>

        <SwipeRow as="div" label="Planos" startAt={currentPlan === 'premium' ? 2 : 1} className="md:grid-cols-3">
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
              action={actionFor(planKey)}
            />
          ))}
        </SwipeRow>

        <p className="mx-auto max-w-2xl text-center text-xs text-muted-foreground">
          Pagamento por Pix, boleto ou cartão, processado pelo Asaas. A cobrança se renova a cada período e você pode cancelar
          quando quiser: o plano continua até o fim do período pago. Se o plano terminar, nada é apagado: as listas e itens além do
          limite ficam bloqueados até você assinar de novo.
        </p>
      </PageBody>

      <ConfirmModal
        open={cancelOpen}
        onOpenChange={setCancelOpen}
        title="Cancelar a assinatura?"
        description={
          billing?.billingStatus === 'active'
            ? `Você não será cobrado de novo e continua com o plano até ${formatDay(billing.paidUntil)}. Nada é apagado.`
            : 'Você não será cobrado de novo. Nada é apagado.'
        }
        confirmLabel="Cancelar assinatura"
        busyLabel="Cancelando..."
        onConfirm={cancel}
      />

      <DocumentDialog
        open={Boolean(pending)}
        onOpenChange={(open) => {
          if (open) return;
          setPending(null);
          setDocumentError('');
        }}
        busy={busy}
        error={documentError}
        onConfirm={(value) => subscribe(pending, value)}
      />
    </>
  );
}

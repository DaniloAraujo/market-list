import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarClock, X } from 'lucide-react';
import { useBilling } from '@/hooks/useBilling';
import { daysLeft, formatDay, PLAN_FEATURES } from '@/lib/plans';
import { APP_HOME } from '@/lib/routes';

const KEY = 'plan-banner:dismissed';

const read = () => {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
};

const untilText = (days) => (days <= 1 ? 'termina hoje' : `termina em ${days} dias`);

function messageFor(billing, now) {
  const name = PLAN_FEATURES[billing.limits.plan]?.name;
  if (billing.billingStatus === 'grace') {
    if (!billing.autoRenew) return `Seu plano ${name} terminou. Você pode usar até ${formatDay(billing.graceEndsAt)} e nada será apagado.`;
    return `O pagamento do plano ${name} venceu. Pague até ${formatDay(billing.graceEndsAt)} para não perder o acesso.`;
  }
  if (billing.billingStatus !== 'active' || billing.autoRenew || billing.paidUntil - now > 7 * 86_400_000) return null;
  const prefix = billing.complimentary ? 'Seu período grátis do plano' : 'Seu plano';
  return `${prefix} ${name} ${untilText(daysLeft(billing.paidUntil, now))}. Suas listas continuam guardadas.`;
}

export default function PlanBanner({ store }) {
  const billing = useBilling(store.mode === 'cloud' && Boolean(store.limits?.plan) && store.limits.plan !== 'free', store.limits?.plan);
  const [now] = useState(() => Date.now());
  const today = new Date(now).toDateString();
  const [hidden, setHidden] = useState(() => read() === today);
  const message = billing && messageFor(billing, now);
  if (hidden || !message) return null;

  const close = () => {
    try {
      localStorage.setItem(KEY, today);
    } catch {
      setHidden(true);
    }
    setHidden(true);
  };

  return (
    <div role="status" className="flex items-center gap-3 border-b bg-primary-soft py-1.5 pl-4 pr-2 text-sm text-accent-foreground sm:pl-6 lg:pl-10">
      <CalendarClock className="hidden h-4 w-4 shrink-0 sm:block" aria-hidden="true" />
      <p className="min-w-0 flex-1">
        {message}{' '}
        <Link to={`${APP_HOME}/planos`} className="font-semibold underline underline-offset-4">
          Ver planos
        </Link>
      </p>
      <button
        type="button"
        onClick={close}
        aria-label="Fechar aviso"
        className="grid h-10 w-10 shrink-0 place-content-center rounded-md hover:bg-background/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}

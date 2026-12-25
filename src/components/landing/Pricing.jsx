import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { API_ENABLED } from '@/lib/api';
import { PLAN_BENEFITS, PLAN_FEATURES, PLAN_PRICES, TRIAL_DAYS, annualSavings, formatCents } from '@/lib/plans';
import { APP_HOME } from '@/lib/routes';
import { moveRadio } from '@/lib/radioKeys';
import SwipeRow, { SWIPE_CARD } from '@/components/landing/SwipeRow';
import { cn } from '@/lib/utils';

const PERIODS = [
  { key: 'annual', label: 'Anual', badge: '25% off' },
  { key: 'monthly', label: 'Mensal' },
];

function Plan({ planKey, period, authed }) {
  const paid = planKey !== 'free';
  const featured = planKey === 'plus';
  const annual = period === 'annual';
  const price = paid ? PLAN_PRICES[planKey][period] : 0;
  const target = authed ? `${APP_HOME}/planos` : '/login?mode=register';

  return (
    <article className={cn(SWIPE_CARD, 'flex flex-col rounded-2xl border bg-background p-6 md:p-5 lg:p-7', featured && 'border-primary bg-card sm:shadow-lift')}>
      <div className="flex min-h-6 items-center justify-between gap-2">
        <h3 className="font-display text-xl font-semibold">{PLAN_FEATURES[planKey].name}</h3>
        {featured && <span className="rounded-full bg-primary px-2.5 py-1 text-xs font-semibold text-primary-foreground">Recomendado</span>}
      </div>
      <p className="mt-4 font-display text-4xl font-semibold tabular-nums">
        {formatCents(paid && annual ? Math.round(price / 12) : price)}
        {paid && <span className="font-sans text-sm font-normal text-muted-foreground"> /mês</span>}
      </p>
      <p className="mt-1 min-h-10 text-sm text-muted-foreground">
        {!paid
          ? 'Para sempre, sem cartão.'
          : annual
            ? `${formatCents(price)} cobrados uma vez por ano. Você economiza ${formatCents(annualSavings(planKey))}.`
            : 'Cobrado todo mês. Cancele quando quiser.'}
      </p>
      <ul className="mt-5 flex-1 space-y-3">
        {PLAN_BENEFITS[planKey].map((benefit) => (
          <li key={benefit} className="flex items-start gap-2.5 text-sm">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden="true" />
            {benefit}
          </li>
        ))}
      </ul>
      {API_ENABLED && (
        <Button asChild size="lg" variant={featured ? 'default' : 'outline'} className="mt-7 w-full">
          <Link to={target}>{authed ? 'Ver planos' : featured ? `Testar ${TRIAL_DAYS} dias grátis` : paid ? 'Criar conta e assinar' : 'Criar conta grátis'}</Link>
        </Button>
      )}
    </article>
  );
}

export default function Pricing({ authed }) {
  const [period, setPeriod] = useState('annual');
  return (
    <section id="planos" className="scroll-mt-16 border-y bg-card">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:py-20 sm:px-6">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <h2 className="text-balance font-display text-3xl font-semibold tracking-tight sm:text-4xl">Comece grátis. Pague só se precisar de mais.</h2>
            <p className="mt-3 text-muted-foreground">
              Toda conta nova usa o Plus por {TRIAL_DAYS} dias, sem cadastrar cartão. Depois você escolhe: assina ou continua no Grátis.
            </p>
          </div>
          <div role="radiogroup" onKeyDown={moveRadio} aria-label="Período de cobrança" className="inline-flex shrink-0 self-start rounded-full bg-muted p-1 md:self-auto">
            {PERIODS.map(({ key, label, badge }) => (
              <button
                key={key}
                type="button"
                role="radio"
                aria-checked={period === key}
                onClick={() => setPeriod(key)}
                className={cn(
                  'inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50',
                  period === key ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
                )}
              >
                {label}
                {badge && <span className="rounded-full bg-success-soft px-2 py-0.5 text-xs font-semibold text-success">{badge}</span>}
              </button>
            ))}
          </div>
        </div>
        <SwipeRow as="div" label="Planos" className="mt-8 sm:mt-10 sm:gap-5 md:grid-cols-3 md:gap-4 lg:gap-5">
          {['free', 'plus', 'premium'].map((planKey) => (
            <Plan key={planKey} planKey={planKey} period={period} authed={authed} />
          ))}
        </SwipeRow>
        <p className="mt-6 text-center text-sm text-muted-foreground">
          Pagamento por Pix, boleto ou cartão pelo Asaas. Se o plano terminar, nada é apagado.
        </p>
      </div>
    </section>
  );
}

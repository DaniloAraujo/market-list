import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { formatCents, PLAN_BENEFITS, PLAN_FEATURES, PLAN_PRICES } from '@/lib/plans';
import { APP_HOME } from '@/lib/routes';
import { onUpgradeRequest } from '@/lib/upgrade';
import { useStore } from '@/stores/store-context';

const TITLES = {
  LIST_LIMIT_REACHED: 'Você chegou ao limite de listas',
  SHARED_LIMIT_REACHED: 'Você chegou ao limite de listas compartilhadas',
  ITEM_LIMIT_REACHED: 'Esta lista chegou ao limite de itens',
  LIST_LOCKED: 'Esta lista está bloqueada',
  ITEM_LOCKED: 'Este item está bloqueado',
  EXPORT_LOCKED: 'Exportar é do plano Premium',
};

const TEXTS = {
  LIST_LOCKED: 'Ela passou do limite do seu plano. Nada foi apagado: ao assinar, ela volta como estava.',
  ITEM_LOCKED: 'Ele passou do limite do seu plano. Nada foi apagado: ao assinar, ele volta para a lista.',
  EXPORT_LOCKED: 'Baixe o histórico das suas compras em planilha para abrir no Excel ou no Google Planilhas.',
};

export default function UpgradeModal() {
  const navigate = useNavigate();
  const { limits } = useStore();
  const [reason, setReason] = useState(null);

  useEffect(() => onUpgradeRequest(setReason), []);

  const target = limits?.plan === 'free' && reason?.code !== 'EXPORT_LOCKED' ? 'plus' : 'premium';
  const maxed = limits?.plan === 'premium' && reason?.code !== 'EXPORT_LOCKED';

  const goToPlans = () => {
    setReason(null);
    navigate(`${APP_HOME}/planos`);
  };

  return (
    <Dialog open={Boolean(reason)} onOpenChange={(open) => !open && setReason(null)}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <span className="mb-2 grid h-11 w-11 place-content-center rounded-full bg-primary-soft text-accent-foreground">
            <Sparkles className="h-5 w-5" aria-hidden="true" />
          </span>
          <DialogTitle>{TITLES[reason?.code] ?? 'Recurso do plano pago'}</DialogTitle>
          <DialogDescription>
            {maxed
              ? 'Você já está no maior plano. Exclua uma lista ou alguns itens para abrir espaço.'
              : (TEXTS[reason?.code] ?? reason?.message ?? `O plano ${PLAN_FEATURES[target].name} tem mais espaço para suas compras.`)}
          </DialogDescription>
        </DialogHeader>
        {!maxed && (
          <div className="rounded-xl border bg-surface p-4">
            <div className="flex flex-wrap items-baseline justify-between gap-x-3">
              <p className="font-display text-lg font-semibold">{PLAN_FEATURES[target].name}</p>
              <p className="text-sm text-muted-foreground">
                <span className="font-display text-lg font-semibold text-foreground">{formatCents(Math.round(PLAN_PRICES[target].annual / 12))}</span>{' '}
                /mês no plano anual
              </p>
            </div>
            <ul className="mt-3 space-y-2">
              {PLAN_BENEFITS[target].map((benefit) => (
                <li key={benefit} className="flex items-start gap-2 text-sm">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden="true" /> {benefit}
                </li>
              ))}
            </ul>
          </div>
        )}
        <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
          <Button variant="ghost" onClick={() => setReason(null)}>
            {maxed ? 'Entendi' : 'Agora não'}
          </Button>
          {!maxed && <Button onClick={goToPlans}>Ver planos</Button>}
        </div>
      </DialogContent>
    </Dialog>
  );
}

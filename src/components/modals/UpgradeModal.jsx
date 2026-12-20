import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { onUpgradeRequest } from '@/lib/upgrade';
import { APP_HOME } from '@/lib/routes';

const TITLES = {
  LIST_LIMIT_REACHED: 'Você chegou ao limite de listas',
  SHARED_LIMIT_REACHED: 'Você chegou ao limite de listas compartilhadas',
  ITEM_LIMIT_REACHED: 'Esta lista chegou ao limite de itens',
  LIST_LOCKED: 'Esta lista está bloqueada',
  ITEM_LOCKED: 'Este item está bloqueado',
};

export default function UpgradeModal() {
  const navigate = useNavigate();
  const [reason, setReason] = useState(null);

  useEffect(() => onUpgradeRequest(setReason), []);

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
            {reason?.message ?? 'Assine um plano para ter mais listas e mais itens.'} Conheça os planos e escolha o que combina com você.
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
          <Button variant="ghost" onClick={() => setReason(null)}>
            Agora não
          </Button>
          <Button onClick={goToPlans}>Ver planos</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

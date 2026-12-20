import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Gift } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { api } from '@/lib/api';
import { formatDay, PLAN_FEATURES } from '@/lib/plans';
import { APP_HOME } from '@/lib/routes';

export default function GiftNoticeModal() {
  const navigate = useNavigate();
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    let cancelled = false;
    api('/v1/me')
      .then((data) => {
        if (cancelled || data?.notice?.kind !== 'launch_gift') return;
        setNotice(data.notice);
        api('/v1/me/notices/dismiss', { method: 'POST' }).catch(() => {});
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const plan = PLAN_FEATURES[notice?.plan] ?? PLAN_FEATURES.plus;

  const seePlans = () => {
    setNotice(null);
    navigate(`${APP_HOME}/planos`);
  };

  return (
    <Dialog open={Boolean(notice)} onOpenChange={(open) => !open && setNotice(null)}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <span className="mb-2 grid h-11 w-11 place-content-center rounded-full bg-primary-soft text-accent-foreground">
            <Gift className="h-5 w-5" aria-hidden="true" />
          </span>
          <DialogTitle>Você ganhou 3 meses do plano {plan.name}</DialogTitle>
          <DialogDescription>
            Obrigado por usar o Tá na Lista desde o começo. De presente, sua conta tem o plano {plan.name}
            {notice?.planUntil ? ` até ${formatDay(notice.planUntil)}` : ''}: até {plan.ownLists} listas próprias, {plan.sharedLists}{' '}
            compartilhadas e {plan.items} itens por lista, sem pagar nada e sem renovação automática.
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
          <Button variant="ghost" onClick={seePlans}>
            Ver planos
          </Button>
          <Button onClick={() => setNotice(null)}>Aproveitar</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

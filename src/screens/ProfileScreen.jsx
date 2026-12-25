import { useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Camera, FileText, KeyRound, ListChecks, LogIn, LogOut, Mail, ShieldCheck, ShoppingBasket, Trash2, User, UserX, Users } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/auth/auth-context';
import { PageBody, PageHeader } from '@/components/app/PageHeader';
import Avatar from '@/components/Avatar';
import DeleteAccountModal from '@/components/modals/DeleteAccountModal';
import ChangePasswordDialog from '@/components/profile/ChangePasswordDialog';
import EditNameDialog from '@/components/profile/EditNameDialog';
import { SettingsRow } from '@/components/profile/SettingsList';
import ThemePicker from '@/components/profile/ThemePicker';
import { Button } from '@/components/ui/button';
import { api } from '@/lib/api';
import { CONTACT_EMAIL } from '@/lib/contact';
import { APP_HOME, SITE_STATE } from '@/lib/routes';
import { useBilling } from '@/hooks/useBilling';
import { usePageTitle } from '@/hooks/usePageTitle';
import { formatDay, PLAN_FEATURES } from '@/lib/plans';
import { useStore } from '@/stores/store-context';
import { imageToAvatar } from '@/utils/resizeImage';

function Card({ title, description, children, className = '' }) {
  return (
    <section className={`overflow-hidden rounded-xl border bg-card ${className}`}>
      <div className="border-b px-5 py-4">
        <h2 className="font-display text-base font-semibold">{title}</h2>
        {description && <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>}
      </div>
      {children}
    </section>
  );
}

function Stat({ Icon, label, value, hint }) {
  return (
    <div className="flex min-w-0 items-center gap-3 px-3 py-3 max-sm:justify-center max-sm:text-center sm:px-6 sm:py-4 lg:py-0">
      <span className="hidden h-10 w-10 shrink-0 place-content-center rounded-lg bg-primary-soft sm:grid text-accent-foreground">
        <Icon className="h-5 w-5" />
      </span>
      <div>
        <p className="font-display text-xl font-semibold leading-none tabular-nums sm:text-2xl">{value}</p>
        <p className="mt-1 text-xs text-muted-foreground">
          {label}
          {hint && <span className="text-muted-foreground"> · {hint}</span>}
        </p>
      </div>
    </div>
  );
}

function IdentityCard({ user, onUser }) {
  const store = useStore();
  const inputRef = useRef(null);
  const [busy, setBusy] = useState(false);

  const stats = useMemo(() => {
    const all = [...store.owned, ...store.shared];
    return {
      lists: store.owned.length,
      shared: store.shared.length,
      items: all.reduce((sum, list) => sum + (list.itemCount ?? 0), 0),
    };
  }, [store.owned, store.shared]);

  const run = async (action, message) => {
    setBusy(true);
    try {
      onUser(await action());
      toast.success(message);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  const upload = (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    run(async () => {
      const image = await imageToAvatar(file);
      return (await api('/v1/me/avatar', { method: 'PUT', body: { image } })).user;
    }, 'Foto atualizada.');
  };

  const remove = () => run(async () => (await api('/v1/me/avatar', { method: 'DELETE' })).user, 'Foto removida.');

  return (
    <section className="grid overflow-hidden rounded-xl border bg-card lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
      <div className="flex flex-wrap items-center gap-4 p-4 sm:gap-5 sm:p-6">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={busy}
          aria-label="Alterar foto de perfil"
          className="group relative shrink-0 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-offset-2 focus-visible:ring-offset-card disabled:opacity-60"
        >
          <Avatar user={user} className="h-16 w-16 text-xl sm:h-20 sm:w-20 sm:text-2xl" />
          <span className="absolute -bottom-0.5 -right-0.5 grid h-7 w-7 place-content-center rounded-full border-2 border-card bg-primary text-primary-foreground transition-transform group-hover:scale-105">
            <Camera className="h-3.5 w-3.5" />
          </span>
        </button>
        <input ref={inputRef} type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={upload} />

        <div className="min-w-0 flex-1">
          <h2 className="truncate font-display text-xl font-semibold tracking-tight sm:text-2xl">{user.name}</h2>
          <p className="truncate text-sm text-muted-foreground">{user.email}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={() => inputRef.current?.click()} disabled={busy}>
              <Camera /> {user.avatarUrl ? 'Trocar foto' : 'Adicionar foto'}
            </Button>
            {user.avatarUrl && (
              <Button variant="ghost" size="sm" onClick={remove} disabled={busy} className="text-muted-foreground">
                <Trash2 /> Remover
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 divide-x border-t lg:h-full lg:border-l lg:border-t-0 lg:py-6">
        <Stat Icon={ListChecks} label="Minhas listas" value={stats.lists} />
        <Stat Icon={Users} label="Compartilhadas" value={stats.shared} />
        <Stat Icon={ShoppingBasket} label="Itens" value={stats.items} />
      </div>
    </section>
  );
}

function Usage({ label, value, max }) {
  const share = Math.min(100, Math.round((value / max) * 100));
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-medium tabular-nums">
          {value} de {max}
        </span>
      </div>
      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted">
        <div className="h-full rounded-full bg-primary" style={{ width: `${share}%` }} />
      </div>
    </div>
  );
}

function PlanCard() {
  const { owned, shared, limits } = useStore();
  const billing = useBilling(true, limits?.plan);
  const plan = PLAN_FEATURES[limits?.plan] ?? PLAN_FEATURES.free;
  const biggest = Math.max(0, ...owned.map((list) => list.itemCount ?? 0));
  const status = !billing
    ? ' '
    : billing.billingStatus === 'active'
      ? billing.complimentary
        ? `De graça até ${formatDay(billing.paidUntil)}, sem cobrança automática.`
        : `${billing.autoRenew ? 'Renova em' : 'Vale até'} ${formatDay(billing.paidUntil)}.`
      : billing.billingStatus === 'grace'
        ? billing.autoRenew
          ? `Pagamento vencido. Regularize até ${formatDay(billing.graceEndsAt)}.`
          : `Terminou. Você pode usar até ${formatDay(billing.graceEndsAt)}.`
        : 'Para sempre, sem cartão.';

  return (
    <Card title="Seu plano" description="Quanto você já usa e o que está incluído.">
      <div className="space-y-4 p-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="font-display text-2xl font-semibold leading-none">{plan.name}</p>
            <p className="mt-1.5 text-sm text-muted-foreground">{status}</p>
          </div>
          <Button asChild variant={limits?.plan === 'free' ? 'default' : 'outline'} className="shrink-0">
            <Link to={`${APP_HOME}/planos`}>{limits?.plan === 'free' ? 'Ver planos' : 'Gerenciar'}</Link>
          </Button>
        </div>
        <Usage label="Listas suas" value={owned.length} max={limits?.maxLists ?? plan.ownLists} />
        <Usage label="Compartilhadas com você" value={shared.length} max={limits?.maxSharedLists ?? plan.sharedLists} />
        <Usage label="Itens na sua maior lista" value={biggest} max={limits?.maxItemsPerList ?? plan.items} />
      </div>
    </Card>
  );
}

function AccountProfile({ user, onUser }) {
  const { logout, deleteAccount } = useAuth();
  const navigate = useNavigate();
  const [nameOpen, setNameOpen] = useState(false);
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const handleLogout = async () => {
    navigate('/', { state: SITE_STATE });
    await logout();
    toast('Você saiu da conta.');
  };

  const handleDelete = async (confirmEmail) => {
    await deleteAccount(confirmEmail);
    navigate('/', { state: SITE_STATE });
    toast('Conta excluída. Você pode reativá-la cadastrando o mesmo e-mail.');
  };

  return (
    <>
      <PageHeader
        title="Meu perfil"
        description="Gerencie sua conta, a aparência do app e sua privacidade."
        actions={
          <Button variant="outline" onClick={handleLogout} aria-label="Sair da conta" className="max-sm:w-10 max-sm:px-0">
            <LogOut /> <span className="hidden sm:inline">Sair da conta</span>
          </Button>
        }
      />

      <PageBody className="space-y-4 sm:space-y-6">
        <IdentityCard user={user} onUser={onUser} />

        <div className="grid gap-4 sm:gap-6 lg:grid-cols-2">
          <PlanCard />
          <Card title="Conta" description="Seus dados de acesso.">
            <div className="divide-y">
              <SettingsRow icon={User} label="Nome" value={user.name} onClick={() => setNameOpen(true)} />
              <SettingsRow icon={Mail} label="E-mail" value={user.email} />
              <SettingsRow
                icon={KeyRound}
                label="Senha"
                value={user.hasPassword ? '••••••••' : 'Não definida'}
                onClick={() => setPasswordOpen(true)}
              />
            </div>
          </Card>

          <Card title="Aparência" description="Escolha o tema do app.">
            <div className="p-5">
              <ThemePicker />
            </div>
          </Card>

          <Card title="Ajuda e privacidade" description="Fale com a gente ou leia nossos termos.">
            <div className="divide-y">
              <SettingsRow icon={Mail} label="Fale com a gente" value={CONTACT_EMAIL} href={`mailto:${CONTACT_EMAIL}`} />
              <SettingsRow icon={FileText} label="Termos de Uso" to="/termos" />
              <SettingsRow icon={ShieldCheck} label="Política de Privacidade" to="/privacidade" />
            </div>
          </Card>
        </div>

        <section className="flex flex-col gap-4 rounded-xl border border-destructive/30 bg-card p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="hidden h-10 w-10 shrink-0 place-content-center rounded-lg bg-destructive/10 sm:grid text-destructive">
              <UserX className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-display text-base font-semibold">Excluir conta</h2>
              <p className="mt-0.5 text-sm text-muted-foreground">
                A conta é desativada e suas listas ficam guardadas. Para reativar, cadastre o mesmo e-mail de novo.
              </p>
            </div>
          </div>
          <Button
            variant="outline"
            className="shrink-0 border-destructive/40 text-destructive hover:bg-destructive/10"
            onClick={() => setDeleteOpen(true)}
          >
            Excluir conta
          </Button>
        </section>

        <p className="text-xs text-muted-foreground">© {new Date().getFullYear()} Tá na Lista. Todos os direitos reservados.</p>
      </PageBody>

      <EditNameDialog open={nameOpen} onOpenChange={setNameOpen} user={user} onUser={onUser} />
      <ChangePasswordDialog open={passwordOpen} onOpenChange={setPasswordOpen} user={user} onUser={onUser} />
      <DeleteAccountModal open={deleteOpen} onOpenChange={setDeleteOpen} email={user.email} onConfirm={handleDelete} />
    </>
  );
}

function LocalProfile({ authEnabled }) {
  return (
    <>
      <PageHeader title="Perfil" description="Suas listas ficam salvas só neste aparelho." />
      <PageBody className="grid gap-6 lg:grid-cols-2">
        {authEnabled && (
          <Card title="Conta" description="Guarde as listas na nuvem e compartilhe com quem quiser.">
            <SettingsRow icon={LogIn} label="Entrar ou criar conta" to="/login?next=/app/perfil" accent />
          </Card>
        )}
        <Card title="Aparência" description="Escolha o tema do app.">
          <div className="p-5">
            <ThemePicker />
          </div>
        </Card>
      </PageBody>
    </>
  );
}

export default function ProfileScreen() {
  usePageTitle('Meu perfil');
  const { user, updateUser, enabled } = useAuth();
  return user ? <AccountProfile user={user} onUser={updateUser} /> : <LocalProfile authEnabled={enabled} />;
}

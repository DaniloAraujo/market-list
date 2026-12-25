import { useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { ChartPie, Eye, Globe, ListChecks, Lock, LogOut, MoreVertical, Pencil, Plus, ReceiptText, Sparkles, UserRound } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/auth/auth-context';
import Avatar from '@/components/Avatar';
import Logo from '@/components/Logo';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { API_ENABLED } from '@/lib/api';
import { PLAN_FEATURES } from '@/lib/plans';
import { APP_HOME, SITE_STATE } from '@/lib/routes';
import { cn } from '@/lib/utils';

const PROFILE = `${APP_HOME}/perfil`;

const NAV = [
  { to: APP_HOME, end: true, label: 'Listas', Icon: ListChecks },
  { to: `${APP_HOME}/historico`, label: 'Histórico', Icon: ReceiptText },
  { to: `${APP_HOME}/graficos`, label: 'Gráficos', Icon: ChartPie },
  ...(API_ENABLED ? [{ to: `${APP_HOME}/planos`, label: 'Planos', Icon: Sparkles }] : []),
];

function NavItem({ to, end, label, Icon, onNavigate }) {
  return (
    <NavLink
      to={to}
      end={end}
      onClick={onNavigate}
      className={({ isActive }) =>
        cn(
          'flex h-11 items-center gap-3 lg:h-9 rounded-lg px-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50',
          isActive ? 'bg-primary-soft text-accent-foreground' : 'text-muted-foreground hover:bg-muted hover:text-foreground'
        )
      }
    >
      <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
      <span className="flex-1 truncate">{label}</span>
    </NavLink>
  );
}

function ListItem({ list, active, onSelect }) {
  const RoleIcon = list.role === 'viewer' ? Eye : list.role === 'editor' ? Pencil : null;
  const pending = Math.max(0, (list.itemCount ?? 0) - (list.collectedCount ?? 0));

  return (
    <button
      type="button"
      onClick={() => onSelect(list.id)}
      aria-current={active ? 'true' : undefined}
      aria-disabled={list.locked || undefined}
      title={
        list.locked
          ? 'Bloqueada: passou do limite do seu plano'
          : list.role !== 'owner' && list.owner
            ? `Compartilhada por ${list.owner.name}`
            : list.name
      }
      className={cn(
        'flex h-11 w-full items-center gap-2.5 lg:h-9 rounded-lg px-3 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50',
        list.locked
          ? 'text-muted-foreground/60 hover:bg-muted/50'
          : active
            ? 'bg-muted font-medium text-foreground'
            : 'text-muted-foreground hover:bg-muted/70 hover:text-foreground'
      )}
    >
      <span aria-hidden="true" className={cn('h-1.5 w-1.5 shrink-0 rounded-full', active ? 'bg-primary' : 'bg-border')} />
      <span className="min-w-0 flex-1 truncate">{list.name}</span>
      {list.locked ? (
        <Lock className="h-3.5 w-3.5 shrink-0" aria-label="Bloqueada" />
      ) : (
        <>
          {RoleIcon && <RoleIcon className="h-3.5 w-3.5 shrink-0" aria-label={list.role === 'viewer' ? 'Somente leitura' : 'Pode editar'} />}
          {pending > 0 && <span className="text-xs tabular-nums text-muted-foreground">{pending}</span>}
        </>
      )}
    </button>
  );
}

function ListGroup({ title, lists, currentId, onSelect, action }) {
  return (
    <section className="space-y-1">
      <div className="flex h-7 items-center justify-between px-3">
        <h2 className="font-sans text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{title}</h2>
        {action}
      </div>
      {lists.map((list) => (
        <ListItem key={list.id} list={list} active={list.id === currentId} onSelect={onSelect} />
      ))}
    </section>
  );
}

function UserMenu({ onNavigate }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const trigger = useRef(null);
  const [container, setContainer] = useState(null);
  if (!user) return <NavItem to={PROFILE} label="Perfil" Icon={UserRound} onNavigate={onNavigate} />;

  const handleLogout = async () => {
    onNavigate?.();
    navigate('/', { state: SITE_STATE });
    await logout();
    toast('Você saiu da conta.');
  };

  return (
    <DropdownMenu modal={false} onOpenChange={() => setContainer(trigger.current?.closest('[role="dialog"]') ?? null)}>
      <DropdownMenuTrigger asChild>
        <button
          ref={trigger}
          type="button"
          className={cn(
            'flex w-full items-center gap-3 rounded-lg p-2 text-left transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50',
            pathname === PROFILE && 'bg-muted'
          )}
        >
          <Avatar user={user} className="h-8 w-8 text-sm" />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-medium">{user.name}</span>
            <span className="block truncate text-xs text-muted-foreground">{user.email}</span>
          </span>
          <MoreVertical className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent container={container} align="end" side="top" className="pointer-events-auto w-56">
        <DropdownMenuItem asChild>
          <Link to={PROFILE} onClick={onNavigate}>
            <UserRound /> Meu perfil
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link to="/" state={SITE_STATE} onClick={onNavigate}>
            <Globe /> Ver o site
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem destructive onSelect={handleLogout}>
          <LogOut /> Sair
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default function AppSidebar({ store, onNewList, onOpenList, onNavigate }) {
  const { owned, shared, currentList, limits } = store;
  const full = limits && owned.length >= limits.maxLists;
  const canUpgrade = store.mode === 'cloud' && limits?.plan !== 'premium';
  const lockedCount = [...owned, ...shared].filter((list) => list.locked).length;

  return (
    <div className="flex h-full flex-col">
      <Link
        to={APP_HOME}
        aria-label="Tá na Lista, ir para minhas listas"
        onClick={onNavigate}
        className="flex h-16 shrink-0 items-center gap-2.5 px-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring/50"
      >
        <Logo className="h-8 w-8" />
        <span className="font-display text-lg font-semibold tracking-tight">Tá na Lista</span>
      </Link>

      <nav aria-label="Principal" className="space-y-0.5 px-3">
        {NAV.map((item) => (
          <NavItem key={item.to} {...item} onNavigate={onNavigate} />
        ))}
      </nav>

      <div className="mt-6 min-h-0 flex-1 space-y-5 overflow-y-auto px-3 pb-4">
        {store.ready && (
          <>
            <ListGroup
              title="Minhas listas"
              lists={owned}
              currentId={currentList?.id}
              onSelect={onOpenList}
              action={
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  className="-mr-2 h-10 w-10 text-muted-foreground lg:h-7 lg:w-7"
                  onClick={onNewList}
                  disabled={full && !canUpgrade}
                  aria-label="Nova lista"
                  title={full ? `Limite de ${limits.maxLists} listas atingido` : 'Nova lista'}
                >
                  <Plus />
                </Button>
              }
            />
            {owned.length === 0 && (
              <button
                type="button"
                onClick={onNewList}
                className="flex h-9 w-full items-center gap-2 rounded-lg border border-dashed px-3 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <Plus className="h-4 w-4" /> Criar uma lista
              </button>
            )}
            {full && store.mode === 'cloud' && (
              <Link
                to={`${APP_HOME}/planos`}
                onClick={onNavigate}
                className="block rounded-lg bg-primary-soft px-3 py-2.5 text-xs text-accent-foreground transition-colors hover:bg-primary-soft/70"
              >
                <span className="block font-medium">
                  Plano {PLAN_FEATURES[limits.plan]?.name ?? 'Grátis'}: {limits.maxLists} {limits.maxLists === 1 ? 'lista' : 'listas'}
                </span>
                {lockedCount > 0
                  ? `${lockedCount} ${lockedCount === 1 ? 'lista bloqueada' : 'listas bloqueadas'}. Veja os planos para liberar.`
                  : canUpgrade
                    ? 'Quer mais listas? Veja os planos.'
                    : 'Você está no maior plano.'}
              </Link>
            )}
            {full && store.mode !== 'cloud' && <p className="px-3 text-xs text-muted-foreground">Limite de {limits.maxLists} listas atingido.</p>}
            {shared.length > 0 && <ListGroup title="Compartilhadas comigo" lists={shared} currentId={currentList?.id} onSelect={onOpenList} />}
          </>
        )}
      </div>

      <div className="shrink-0 border-t p-3">
        <UserMenu onNavigate={onNavigate} />
      </div>
    </div>
  );
}

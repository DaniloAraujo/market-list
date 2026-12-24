import { useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  ChevronDown,
  CloudOff,
  LayoutGrid,
  Link2,
  ListPlus,
  Menu,
  MessageCircle,
  Moon,
  Pencil,
  ReceiptText,
  StickyNote,
  Tags,
  TrendingDown,
  Undo2,
  UserMinus,
  Users,
  Wallet,
} from 'lucide-react';
import { useAuth } from '@/auth/auth-context';
import ListMockup from '@/components/landing/ListMockup';
import SwipeRow, { SWIPE_CARD } from '@/components/landing/SwipeRow';
import Pricing from '@/components/landing/Pricing';
import ShareMockup from '@/components/landing/ShareMockup';
import StoreBadges from '@/components/landing/StoreBadges';
import Logo from '@/components/Logo';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { API_ENABLED } from '@/lib/api';
import { CONTACT_EMAIL } from '@/lib/contact';
import { PLAN_FEATURES, TRIAL_DAYS } from '@/lib/plans';
import { cn } from '@/lib/utils';
import { APP_HOME } from '@/lib/routes';
import { LoadingScreen } from '@/pages/HomePage';

const FEATURES = [
  { Icon: ListPlus, title: 'Escreva como você fala', text: 'Digite “2 kg de batata, arroz, café” ou cole a lista do WhatsApp. Quantidade e categoria se preenchem sozinhas.' },
  { Icon: Wallet, title: 'O total antes do caixa', text: 'Defina um orçamento e veja quanto ainda cabe. O que já está no carrinho é somado na hora.' },
  { Icon: ReceiptText, title: 'Histórico de gastos', text: 'Finalize a compra e saiba quanto gastou no mês, em qual mercado e em qual categoria.' },
  { Icon: Tags, title: 'Na ordem dos corredores', text: 'Hortifruti, açougue, padaria e categorias suas, com emoji. Os itens já aparecem agrupados.' },
  { Icon: Users, title: 'A casa toda na mesma lista', text: 'Um adiciona, o outro marca. Cada mudança aparece na hora, e você sabe quem mexeu.' },
  { Icon: TrendingDown, title: 'Preço que você já pagou', text: 'Com o Plus, veja o último e o menor preço pago de cada produto na hora de adicionar.' },
];

const EXTRAS = [
  { Icon: LayoutGrid, text: 'Modelos prontos: mercado, churrasco, viagem' },
  { Icon: MessageCircle, text: 'Enviar a lista por WhatsApp' },
  { Icon: StickyNote, text: 'Observação em cada item' },
  { Icon: Undo2, text: 'Desfazer remoções e ações em massa' },
  { Icon: CloudOff, text: 'Mostra a última versão mesmo sem internet' },
  { Icon: Moon, text: 'Tema claro e escuro' },
];

const SHARE_POINTS = [
  { Icon: Link2, title: 'Convite seguro', text: 'Cada link vale para uma pessoa só e expira em 4 horas.' },
  { Icon: Pencil, title: 'Ver ou editar', text: 'Você decide se a pessoa só acompanha a lista ou também pode mexer nela.' },
  { Icon: UserMinus, title: 'Você no controle', text: 'Remova alguém da lista quando quiser. A lista continua sua.' },
];

const STEPS = [
  { title: 'Crie sua conta', text: 'Com e-mail ou com o Google, em poucos segundos e sem cartão.' },
  { title: 'Monte a lista', text: 'Digite, cole ou comece com um modelo pronto. Chame quem compra com você.' },
  { title: 'Compre e finalize', text: 'Marque o que pegou, confira o total e guarde a compra no histórico.' },
];

const FREE = PLAN_FEATURES.free;

const FAQ = [
  {
    q: 'O Tá na Lista é gratuito?',
    a: `Sim, o plano Grátis não tem prazo: ${FREE.ownLists} lista sua com até ${FREE.items} itens, mais ${FREE.sharedLists} compartilhada com você. Quem precisa de mais listas ou quer guardar preços pode assinar o Plus ou o Premium.`,
  },
  {
    q: `Como funcionam os ${TRIAL_DAYS} dias de Plus?`,
    a: `Toda conta nova começa com ${TRIAL_DAYS} dias do plano Plus, sem cadastrar cartão. No fim, sua conta passa para o Grátis sozinha e nada é cobrado.`,
  },
  {
    q: 'O que acontece com minhas listas se o plano terminar?',
    a: 'Nada é apagado. O que passar do limite do plano Grátis fica bloqueado e volta como estava quando você assinar de novo.',
  },
  { q: 'Como eu pago?', a: 'Por Pix, boleto ou cartão, em uma página do Asaas. Você pode cancelar quando quiser pela tela de Planos e usa até o fim do período pago.' },
  { q: 'Funciona no celular?', a: 'Funciona no navegador do celular, do tablet e do computador, sem instalar nada. Os apps para iPhone e Android estão a caminho.' },
  { q: 'Como funciona o compartilhamento?', a: 'Você gera um convite e escolhe se a pessoa pode só ver ou também editar. O link vale para uma pessoa e expira em 4 horas. Você pode remover alguém a qualquer momento.' },
  { q: 'Posso excluir minha conta?', a: 'Pode, a qualquer momento, pelo seu perfil. Veja os detalhes na Política de Privacidade.' },
];

const SECTIONS = [
  { id: 'recursos', label: 'Recursos' },
  { id: 'compartilhar', label: 'Compartilhar' },
  { id: 'como-funciona', label: 'Como funciona' },
  { id: 'planos', label: 'Planos' },
  { id: 'perguntas', label: 'Perguntas' },
];

const scrollTo = (id) => {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  window.history.replaceState(window.history.state, '', `#${id}`);
};

const scrollToSection = (event, id) => {
  event.preventDefault();
  scrollTo(id);
};

function Header({ authed }) {
  return (
    <header className="sticky top-0 z-30 border-b bg-background/85 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-4 sm:px-6">
        <Link
          to={authed ? APP_HOME : '/'}
          onClick={() => !authed && window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="flex h-11 items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
        >
          <Logo className="h-8 w-8" />
          <span className="font-display whitespace-nowrap text-lg font-semibold tracking-tight">Tá na Lista</span>
        </Link>
        <nav aria-label="Seções" className="hidden items-center gap-6 text-sm text-muted-foreground lg:flex">
          {SECTIONS.map(({ id, label }) => (
            <a key={id} href={`#${id}`} onClick={(event) => scrollToSection(event, id)} className="hover:text-foreground">
              {label}
            </a>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          {authed ? (
            <Button asChild>
              <Link to={APP_HOME}>
                Minhas listas <ArrowRight />
              </Link>
            </Button>
          ) : API_ENABLED ? (
            <>
              <Button asChild variant="ghost" className="hidden sm:inline-flex">
                <Link to="/login">Entrar</Link>
              </Button>
              <Button asChild>
                <Link to="/login?mode=register">Criar conta</Link>
              </Button>
            </>
          ) : (
            <Button asChild>
              <Link to={APP_HOME}>Abrir o app</Link>
            </Button>
          )}
          <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Abrir menu">
                <Menu />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52">
              {SECTIONS.map(({ id, label }) => (
                <DropdownMenuItem key={id} className="min-h-11" onSelect={() => scrollTo(id)}>
                  {label}
                </DropdownMenuItem>
              ))}
              {!authed && API_ENABLED && (
                <DropdownMenuItem asChild className="min-h-11 sm:hidden">
                  <Link to="/login">Entrar</Link>
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}

function PrimaryCta({ authed }) {
  if (authed || !API_ENABLED) {
    return (
      <Button asChild size="lg">
        <Link to={APP_HOME}>
          {authed ? 'Ir para minhas listas' : 'Abrir o app'} <ArrowRight />
        </Link>
      </Button>
    );
  }
  return (
    <div className="flex flex-wrap gap-3">
      <Button asChild size="lg" className="max-sm:flex-1 max-sm:px-4">
        <Link to="/login?mode=register">
          Criar conta grátis <ArrowRight />
        </Link>
      </Button>
      <Button asChild size="lg" variant="outline" className="max-sm:flex-1 max-sm:px-4">
        <Link to="/login">Já tenho conta</Link>
      </Button>
    </div>
  );
}

function Hero({ authed }) {
  return (
    <section className="mx-auto grid max-w-6xl items-center gap-10 overflow-x-clip px-4 pb-14 pt-10 sm:gap-14 sm:pb-20 sm:pt-12 [&>*]:min-w-0 sm:px-6 lg:grid-cols-2 lg:pt-20">
      <div>
        <span className="inline-flex items-center gap-2 rounded-full bg-primary-soft px-3 py-1 text-xs font-medium text-accent-foreground">
          <Check className="h-3.5 w-3.5" aria-hidden="true" /> Funciona no navegador do celular e do computador
        </span>
        <h1 className="mt-5 font-display text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
          A lista de compras da família, <span className="text-primary">com o total antes do caixa.</span>
        </h1>
        <p className="mt-5 max-w-xl text-lg text-muted-foreground">
          Monte a lista em segundos, divida com quem compra com você e acompanhe quanto vai gastar enquanto enche o carrinho.
        </p>
        <div className="mt-8">
          <PrimaryCta authed={authed} />
        </div>
        {!authed && (
          <p className="mt-4 text-sm text-muted-foreground">Grátis para sempre no básico. {TRIAL_DAYS} dias de Plus de boas-vindas, sem cartão.</p>
        )}
      </div>
      <ListMockup />
    </section>
  );
}

function Features() {
  return (
    <section id="recursos" className="scroll-mt-16 border-y bg-card">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:py-20 sm:px-6">
        <div className="max-w-2xl">
          <h2 className="text-balance font-display text-3xl font-semibold tracking-tight sm:text-4xl">Da ideia do almoço até o caixa</h2>
          <p className="mt-3 text-muted-foreground">Menos esquecimento, menos ligação do corredor do mercado e mais controle do que sai da carteira.</p>
        </div>
        <SwipeRow label="Recursos" className="mt-8 sm:mt-12 sm:grid-cols-2 sm:gap-x-8 sm:gap-y-10 lg:grid-cols-3">
          {FEATURES.map(({ Icon, title, text }) => (
            <li
              key={title}
              className={cn(SWIPE_CARD, 'rounded-2xl border bg-background p-6 sm:rounded-none sm:border-0 sm:bg-transparent sm:p-0')}
            >
              <span className="grid h-10 w-10 place-content-center rounded-lg bg-primary-soft text-accent-foreground">
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-display text-lg font-semibold">{title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{text}</p>
            </li>
          ))}
        </SwipeRow>
        <div className="mt-8 rounded-xl border bg-background p-6 sm:mt-14">
          <h3 className="font-display text-base font-semibold">E ainda…</h3>
          <ul className="mt-4 grid gap-x-8 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
            {EXTRAS.map(({ Icon, text }) => (
              <li key={text} className="flex items-center gap-2.5 text-sm text-muted-foreground">
                <Icon className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                {text}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

function Sharing() {
  return (
    <section id="compartilhar" className="mx-auto grid max-w-6xl scroll-mt-16 items-center gap-10 sm:gap-14 overflow-x-clip px-4 py-14 sm:py-20 [&>*]:min-w-0 sm:px-6 lg:grid-cols-2">
      <div>
        <span className="inline-flex items-center gap-2 rounded-full bg-primary-soft px-3 py-1 text-xs font-medium text-accent-foreground">
          <Users className="h-3.5 w-3.5" /> Feito para fazer junto
        </span>
        <h2 className="mt-4 text-balance font-display text-3xl font-semibold tracking-tight sm:text-4xl">Uma lista, a casa toda</h2>
        <p className="mt-3 text-muted-foreground">
          Mande o convite para quem divide as compras com você. Um marca o que pegou no mercado, o outro vê na hora, de onde
          estiver.
        </p>
        <ul className="mt-8 space-y-5">
          {SHARE_POINTS.map(({ Icon, title, text }) => (
            <li key={title} className="flex gap-4">
              <span className="grid h-10 w-10 shrink-0 place-content-center rounded-lg bg-primary-soft text-accent-foreground">
                <Icon className="h-5 w-5" />
              </span>
              <span>
                <span className="block font-display font-semibold">{title}</span>
                <span className="mt-0.5 block text-sm text-muted-foreground">{text}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
      <ShareMockup />
    </section>
  );
}

function HowItWorks() {
  return (
    <section id="como-funciona" className="mx-auto max-w-6xl scroll-mt-16 px-4 py-14 sm:py-20 sm:px-6">
      <h2 className="text-balance font-display text-3xl font-semibold tracking-tight sm:text-4xl">Como funciona</h2>
      <SwipeRow as="ol" label="Passos" className="mt-8 sm:mt-10 sm:gap-6 md:grid-cols-3">
        {STEPS.map((step, index) => (
          <li key={step.title} className={cn(SWIPE_CARD, 'rounded-2xl border bg-card p-6')}>
            <span className="font-display text-3xl font-semibold text-primary">{index + 1}</span>
            <h3 className="mt-3 font-display text-lg font-semibold">{step.title}</h3>
            <p className="mt-1.5 text-sm text-muted-foreground">{step.text}</p>
          </li>
        ))}
      </SwipeRow>
    </section>
  );
}

function Faq() {
  return (
    <section id="perguntas" className="scroll-mt-16">
      <div className="mx-auto max-w-3xl px-4 py-14 sm:py-20 sm:px-6">
        <h2 className="text-balance font-display text-3xl font-semibold tracking-tight sm:text-4xl">Perguntas frequentes</h2>
        <div className="mt-8 divide-y rounded-xl border bg-card">
          {FAQ.map(({ q, a }) => (
            <details key={q} className="group">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring/50 [&::-webkit-details-marker]:hidden">
                {q}
                <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
              </summary>
              <p className="px-5 pb-5 text-sm leading-relaxed text-muted-foreground">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function FinalCta({ authed }) {
  return (
    <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
      <div className="flex flex-col items-start gap-6 rounded-2xl bg-primary px-8 py-12 text-primary-foreground md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-balance font-display text-3xl font-semibold tracking-tight">Bora fazer a próxima lista?</h2>
          <p className="mt-2">Sem anúncios, sem cartão e pronta em segundos.</p>
        </div>
        <Button asChild size="lg" variant="secondary">
          <Link to={authed || !API_ENABLED ? APP_HOME : '/login?mode=register'}>
            {authed ? 'Ir para minhas listas' : 'Começar agora'} <ArrowRight />
          </Link>
        </Button>
      </div>
      <div className="mt-10 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">Prefere um app? As versões para iPhone e Android estão a caminho.</p>
        <StoreBadges />
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-center gap-2">
          <Logo className="h-6 w-6" />
          <span>© {new Date().getFullYear()} Tá na Lista</span>
        </div>
        <nav aria-label="Rodapé" className="flex flex-wrap gap-x-5 gap-y-2">
          <Link to="/termos" className="inline-flex min-h-10 items-center hover:text-foreground">Termos de Uso</Link>
          <Link to="/privacidade" className="inline-flex min-h-10 items-center hover:text-foreground">Política de Privacidade</Link>
          <a href={`mailto:${CONTACT_EMAIL}`} className="inline-flex min-h-10 items-center hover:text-foreground">Contato</a>
        </nav>
      </div>
    </footer>
  );
}

export default function LandingPage() {
  const { status } = useAuth();
  const { state } = useLocation();
  const [stay] = useState(() => Boolean(state?.site));

  if (status === 'loading' && !stay) return <LoadingScreen />;
  if (status === 'authed' && !stay) return <Navigate to={APP_HOME} replace />;

  const authed = status === 'authed';

  return (
    <div className="min-h-dvh">
      <Header authed={authed} />
      <main>
        <Hero authed={authed} />
        <Features />
        <Sharing />
        <HowItWorks />
        <Pricing authed={authed} />
        <Faq />
        <FinalCta authed={authed} />
      </main>
      <Footer />
    </div>
  );
}

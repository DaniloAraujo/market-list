import { useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import {
  ArrowRight,
  ChartPie,
  CheckCheck,
  ChevronDown,
  CloudOff,
  Keyboard,
  LayoutGrid,
  Link2,
  MonitorSmartphone,
  Moon,
  Pencil,
  Search,
  StickyNote,
  Tags,
  Undo2,
  UserMinus,
  Users,
  Wallet,
} from 'lucide-react';
import { useAuth } from '@/auth/auth-context';
import ListMockup from '@/components/landing/ListMockup';
import ShareMockup from '@/components/landing/ShareMockup';
import StoreBadges from '@/components/landing/StoreBadges';
import Logo from '@/components/Logo';
import { Button } from '@/components/ui/button';
import { API_ENABLED } from '@/lib/api';
import { CONTACT_EMAIL } from '@/lib/contact';
import { APP_HOME, SITE_STATE } from '@/lib/routes';
import { LoadingScreen } from '@/pages/HomePage';

const FEATURES = [
  { Icon: LayoutGrid, title: 'Várias listas', text: 'Mercado, casa, viagem, trabalho. Cada coisa na sua lista, com modelos prontos para começar rápido.' },
  { Icon: Tags, title: 'Organizada por categoria', text: 'Hortifruti, açougue, padaria e categorias suas, com emoji. Os itens já aparecem agrupados.' },
  { Icon: Wallet, title: 'Preço e total na hora', text: 'Preço por unidade ou por quilo, de 250 em 250 g. O total da lista e o que já está no carrinho se atualizam sozinhos.' },
  { Icon: Users, title: 'Compartilhe em tempo real', text: 'Quem você convidar pode só ver ou também editar. Cada mudança aparece na hora, e você sabe quem mexeu em cada item.' },
  { Icon: ChartPie, title: 'Gráficos dos gastos', text: 'Veja quanto vai em cada categoria e o quanto falta pegar antes de chegar no caixa.' },
  { Icon: CloudOff, title: 'Sempre à mão', text: 'Suas listas ficam salvas na conta, abrem em qualquer aparelho e mostram a última versão mesmo sem internet.' },
];

const EXTRAS = [
  { Icon: StickyNote, text: 'Observação em cada item' },
  { Icon: Undo2, text: 'Desfazer remoções e ações em massa' },
  { Icon: CheckCheck, text: 'Marcar todos, limpar preços ou esvaziar a lista' },
  { Icon: Search, text: 'Busca e filtro por categoria' },
  { Icon: Moon, text: 'Tema claro e escuro' },
  { Icon: Keyboard, text: 'Atalhos de teclado no computador' },
];

const SHARE_POINTS = [
  { Icon: Link2, title: 'Convite seguro', text: 'Cada link vale para uma pessoa só e expira em 4 horas.' },
  { Icon: Pencil, title: 'Ver ou editar', text: 'Você decide se a pessoa só acompanha a lista ou também pode mexer nela.' },
  { Icon: UserMinus, title: 'Você no controle', text: 'Remova alguém da lista quando quiser. A lista continua sua.' },
];

const STEPS = [
  { title: 'Crie sua conta', text: 'Com e-mail ou com o Google, em poucos segundos.' },
  { title: 'Monte a lista', text: 'Adicione itens, quantidades e preços. Use um modelo se preferir.' },
  { title: 'Compartilhe e compre', text: 'Mande o convite e marquem juntos o que já está no carrinho.' },
];

const FAQ = [
  { q: 'O Tá na Lista é gratuito?', a: 'Sim. Você pode ter até 3 listas com até 150 itens cada, sem pagar nada.' },
  { q: 'Preciso instalar alguma coisa?', a: 'Não. No computador, é só entrar pelo navegador. Os apps para iPhone e Android chegam em breve nas lojas.' },
  { q: 'Como funciona o compartilhamento?', a: 'Você gera um convite e escolhe se a pessoa pode só ver ou também editar. O link vale para uma pessoa e expira em 4 horas. Você pode remover alguém a qualquer momento.' },
  { q: 'Minhas listas ficam salvas?', a: 'Ficam na sua conta, protegidas, e aparecem em qualquer aparelho onde você entrar.' },
  { q: 'Posso excluir minha conta?', a: 'Pode, a qualquer momento, pelo seu perfil. Veja os detalhes na Política de Privacidade.' },
];

const SECTIONS = [
  { id: 'recursos', label: 'Recursos' },
  { id: 'compartilhar', label: 'Compartilhar' },
  { id: 'como-funciona', label: 'Como funciona' },
  { id: 'perguntas', label: 'Perguntas' },
];

const scrollToSection = (event, id) => {
  event.preventDefault();
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

function Header({ authed }) {
  return (
    <header className="sticky top-0 z-30 border-b bg-background/85 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-4 sm:px-6">
        <Link to="/" state={SITE_STATE} onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="flex items-center gap-2.5">
          <Logo className="h-8 w-8" />
          <span className="font-display text-lg font-semibold tracking-tight">Tá na Lista</span>
        </Link>
        <nav aria-label="Seções" className="hidden items-center gap-6 text-sm text-muted-foreground md:flex">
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
      <Button asChild size="lg">
        <Link to="/login?mode=register">
          Criar conta grátis <ArrowRight />
        </Link>
      </Button>
      <Button asChild size="lg" variant="outline">
        <Link to="/login">Já tenho conta</Link>
      </Button>
    </div>
  );
}

function Hero({ authed }) {
  return (
    <section className="mx-auto grid max-w-6xl items-center gap-14 px-4 pb-20 pt-14 sm:px-6 lg:grid-cols-2 lg:pt-24">
      <div>
        <span className="inline-flex items-center gap-2 rounded-full bg-primary-soft px-3 py-1 text-xs font-medium text-accent-foreground">
          <MonitorSmartphone className="h-3.5 w-3.5" /> No computador agora, no celular em breve
        </span>
        <h1 className="mt-5 font-display text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
          Sua lista de compras, <span className="text-primary">organizada e compartilhada.</span>
        </h1>
        <p className="mt-5 max-w-xl text-lg text-muted-foreground">
          Monte listas por categoria, acompanhe o total enquanto compra e divida com quem mora com você. Tudo sincronizado
          em tempo real.
        </p>
        <div className="mt-8">
          <PrimaryCta authed={authed} />
        </div>
        <StoreBadges className="mt-8" />
      </div>
      <ListMockup />
    </section>
  );
}

function Features() {
  return (
    <section id="recursos" className="scroll-mt-16 border-y bg-card">
      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="max-w-2xl">
          <h2 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">Tudo o que a lista precisa, nada que atrapalhe</h2>
          <p className="mt-3 text-muted-foreground">Feito para a ida ao mercado ser mais rápida e sem esquecer nada.</p>
        </div>
        <div className="mt-12 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ Icon, title, text }) => (
            <div key={title}>
              <span className="grid h-10 w-10 place-content-center rounded-lg bg-primary-soft text-accent-foreground">
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-display text-lg font-semibold">{title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{text}</p>
            </div>
          ))}
        </div>
        <div className="mt-14 rounded-xl border bg-background p-6">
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
    <section id="compartilhar" className="mx-auto grid max-w-6xl scroll-mt-16 items-center gap-14 px-4 py-20 sm:px-6 lg:grid-cols-2">
      <ShareMockup />
      <div className="lg:order-first">
        <span className="inline-flex items-center gap-2 rounded-full bg-primary-soft px-3 py-1 text-xs font-medium text-accent-foreground">
          <Users className="h-3.5 w-3.5" /> Feito para fazer junto
        </span>
        <h2 className="mt-4 font-display text-3xl font-semibold tracking-tight sm:text-4xl">Uma lista, a casa toda</h2>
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
    </section>
  );
}

function HowItWorks() {
  return (
    <section id="como-funciona" className="mx-auto max-w-6xl scroll-mt-16 px-4 py-20 sm:px-6">
      <h2 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">Como funciona</h2>
      <ol className="mt-10 grid gap-6 md:grid-cols-3">
        {STEPS.map((step, index) => (
          <li key={step.title} className="rounded-xl border bg-card p-6">
            <span className="font-display text-3xl font-semibold text-primary">{index + 1}</span>
            <h3 className="mt-3 font-display text-lg font-semibold">{step.title}</h3>
            <p className="mt-1.5 text-sm text-muted-foreground">{step.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Faq() {
  return (
    <section id="perguntas" className="scroll-mt-16 border-t bg-card">
      <div className="mx-auto max-w-3xl px-4 py-20 sm:px-6">
        <h2 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">Perguntas frequentes</h2>
        <div className="mt-8 divide-y rounded-xl border bg-background">
          {FAQ.map(({ q, a }) => (
            <details key={q} className="group px-5 py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium [&::-webkit-details-marker]:hidden">
                {q}
                <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function FinalCta({ authed }) {
  return (
    <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
      <div className="flex flex-col items-start gap-6 rounded-2xl bg-primary px-8 py-12 text-primary-foreground md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="font-display text-3xl font-semibold tracking-tight">Bora fazer a próxima lista?</h2>
          <p className="mt-2 opacity-90">Grátis, sem anúncios e pronta em segundos.</p>
        </div>
        <Button asChild size="lg" variant="secondary">
          <Link to={authed || !API_ENABLED ? APP_HOME : '/login?mode=register'}>
            {authed ? 'Ir para minhas listas' : 'Começar agora'} <ArrowRight />
          </Link>
        </Button>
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
          <Link to="/termos" className="hover:text-foreground">Termos de Uso</Link>
          <Link to="/privacidade" className="hover:text-foreground">Política de Privacidade</Link>
          <a href={`mailto:${CONTACT_EMAIL}`} className="hover:text-foreground">Contato</a>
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
        <Faq />
        <FinalCta authed={authed} />
      </main>
      <Footer />
    </div>
  );
}

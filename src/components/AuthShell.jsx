import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';
import { usePageTitle } from '@/hooks/usePageTitle';
import Logo from '@/components/Logo';

function Aside({ points }) {
  return (
    <section className="hidden flex-col justify-center border-l bg-primary-soft px-12 py-10 text-accent-foreground lg:flex xl:px-20">
      <p className="max-w-md font-display text-4xl font-semibold leading-tight tracking-tight">A lista da família, com o total antes do caixa.</p>
      <ul className="mt-8 max-w-md space-y-4">
        {points.map((point) => (
          <li key={point} className="flex items-start gap-3">
            <Check className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" /> {point}
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function AuthShell({ points, ...props }) {
  if (!points) return <Panel {...props} />;
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-2">
      <Panel {...props} />
      <Aside points={points} />
    </div>
  );
}

function Panel({ title, subtitle, children, footer }) {
  usePageTitle(title);
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center px-4 py-10">
      <Link to="/" className="mx-auto mb-8 flex items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50">
        <Logo className="h-9 w-9" />
        <span className="font-display text-lg font-semibold tracking-tight">Tá na Lista</span>
      </Link>

      <div className="rounded-xl border bg-card p-6">
        <h1 className="font-display text-xl font-semibold tracking-tight">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>}
        <div className="mt-5">{children}</div>
      </div>

      {footer && <div className="mt-4 text-center text-sm text-muted-foreground">{footer}</div>}

      <p className="mt-6 text-center text-xs text-muted-foreground">
        <Link to="/termos" className="underline-offset-4 hover:underline">Termos de Uso</Link>
        {' · '}
        <Link to="/privacidade" className="underline-offset-4 hover:underline">Política de Privacidade</Link>
      </p>
    </main>
  );
}

import { Check, Eye, Link2, Pencil } from 'lucide-react';

const PEOPLE = [
  { initial: 'V', name: 'Você', detail: 'Dono da lista', role: null, tone: 'bg-primary text-primary-foreground' },
  { initial: 'A', name: 'Ana', detail: 'Pode editar', role: Pencil, tone: 'bg-success-soft text-success' },
  { initial: 'P', name: 'Pedro', detail: 'Só pode ver', role: Eye, tone: 'bg-secondary text-secondary-foreground' },
];

export default function ShareMockup() {
  return (
    <div aria-hidden="true" className="relative mx-auto w-full max-w-md select-none">
      <div className="absolute -inset-6 -z-10 rounded-[2rem] bg-primary-soft/70 blur-2xl" />
      <div className="overflow-hidden rounded-2xl border bg-card shadow-lift">
        <div className="border-b px-5 py-4">
          <p className="font-display text-lg font-semibold">Compartilhar “Mercado da semana”</p>
          <p className="mt-0.5 text-xs text-muted-foreground">3 pessoas nesta lista</p>
        </div>
        <ul className="divide-y">
          {PEOPLE.map(({ initial, name, detail, role: Role, tone }) => (
            <li key={name} className="flex items-center gap-3 px-5 py-3">
              <span className={`grid h-9 w-9 shrink-0 place-content-center rounded-full text-sm font-semibold ${tone}`}>{initial}</span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium">{name}</span>
                <span className="block text-xs text-muted-foreground">{detail}</span>
              </span>
              {Role && <Role className="h-4 w-4 text-muted-foreground" />}
            </li>
          ))}
        </ul>
        <div className="space-y-3 border-t bg-surface px-5 py-4">
          <div className="flex items-center gap-2 rounded-lg border bg-card px-3 py-2 text-xs">
            <Link2 className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
            <span className="min-w-0 flex-1 truncate text-muted-foreground">tanalistaapp.com/invite/k8Fq2…</span>
            <span className="inline-flex items-center gap-1 font-medium text-success">
              <Check className="h-3.5 w-3.5" /> Copiado
            </span>
          </div>
          <p className="text-xs text-muted-foreground">Vale para uma pessoa · expira em 4 horas</p>
        </div>
      </div>
    </div>
  );
}

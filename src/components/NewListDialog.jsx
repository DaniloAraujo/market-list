import { useState } from 'react';
import { ArrowLeft, Plus } from 'lucide-react';
import Field from '@/components/form/Field';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { LIST_TEMPLATES, templateCategories } from '@/data/listTemplates';
import { cn } from '@/lib/utils';
import { BUILTIN_CATEGORIES } from '@/utils/categoryUtils';
import { formatQuantity, showQuantity } from '@/utils/quantityUtils';

const EMOJI_BY_CATEGORY = Object.fromEntries(BUILTIN_CATEGORIES.map((category) => [category.key, category.emoji]));

export function TemplateOptions({ onPick, className }) {
  return (
    <ul className={cn('grid gap-2 min-[360px]:grid-cols-2', className)}>
      {LIST_TEMPLATES.map((template) => (
        <li key={template.id}>
          <button
            type="button"
            onClick={() => onPick(template)}
            className="flex min-h-12 w-full items-center gap-2.5 rounded-lg border bg-card px-3 py-2 text-left transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
          >
            <span className="text-xl leading-none" aria-hidden="true">
              {template.emoji}
            </span>
            <span className="min-w-0 flex-1">
              <span className="line-clamp-2 text-sm font-medium leading-tight">{template.name}</span>
              <span className="block text-xs text-muted-foreground">{template.items.length} itens</span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

function Start({ onBlank, onPick, busy }) {
  const [name, setName] = useState('');
  return (
    <div className="space-y-5">
      <form
        className="space-y-3"
        onSubmit={(event) => {
          event.preventDefault();
          onBlank(name);
        }}
      >
        <Field label="Nome da lista" optional>
          <Input value={name} onChange={(event) => setName(event.target.value)} maxLength={80} placeholder="Ex: Mercado do mês" autoComplete="off" />
        </Field>
        <Button type="submit" className="w-full" disabled={busy}>
          <Plus /> {busy ? 'Criando...' : 'Criar lista vazia'}
        </Button>
      </form>
      <section className="space-y-2">
        <h3 className="text-sm font-medium">Ou comece com um modelo pronto</h3>
        <TemplateOptions onPick={onPick} className="max-h-[38vh] overflow-y-auto pr-1" />
      </section>
    </div>
  );
}

function Preview({ template, onBack, onCreate, busy }) {
  const emojiByCategory = {
    ...EMOJI_BY_CATEGORY,
    ...Object.fromEntries(templateCategories(template).map((category) => [category.key, category.emoji])),
  };

  return (
    <div className="space-y-3">
      <ul className="max-h-[40vh] divide-y overflow-y-auto rounded-xl border">
        {template.items.map((entry) => (
          <li key={entry.name} className="flex items-start gap-2.5 px-3 py-2 text-sm">
            <span aria-hidden="true" className="w-5 shrink-0 text-center">
              {emojiByCategory[entry.category]}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block">{entry.name}</span>
              {entry.note && <span className="block text-xs text-muted-foreground">{entry.note}</span>}
            </span>
            {showQuantity(entry) && <span className="shrink-0 text-xs tabular-nums text-muted-foreground">{formatQuantity(entry)}</span>}
          </li>
        ))}
      </ul>
      <p className="text-xs text-muted-foreground">
        É só um ponto de partida: depois de criar, você pode adicionar mais itens e remover os que não quiser.
      </p>
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-between">
        <Button type="button" variant="ghost" onClick={onBack} disabled={busy}>
          <ArrowLeft /> Voltar
        </Button>
        <Button type="button" onClick={() => onCreate(template)} disabled={busy}>
          {busy ? 'Criando...' : 'Usar este modelo'}
        </Button>
      </div>
    </div>
  );
}

function Content({ initial, onBlank, onTemplate, onClose }) {
  const [template, setTemplate] = useState(initial);
  const [busy, setBusy] = useState(false);

  const run = async (action) => {
    setBusy(true);
    try {
      await action();
      onClose();
    } catch {
      return;
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <DialogHeader>
        <DialogTitle>{template ? `${template.emoji} ${template.name}` : 'Nova lista'}</DialogTitle>
        <DialogDescription>{template ? template.description : 'Dê um nome ou escolha um modelo.'}</DialogDescription>
      </DialogHeader>
      {template ? (
        <Preview template={template} busy={busy} onBack={() => setTemplate(null)} onCreate={(picked) => run(() => onTemplate(picked))} />
      ) : (
        <Start busy={busy} onBlank={(name) => run(() => onBlank(name))} onPick={setTemplate} />
      )}
    </>
  );
}

export default function NewListDialog({ open, template = null, onOpenChange, onBlank, onTemplate }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        {open && <Content initial={template} onBlank={onBlank} onTemplate={onTemplate} onClose={() => onOpenChange(false)} />}
      </DialogContent>
    </Dialog>
  );
}

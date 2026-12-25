import { useId, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown, ListPlus, Lock, Plus, SlidersHorizontal } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCategories } from '@/categories/categories-context';
import { DetailFields, NameField } from '@/components/form/ProductFields';
import { Button } from '@/components/ui/button';
import { guessCategory, matchSuggestions } from '@/lib/guessCategory';
import { normalizeName, parseEntry, splitEntries } from '@/lib/quickAdd';
import { APP_HOME } from '@/lib/routes';
import { cn } from '@/lib/utils';
import { getCategoryLabel, resolveCategory } from '@/utils/categoryUtils';
import { centsToReais, formatBRL } from '@/utils/currencyUtils';
import { formatQuantity, showQuantity } from '@/utils/quantityUtils';

const EMPTY = { name: '', category: '', quantity: 1, unit: 'un', priceCents: '', note: '' };
const NO_MEMORY = { priceMemory: false, suggestions: [] };

const summarize = ({ category, quantity, unit, unitPrice, note }, custom) =>
  [
    category ? getCategoryLabel(category, custom) : null,
    showQuantity({ quantity, unit }) ? formatQuantity({ quantity, unit }) : null,
    unitPrice > 0 ? formatBRL(unitPrice) : null,
    note ? 'com observação' : null,
  ]
    .filter(Boolean)
    .join(' · ');

function Suggestion({ id, entry, active, showPrice, onPick }) {
  const { custom } = useCategories();
  const category = resolveCategory(entry.category || 'outros', custom);
  return (
    <li
      id={id}
      role="option"
      aria-selected={active}
      onPointerDown={(event) => event.preventDefault()}
      onClick={() => onPick(entry)}
      className={cn('flex min-h-11 cursor-pointer items-center gap-3 px-3 py-2 text-sm', active ? 'bg-muted' : 'hover:bg-muted/60')}
    >
      <span aria-hidden="true">{category.emoji}</span>
      <span className="min-w-0 flex-1 truncate">{entry.name}</span>
      {showPrice && entry.lastPriceCents > 0 && (
        <span className="shrink-0 text-right text-xs text-muted-foreground">
          último <span className="font-medium tabular-nums text-foreground">{formatBRL(entry.lastPriceCents / 100)}</span>
          {entry.lowestPriceCents > 0 && entry.lowestPriceCents < entry.lastPriceCents && (
            <span className="tabular-nums"> · menor {formatBRL(entry.lowestPriceCents / 100)}</span>
          )}
        </span>
      )}
    </li>
  );
}

export default function AddProductForm({ onAdd, onAddMany, blockedReason, count, max, memory = NO_MEMORY, pendingNames = [], canUpgrade = false }) {
  const [values, setValues] = useState(EMPTY);
  const [error, setError] = useState('');
  const [engaged, setEngaged] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const inputRef = useRef(null);
  const listboxId = useId();
  const { custom } = useCategories();

  const change = (patch) => setValues((v) => ({ ...v, ...patch }));

  const known = useMemo(() => new Map(memory.suggestions.map((entry) => [normalizeName(entry.name), entry])), [memory]);

  const customCategory = (key) => !key.startsWith('c_') || custom.some((item) => item.id === key);
  const chosenCategory = customCategory(values.category) ? values.category : '';

  const resolve = (text) => {
    const entry = parseEntry(text);
    const remembered = known.get(normalizeName(entry.name))?.category ?? '';
    return { ...entry, category: (customCategory(remembered) && remembered) || guessCategory(entry.name), note: '' };
  };

  const entries = splitEntries(values.name);
  const several = entries.length > 1;
  const parsed = resolve(entries[0] ?? '');
  const typedAmount = Number(values.quantity) > 1 || values.unit !== 'un';
  const product = {
    name: parsed.name,
    category: chosenCategory || parsed.category,
    quantity: typedAmount ? Number(values.quantity) || 1 : parsed.quantity,
    unit: typedAmount ? values.unit : parsed.unit,
    unitPrice: centsToReais(values.priceCents) || parsed.unitPrice,
    note: values.note.trim(),
  };
  const summary = several ? '' : summarize(product, custom);
  const suggestions = !several && open ? matchSuggestions(parsed.name, memory.suggestions) : [];
  const expanded = suggestions.length > 0;
  const repeated = !several && product.name && pendingNames.includes(normalizeName(product.name));

  const clear = (sent) => {
    if (inputRef.current && inputRef.current.value !== sent) {
      setValues((v) => ({ ...EMPTY, name: v.name }));
      return;
    }
    setValues(EMPTY);
    setError('');
    setOpen(false);
    setActive(-1);
  };

  const run = async (action) => {
    if (busy) return;
    const sent = values.name;
    setBusy(true);
    const accepted = await action();
    setBusy(false);
    if (accepted) clear(sent);
    inputRef.current?.focus();
  };

  const addText = (list) => run(() => onAddMany(list.map(resolve)));

  const pick = (entry) => {
    const lastPrice = memory.priceMemory ? (entry.lastPriceCents ?? 0) / 100 : 0;
    run(() =>
      onAdd({
        ...product,
        name: entry.name,
        category: chosenCategory || (customCategory(entry.category) ? entry.category : ''),
        unit: typedAmount || parsed.unit === 'kg' ? product.unit : (entry.unit ?? 'un'),
        quantity: !typedAmount && parsed.unit !== 'kg' && entry.unit === 'kg' ? parsed.quantity * 4 : product.quantity,
        unitPrice: product.unitPrice || lastPrice,
      })
    );
  };

  const submit = (event) => {
    event.preventDefault();
    if (expanded && active >= 0) return pick(suggestions[active]);
    if (entries.length === 0) return setError('Digite o nome do produto');
    return several ? addText(entries) : run(() => onAdd(product));
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Escape' && expanded) {
      event.stopPropagation();
      setOpen(false);
      setActive(-1);
      return;
    }
    if (!expanded || (event.key !== 'ArrowDown' && event.key !== 'ArrowUp')) return;
    event.preventDefault();
    const step = event.key === 'ArrowDown' ? 1 : -1;
    const slots = suggestions.length + 1;
    setActive((current) => ((current + 1 + step + slots) % slots) - 1);
  };

  const handlePaste = (event) => {
    const text = event.clipboardData.getData('text');
    if (!/\n/.test(text.trim())) return;
    const lines = splitEntries(text);
    if (lines.length < 2) return;
    event.preventDefault();
    addText(lines);
  };

  if (blockedReason) {
    return (
      <p className="flex items-start gap-2 rounded-lg bg-muted px-3 py-3 text-sm text-muted-foreground" role="status">
        <Lock className="mt-0.5 h-4 w-4 shrink-0" />
        {blockedReason}
      </p>
    );
  }

  const nearLimit = max != null && count >= max * 0.8;

  return (
    <form onSubmit={submit} noValidate className="space-y-2">
      <div className="relative flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <NameField
            ref={inputRef}
            label={null}
            aria-label="Nome do produto"
            role="combobox"
            aria-expanded={expanded}
            aria-controls={listboxId}
            aria-autocomplete="list"
            aria-activedescendant={expanded && active >= 0 ? `${listboxId}-${active}` : undefined}
            placeholder="Ex: 2 kg de batata, arroz, café"
            maxLength={600}
            className="h-11"
            value={values.name}
            error={error}
            onFocus={() => {
              setOpen(true);
              setEngaged(true);
            }}
            onBlur={() => setOpen(false)}
            onKeyDown={handleKeyDown}
            onPaste={handlePaste}
            onChange={(name) => {
              change({ name });
              setError('');
              setOpen(true);
              setActive(-1);
            }}
          />
        </div>
        <Button type="submit" size="icon" aria-label="Adicionar à lista" disabled={busy} className="h-11 w-11">
          <Plus className="!size-5" />
        </Button>
        <ul
          id={listboxId}
          role="listbox"
          aria-label="Sugestões"
          hidden={!expanded}
          className="absolute inset-x-0 top-12 z-20 overflow-hidden rounded-lg border bg-popover py-1 shadow-lift"
        >
          {suggestions.map((entry, index) => (
            <Suggestion
              key={entry.name}
              id={`${listboxId}-${index}`}
              entry={entry}
              active={index === active}
              showPrice={memory.priceMemory}
              onPick={pick}
            />
          ))}
        </ul>
      </div>

      <div className={cn('flex items-center gap-3', !engaged && !nearLimit && 'max-sm:hidden')}>
        {several ? (
          <p className="flex min-h-10 items-center gap-2 text-sm text-muted-foreground" role="status">
            <ListPlus className="h-4 w-4 shrink-0" aria-hidden="true" /> Vai adicionar {entries.length} itens
          </p>
        ) : (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setDetailsOpen((o) => !o)}
            aria-expanded={detailsOpen}
            className="h-10 min-w-0 justify-start gap-1.5 px-3 text-xs lg:h-8"
          >
            <SlidersHorizontal className="!size-3.5 text-muted-foreground" />
            <span className="truncate">{detailsOpen || !summary ? 'Mais detalhes' : summary}</span>
            <ChevronDown className={cn('!size-3.5 text-muted-foreground transition-transform', detailsOpen && 'rotate-180')} />
          </Button>
        )}
        {repeated && (
          <span className="min-w-0 truncate text-xs text-muted-foreground" role="status">
            Já está na lista
          </span>
        )}
        {max != null && (
          <span className={cn('ml-auto shrink-0 text-xs tabular-nums text-muted-foreground', nearLimit && 'font-medium text-foreground')}>
            {count}/{max} itens
            {nearLimit && canUpgrade && (
              <>
                {' · '}
                <Link to={`${APP_HOME}/planos`} className="underline underline-offset-4">
                  aumentar
                </Link>
              </>
            )}
          </span>
        )}
      </div>

      <AnimatePresence initial={false}>
        {detailsOpen && !several && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className="-mx-1 overflow-hidden px-1"
          >
            <div className="pb-1 pt-2">
              <DetailFields values={{ ...values, category: chosenCategory || (values.name ? parsed.category : '') }} onChange={change} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </form>
  );
}

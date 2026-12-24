import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Lock, Plus, Users } from 'lucide-react';
import { cn } from '@/lib/utils';

function Arrow({ side, onClick }) {
  const Icon = side === 'left' ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      tabIndex={-1}
      onClick={onClick}
      aria-label={side === 'left' ? 'Ver listas anteriores' : 'Ver mais listas'}
      className={cn(
        'absolute inset-y-0 z-10 hidden w-10 place-content-center from-card from-60% to-transparent text-muted-foreground hover:text-foreground sm:grid',
        side === 'left' ? 'left-0 bg-gradient-to-r' : 'right-0 bg-gradient-to-l'
      )}
    >
      <Icon className="h-4 w-4" />
    </button>
  );
}

function Tab({ list, active, onSelect }) {
  const pending = Math.max(0, (list.itemCount ?? 0) - (list.collectedCount ?? 0));
  return (
    <button
      type="button"
      data-active={active || undefined}
      aria-current={active ? 'page' : undefined}
      onClick={() => onSelect(list.id)}
      title={list.locked ? `${list.name} (bloqueada pelo limite do plano)` : list.name}
      className={cn(
        'inline-flex h-10 max-w-[13rem] shrink-0 items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 lg:h-9',
        active
          ? 'border-foreground bg-foreground text-background'
          : 'border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground',
        list.locked && 'border-dashed'
      )}
    >
      {list.locked ? (
        <Lock className="h-3.5 w-3.5 shrink-0" aria-label="Bloqueada" />
      ) : (
        list.role !== 'owner' && <Users className="h-3.5 w-3.5 shrink-0" aria-label="Compartilhada com você" />
      )}
      <span className="truncate">{list.name || 'Sem nome'}</span>
      {!list.locked && pending > 0 && (
        <span className="shrink-0 text-xs tabular-nums" aria-label={`${pending} a pegar`}>
          {pending}
        </span>
      )}
    </button>
  );
}

export default function ListTabs({ lists, currentId, onSelect, onNewList }) {
  const scroller = useRef(null);
  const [edges, setEdges] = useState({ left: false, right: false });

  const measure = useCallback(() => {
    const node = scroller.current;
    if (!node) return;
    const left = node.scrollLeft > 4;
    const right = node.scrollLeft + node.clientWidth < node.scrollWidth - 4;
    setEdges((previous) => (previous.left === left && previous.right === right ? previous : { left, right }));
  }, []);

  useEffect(() => {
    measure();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(measure);
    observer.observe(scroller.current);
    return () => observer.disconnect();
  }, [measure, lists]);

  useEffect(() => {
    const node = scroller.current;
    const active = node?.querySelector('[data-active]');
    if (!active) return;
    const target = active.offsetLeft - (node.clientWidth - active.offsetWidth) / 2;
    node.scrollTo?.({ left: Math.max(0, target), behavior: 'smooth' });
  }, [currentId, lists.length]);

  const scrollBy = (direction) => scroller.current?.scrollBy({ left: direction * 240, behavior: 'smooth' });

  return (
    <nav aria-label="Trocar de lista" className="relative border-b bg-card">
      {edges.left && <Arrow side="left" onClick={() => scrollBy(-1)} />}
      <div ref={scroller} onScroll={measure} className="scrollbar-none relative flex gap-2 overflow-x-auto px-4 py-2.5 sm:px-6 lg:px-10">
        {lists.map((list) => (
          <Tab key={list.id} list={list} active={list.id === currentId} onSelect={onSelect} />
        ))}
        <button
          type="button"
          onClick={onNewList}
          className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full border border-dashed border-input px-4 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 lg:h-9"
        >
          <Plus className="h-4 w-4" /> Nova lista
        </button>
      </div>
      {edges.right && <Arrow side="right" onClick={() => scrollBy(1)} />}
    </nav>
  );
}

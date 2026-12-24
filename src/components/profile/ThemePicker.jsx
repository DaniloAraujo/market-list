import { Check, Monitor, Moon, Sun } from 'lucide-react';
import { useTheme } from '@/hooks/useTheme';
import { moveRadio } from '@/lib/radioKeys';
import { cn } from '@/lib/utils';

const OPTIONS = [
  { value: 'light', label: 'Claro', Icon: Sun, preview: 'bg-[#f7f4ee]', bar: 'bg-white', line: 'bg-[#e6e1d8]' },
  { value: 'dark', label: 'Escuro', Icon: Moon, preview: 'bg-[#22252a]', bar: 'bg-[#2d3036]', line: 'bg-[#3b3f46]' },
  { value: 'system', label: 'Sistema', Icon: Monitor, preview: 'bg-[linear-gradient(135deg,#f7f4ee_50%,#22252a_50%)]', bar: 'bg-white/80', line: 'bg-[#9a968f]/50' },
];

export default function ThemePicker() {
  const { mode, setMode } = useTheme();

  return (
    <div role="radiogroup" onKeyDown={moveRadio} aria-label="Tema" className="grid grid-cols-3 gap-3">
      {OPTIONS.map(({ value, label, Icon, preview, bar, line }) => {
        const active = mode === value;
        return (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => setMode(value)}
            className={cn(
              'group rounded-xl border p-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50',
              active ? 'border-primary bg-primary-soft/50' : 'hover:bg-muted'
            )}
          >
            <span aria-hidden="true" className={cn('block h-16 overflow-hidden rounded-lg border p-2', preview)}>
              <span className={cn('block h-3 w-3/4 rounded', bar)} />
              <span className={cn('mt-2 block h-1.5 w-1/2 rounded', line)} />
              <span className={cn('mt-1 block h-1.5 w-2/3 rounded', line)} />
            </span>
            <span className="mt-2 flex items-center gap-1.5 px-1 text-sm font-medium">
              <Icon className="h-3.5 w-3.5 text-muted-foreground" />
              <span className="flex-1">{label}</span>
              {active && <Check className="h-4 w-4 text-primary" />}
            </span>
          </button>
        );
      })}
    </div>
  );
}

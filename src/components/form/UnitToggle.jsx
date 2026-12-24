import { UNITS } from '@/utils/quantityUtils';
import { moveRadio } from '@/lib/radioKeys';
import { cn } from '@/lib/utils';

export default function UnitToggle({ value, onChange }) {
  return (
    <div role="radiogroup" onKeyDown={moveRadio} aria-label="Unidade de medida" className="inline-flex rounded-md bg-muted p-0.5">
      {UNITS.map((unit) => (
        <button
          key={unit.value}
          type="button"
          role="radio"
          aria-checked={value === unit.value}
          aria-label={unit.name}
          title={unit.name}
          onClick={() => onChange(unit.value)}
          className={cn(
            'h-9 min-w-11 rounded px-2 text-xs font-medium text-muted-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 lg:h-6 lg:min-w-8',
            value === unit.value && 'bg-card text-foreground'
          )}
        >
          {unit.label}
        </button>
      ))}
    </div>
  );
}

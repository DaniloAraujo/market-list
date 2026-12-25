import { cn } from '@/lib/utils';

export function PageHeader({ title, description, actions, actionsClassName, children, className }) {
  return (
    <header className={cn('border-b bg-card', className)}>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 px-4 py-3 sm:px-6 sm:py-5 lg:px-10">
        {children ?? (
          <div className="min-w-0 flex-1">
            <h1 className="font-display text-2xl font-semibold tracking-tight">{title}</h1>
            {description && <p className="mt-0.5 hidden text-sm text-muted-foreground sm:block">{description}</p>}
          </div>
        )}
        {actions && <div className={cn('flex shrink-0 items-center gap-2', actionsClassName)}>{actions}</div>}
      </div>
    </header>
  );
}

export function PageBody({ className, children }) {
  return <div className={cn('px-4 py-4 sm:px-6 sm:py-6 lg:px-10 lg:py-8', className)}>{children}</div>;
}

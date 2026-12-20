import { cn } from '@/lib/utils';

const AppleIcon = () => (
  <svg viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor" aria-hidden="true">
    <path d="M16.37 12.73c-.02-2.3 1.88-3.4 1.96-3.46-1.07-1.56-2.73-1.77-3.32-1.8-1.41-.14-2.76.83-3.47.83-.72 0-1.82-.81-2.99-.79-1.54.02-2.96.9-3.75 2.27-1.6 2.78-.41 6.89 1.15 9.14.76 1.1 1.67 2.34 2.86 2.3 1.15-.05 1.58-.74 2.97-.74 1.38 0 1.77.74 2.98.72 1.23-.02 2.01-1.12 2.76-2.23.87-1.28 1.23-2.52 1.25-2.58-.03-.01-2.39-.92-2.4-3.66ZM14.1 6c.63-.77 1.06-1.83.94-2.9-.91.04-2.02.61-2.67 1.37-.58.67-1.1 1.76-.96 2.8 1.02.08 2.06-.52 2.69-1.27Z" />
  </svg>
);

const PlayIcon = () => (
  <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
    <path fill="#34A853" d="M3.6 2.3c-.3.3-.4.7-.4 1.3v16.8c0 .6.1 1 .4 1.3l9.3-9.7-9.3-9.7Z" />
    <path fill="#FBBC05" d="m16 15.1-3.1-3.1 3.1-3.2 3.7 2.1c1.1.6 1.1 1.6 0 2.2L16 15.1Z" />
    <path fill="#EA4335" d="M16 15.1 12.9 12l-9.3 9.7c.4.4 1 .4 1.7 0L16 15.1Z" />
    <path fill="#4285F4" d="M16 8.9 5.3 2.3c-.7-.4-1.3-.4-1.7 0l9.3 9.7L16 8.9Z" />
  </svg>
);

function Badge({ Icon, top, bottom }) {
  return (
    <span className="inline-flex h-12 items-center gap-2.5 rounded-xl bg-foreground px-4 text-background" title="Em breve">
      <Icon />
      <span className="text-left leading-tight">
        <span className="block text-[10px] uppercase tracking-wide opacity-80">{top}</span>
        <span className="block text-sm font-semibold">{bottom}</span>
      </span>
    </span>
  );
}

export default function StoreBadges({ className }) {
  return (
    <div className={cn('flex flex-wrap items-center gap-3', className)}>
      <Badge Icon={AppleIcon} top="Em breve na" bottom="App Store" />
      <Badge Icon={PlayIcon} top="Em breve no" bottom="Google Play" />
    </div>
  );
}

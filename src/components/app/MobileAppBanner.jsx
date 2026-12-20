import { useState } from 'react';
import { Smartphone, X } from 'lucide-react';

const KEY = 'mobile-banner:dismissed';

const isDismissed = () => {
  try {
    return sessionStorage.getItem(KEY) === '1';
  } catch {
    return false;
  }
};

export default function MobileAppBanner() {
  const [hidden, setHidden] = useState(isDismissed);
  if (hidden) return null;

  const close = () => {
    try {
      sessionStorage.setItem(KEY, '1');
    } catch {
    }
    setHidden(true);
  };

  return (
    <div className="flex items-center gap-3 border-b bg-primary-soft px-4 py-2.5 text-sm text-accent-foreground md:hidden">
      <Smartphone className="h-4 w-4 shrink-0" aria-hidden="true" />
      <p className="min-w-0 flex-1">O app do Tá na Lista chega em breve na App Store e no Google Play.</p>
      <button
        type="button"
        onClick={close}
        aria-label="Fechar aviso"
        className="grid h-7 w-7 shrink-0 place-content-center rounded-md hover:bg-background/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}

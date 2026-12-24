import { useEffect, useState } from 'react';
import { API_ENABLED, api } from '@/lib/api';

export function useBilling(enabled = true, version = '') {
  const [billing, setBilling] = useState(null);

  useEffect(() => {
    if (!API_ENABLED || !enabled) return undefined;
    let cancelled = false;
    api('/v1/billing')
      .then((data) => !cancelled && setBilling(data))
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [enabled, version]);

  return enabled ? billing : null;
}

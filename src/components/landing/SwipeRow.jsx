import { useLayoutEffect, useRef } from 'react';
import { cn } from '@/lib/utils';

export const SWIPE_CARD = 'w-[82%] max-w-80 shrink-0 snap-start sm:w-auto sm:max-w-none';

export default function SwipeRow({ as: Tag = 'ul', label, startAt = 0, className, children }) {
  const ref = useRef(null);

  useLayoutEffect(() => {
    const row = ref.current;
    const card = row?.children[startAt];
    if (card && startAt > 0) row.scrollLeft += card.getBoundingClientRect().left - row.getBoundingClientRect().left - 16;
  }, [startAt]);

  return (
    <Tag
      ref={ref}
      tabIndex={0}
      aria-label={label}
      className={cn(
        'scrollbar-none -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring/50 sm:mx-0 sm:grid sm:overflow-visible sm:p-0',
        className
      )}
    >
      {children}
    </Tag>
  );
}

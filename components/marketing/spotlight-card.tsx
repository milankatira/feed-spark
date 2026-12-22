'use client';

import { cn } from '@/lib/utils';

/** A card whose border and surface light up around the pointer. */
export function SpotlightCard({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      onPointerMove={(event) => {
        const card = event.currentTarget;
        const { left, top } = card.getBoundingClientRect();
        card.style.setProperty('--x', `${event.clientX - left}px`);
        card.style.setProperty('--y', `${event.clientY - top}px`);
      }}
      className={cn(
        'spotlight relative rounded-3xl border bg-card text-card-foreground shadow-[0_24px_48px_-32px_hsl(var(--shade))]',
        className
      )}
    >
      {children}
    </div>
  );
}

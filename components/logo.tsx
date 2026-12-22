import { Zap } from 'lucide-react';
import { cn } from '@/lib/utils';

/** The bolt and the name, in the text color: white on dark, black on light. */
export function Logo({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-2 text-lg font-bold tracking-tight text-foreground',
        className
      )}
    >
      <Zap
        className='size-[1.2em] shrink-0 fill-current'
        strokeWidth={1.5}
        aria-hidden='true'
      />
      <span>FeedSpark</span>
    </span>
  );
}

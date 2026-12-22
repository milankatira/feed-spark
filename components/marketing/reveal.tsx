'use client';

import { cn } from '@/lib/utils';
import { useInView } from './use-in-view';

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  /** Milliseconds to wait, for staggering siblings. */
  delay?: number;
}

export function Reveal({ children, className, delay = 0 }: RevealProps) {
  const { ref, inView } = useInView<HTMLDivElement>(0.15);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: inView ? `${delay}ms` : '0ms' }}
      className={cn(
        'transition-[opacity,transform,translate,scale,rotate] ease-out-strong',
        inView ? 'duration-700' : 'translate-y-5 opacity-0 duration-0',
        className
      )}
    >
      {children}
    </div>
  );
}

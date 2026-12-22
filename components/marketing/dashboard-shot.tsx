'use client';

import Image from 'next/image';
import phoneDark from '@/public/landing/responses-phone-dark.webp';
import phoneLight from '@/public/landing/responses-phone-light.webp';
import wideDark from '@/public/landing/responses-wide-dark.webp';
import wideLight from '@/public/landing/responses-wide-light.webp';
import { cn } from '@/lib/utils';
import { useInView } from './use-in-view';

const ALT =
  'The Insights page: submissions by day, a date filter, and a table of responses with a Download CSV button.';

// One per theme and screen size. The hidden ones are never downloaded.
const SHOTS = [
  { src: wideLight, className: 'hidden sm:block sm:dark:hidden' },
  { src: wideDark, className: 'hidden sm:dark:block' },
  { src: phoneLight, className: 'sm:hidden dark:hidden' },
  { src: phoneDark, className: 'hidden dark:block sm:dark:hidden' },
];

/** The real dashboard, which tilts upright as it scrolls into view. */
export function DashboardShot() {
  const { ref, inView } = useInView<HTMLDivElement>(0.15);

  return (
    <div ref={ref} className='relative mt-10 lg:mt-14'>
      <div
        aria-hidden='true'
        className='absolute inset-x-[8%] -bottom-6 top-1/3 rounded-full bg-brand/25 blur-3xl'
      />
      <div
        className={cn(
          'relative overflow-hidden rounded-2xl border bg-card shadow-[0_40px_80px_-32px_hsl(var(--shade))] transition-[opacity,transform] ease-out-strong sm:rounded-3xl',
          inView
            ? 'duration-1000'
            : 'opacity-0 duration-0 motion-safe:transform-[perspective(1600px)_translateY(48px)_rotateX(12deg)_scale(0.97)]'
        )}
      >
        {SHOTS.map(({ src, className }) => (
          <Image
            key={src.src}
            src={src}
            alt={ALT}
            sizes='(min-width: 1152px) 1104px, 100vw'
            className={cn('h-auto w-full', className)}
          />
        ))}
      </div>
    </div>
  );
}

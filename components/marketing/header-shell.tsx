'use client';

import { useEffect, useState } from 'react';
import { NAV_LINKS } from '@/constant/links';
import { cn } from '@/lib/utils';

/** Full width at the top of the page, then a floating pill on scroll. */
export function HeaderShell({ children }: { children: React.ReactNode }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 24);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  return (
    <header className='fixed inset-x-0 top-0 z-50 px-3 pt-3'>
      <div
        className={cn(
          'mx-auto flex h-14 items-center justify-between gap-4 rounded-full border transition-[max-width,background-color,border-color,padding,box-shadow] duration-500 ease-out-strong',
          scrolled
            ? 'max-w-4xl border-foreground/10 bg-background/90 dark:bg-background/70 pl-5 pr-2 shadow-[0_12px_32px_-12px_hsl(var(--shade))] backdrop-blur-xl'
            : 'max-w-6xl border-transparent px-[3px] sm:px-[11px] xl:px-[23px]'
        )}
      >
        {children}
      </div>
    </header>
  );
}

/** Marks the section being read, with one highlight that slides between links. */
export function NavLinks() {
  const [active, setActive] = useState('');
  const [box, setBox] = useState<{ left: number; width: number } | null>(null);

  useEffect(() => {
    const update = () => {
      const line = window.innerHeight * 0.4;
      const current = NAV_LINKS.find(({ href }) => {
        const rect = document
          .getElementById(href.slice(1))
          ?.getBoundingClientRect();
        return rect && rect.top <= line && rect.bottom > line;
      });
      setActive(current?.href ?? '');
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  return (
    <nav aria-label='Main' className='hidden lg:block'>
      <ul className='relative flex items-center'>
        {box && (
          <li
            aria-hidden='true'
            className={cn(
              'absolute inset-y-0 left-0 rounded-full bg-brand/10 dark:bg-foreground/10 transition-[transform,translate,scale,rotate,width,opacity] duration-300 ease-out-strong',
              !active && 'opacity-0'
            )}
            style={{ width: box.width, transform: `translateX(${box.left}px)` }}
          />
        )}
        {NAV_LINKS.map((link) => (
          <li
            key={link.href}
            ref={(element) => {
              if (!element || active !== link.href) return;
              const next = {
                left: element.offsetLeft,
                width: element.offsetWidth,
              };
              if (box?.left !== next.left || box.width !== next.width) {
                setBox(next);
              }
            }}
            className='relative'
          >
            <a
              href={link.href}
              aria-current={active === link.href ? 'true' : undefined}
              className={cn(
                'block rounded-full px-4 py-2 text-sm font-medium transition-colors duration-200 hover:text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring',
                active === link.href
                  ? 'text-foreground'
                  : 'text-muted-foreground'
              )}
            >
              {link.name}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

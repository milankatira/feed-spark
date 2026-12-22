'use client';

import { flushSync } from 'react-dom';
import { useTheme } from 'next-themes';
import { Moon, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

/** Switches between light and dark. Settings also offers "System". */
export function ThemeToggle({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();

  const toggle = () => {
    const change = () =>
      flushSync(() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark'));
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Fades the whole page at once, where the browser supports it.
    if ('startViewTransition' in document && !still) {
      document.startViewTransition(change);
    } else {
      change();
    }
  };

  return (
    <Button
      variant='ghost'
      size='icon'
      onClick={toggle}
      className={cn(
        'rounded-lg text-muted-foreground focus-visible:ring-offset-0',
        className
      )}
    >
      {/* CSS picks the icon, so it is right before the page is interactive. */}
      <Sun className='hidden dark:block' aria-hidden='true' />
      <Moon className='dark:hidden' aria-hidden='true' />
      <span className='sr-only'>Switch between light and dark</span>
    </Button>
  );
}

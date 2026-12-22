'use client';

import { useEffect, useState } from 'react';
import { useTheme } from 'next-themes';
import { Check } from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { cn } from '@/lib/utils';

const THEMES = [
  { label: 'Light', value: 'light', hint: 'Always light' },
  { label: 'Dark', value: 'dark', hint: 'Always dark' },
  { label: 'System', value: 'system', hint: 'Matches your device' },
];

/** A small drawing of the dashboard in the colors of one theme. */
function Preview({ theme, className }: { theme: string; className?: string }) {
  return (
    <div
      className={cn(
        // `paper` holds the light colors, even when the page is dark.
        theme === 'dark' ? 'dark' : 'paper',
        'absolute inset-0 flex bg-background',
        className
      )}
    >
      <div className='flex w-[28%] flex-col gap-[9%] border-r bg-muted/60 p-[4%] pt-[6%] [&>div]:shrink-0'>
        <div className='h-1.5 w-3/4 rounded-full bg-foreground/70' />
        <div className='h-1.5 rounded-full bg-brand' />
        <div className='h-1.5 w-4/5 rounded-full bg-foreground/15' />
        <div className='h-1.5 w-3/5 rounded-full bg-foreground/15' />
      </div>
      <div className='flex flex-1 flex-col gap-[8%] p-[6%]'>
        <div className='h-2 w-1/2 rounded-full bg-foreground/80' />
        <div className='flex flex-1 items-end gap-[6%] rounded-md border bg-card p-[7%]'>
          {[45, 65, 50, 80, 100].map((height) => (
            <div
              key={height}
              className='flex-1 rounded-sm bg-gradient-to-t from-brand/40 to-brand'
              style={{ height: `${height}%` }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

const ThemeSettings = () => {
  const { theme, setTheme } = useTheme();
  // The saved theme is only known in the browser, so select it after mount.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h2>Theme</h2>
        </CardTitle>
        <CardDescription>
          Choose how FeedSpark looks in this browser.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <fieldset>
          <legend className='sr-only'>Theme</legend>
          <div className='grid grid-cols-3 gap-3 sm:gap-5'>
            {THEMES.map(({ label, value, hint }) => (
              <label key={value} className='group cursor-pointer'>
                <input
                  type='radio'
                  name='theme'
                  value={value}
                  checked={mounted && theme === value}
                  onChange={() => setTheme(value)}
                  className='peer sr-only'
                />
                <div
                  aria-hidden='true'
                  className='relative aspect-[4/3] overflow-hidden rounded-xl border outline outline-2 outline-offset-2 outline-transparent transition-[outline-color,border-color] duration-150 group-hover:border-foreground/30 peer-checked:outline-brand peer-focus-visible:outline-ring sm:aspect-[8/5]'
                >
                  <Preview theme={value === 'dark' ? 'dark' : 'light'} />
                  {value === 'system' && (
                    <Preview
                      theme='dark'
                      className='[clip-path:polygon(62%_0,100%_0,100%_100%,38%_100%)]'
                    />
                  )}
                </div>
                <div className='mt-3 flex items-start gap-2 sm:gap-2.5'>
                  <span
                    aria-hidden='true'
                    className='mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border border-muted-foreground/60 text-brand-foreground transition-colors group-has-[:checked]:border-brand group-has-[:checked]:bg-brand'
                  >
                    <Check
                      className='hidden size-3 group-has-[:checked]:block'
                      strokeWidth={3}
                    />
                  </span>
                  <span className='text-sm font-medium'>
                    {label}
                    <span className='hidden text-xs font-normal text-muted-foreground sm:block'>
                      {hint}
                    </span>
                  </span>
                </div>
              </label>
            ))}
          </div>
        </fieldset>
      </CardContent>
    </Card>
  );
};

export default ThemeSettings;

'use client';

import { useEffect, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

type Status = 'idle' | 'copied' | 'failed';

const MESSAGES: Record<Status, string> = {
  idle: '',
  copied: 'Code copied to clipboard',
  failed: 'Could not copy. Select the code and copy it instead.',
};

// Tag names, attribute names and values. Everything else is punctuation.
const TOKENS = /(<\/?)([\w-]+)|([\w-]+)(?==)|("[^"]*")/g;

/** Colors a short piece of HTML. */
function highlight(code: string) {
  const parts: React.ReactNode[] = [];
  let end = 0;

  for (const match of Array.from(code.matchAll(TOKENS))) {
    const [text, bracket, tag, attribute, value] = match;
    parts.push(code.slice(end, match.index), bracket);
    parts.push(
      <span
        key={match.index}
        className={cn(
          tag && 'text-brand dark:text-ring',
          attribute && 'text-spark',
          value && 'text-emerald-700 dark:text-emerald-300'
        )}
      >
        {tag ?? attribute ?? value}
      </span>
    );
    end = match.index + text.length;
  }
  return [...parts, code.slice(end)];
}

export function CodeSnippet({
  code,
  label = 'HTML',
}: {
  code: string;
  label?: string;
}) {
  const [status, setStatus] = useState<Status>('idle');
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const handleCopy = async () => {
    clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(code);
      setStatus('copied');
    } catch {
      setStatus('failed');
    }
    timer.current = setTimeout(() => setStatus('idle'), 3000);
  };

  return (
    <div className='overflow-hidden rounded-xl border bg-card text-card-foreground'>
      <div className='flex items-center justify-between gap-4 border-b py-1.5 pl-4 pr-1.5 sm:pl-6'>
        <span className='text-sm text-muted-foreground'>{label}</span>
        <Button
          variant='ghost'
          onClick={handleCopy}
          className='h-11 sm:h-9'
          aria-label='Copy code'
        >
          {status === 'copied' ? (
            <Check aria-hidden='true' />
          ) : (
            <Copy aria-hidden='true' />
          )}
          {status === 'copied' ? 'Copied' : 'Copy'}
        </Button>
      </div>
      <pre
        tabIndex={0}
        role='region'
        aria-label='Widget code'
        className='overflow-x-auto p-4 text-xs leading-relaxed focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring sm:p-5'
      >
        <code className='text-muted-foreground'>{highlight(code)}</code>
      </pre>
      <p
        role='status'
        className={
          status === 'failed' ? 'border-t px-4 py-3 text-sm sm:px-6' : 'sr-only'
        }
      >
        {MESSAGES[status]}
      </p>
    </div>
  );
}

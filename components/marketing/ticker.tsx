'use client';

import { useState } from 'react';
import { Bug, Lightbulb, Star } from 'lucide-react';
import { PauseButton } from './pause-button';

const ITEMS = [
  { icon: Bug, text: 'Export button does nothing' },
  { icon: Lightbulb, text: 'Let me duplicate a report' },
  { icon: Star, text: '5 out of 5, setup was quick' },
  { icon: Bug, text: 'Dark mode resets on login' },
  { icon: Lightbulb, text: 'Keyboard shortcut for search' },
  { icon: Star, text: '3 out of 5, filters are hard to find' },
  { icon: Bug, text: 'Invoice total shows NaN' },
  { icon: Lightbulb, text: 'Weekly summary by email' },
];

function Track({ hidden }: { hidden?: boolean }) {
  return (
    <ul aria-hidden={hidden} className='flex shrink-0 gap-3 pr-3'>
      {ITEMS.map(({ icon: Icon, text }) => (
        <li
          key={text}
          className='flex h-11 items-center gap-2.5 whitespace-nowrap rounded-full border bg-card px-5 text-base text-muted-foreground'
        >
          <Icon className='size-4 text-spark' aria-hidden='true' />
          {text}
        </li>
      ))}
    </ul>
  );
}

export function Ticker() {
  const [paused, setPaused] = useState(false);

  return (
    <section
      aria-labelledby='ticker-title'
      className='mx-auto max-w-6xl px-4 sm:px-6'
    >
      <div className='flex items-center gap-4 border-y py-5'>
        <h2
          id='ticker-title'
          className='hidden shrink-0 text-base font-medium md:block'
        >
          What people tell you
        </h2>
        <div className='flex min-w-0 flex-1 overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_8%,black_92%,transparent)]'>
          <div
            className='flex animate-ticker hover:[animation-play-state:paused] motion-reduce:animate-none'
            style={{ animationPlayState: paused ? 'paused' : undefined }}
          >
            <Track />
            <Track hidden />
          </div>
        </div>
        <PauseButton
          paused={paused}
          onToggle={() => setPaused((prev) => !prev)}
          label='examples'
          className='-mr-2 shrink-0 text-muted-foreground hover:bg-accent'
        />
      </div>
    </section>
  );
}

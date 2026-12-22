'use client';

import { useEffect, useRef, useState } from 'react';
import { Bug, Lightbulb, MessageSquare, Zap } from 'lucide-react';
import { DiscordIcon } from '@/components/icons/DiscordIcon';
import { GmailIcon } from '@/components/icons/GmailIcon';
import { SlackIcon } from '@/components/icons/SlackIcon';
import { PauseButton } from './pause-button';
import { Accent, SectionHeading } from './heading';
import { Reveal } from './reveal';

const SOURCES = [
  { icon: Bug, label: 'Bug report' },
  { icon: Lightbulb, label: 'Feature request' },
  { icon: MessageSquare, label: 'General feedback' },
];
const DESTINATIONS = [
  { icon: SlackIcon, label: 'Slack' },
  { icon: DiscordIcon, label: 'Discord' },
  { icon: GmailIcon, label: 'Email' },
];

/** Seconds between one report setting off and the next. */
const STEP = 1.4;
/** Seconds a report takes to reach the hub. */
const HOP = 0.85;

/** Draws at real pixel size, because stretched lines distort their dashes. */
function Wires({ side, paused }: { side: 'in' | 'out'; paused: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new ResizeObserver(([{ contentRect }]) =>
      setSize({ width: contentRect.width, height: contentRect.height })
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const { width, height } = size;
  const middle = height / 2;

  return (
    <div ref={ref} aria-hidden='true' className='relative'>
      {width > 0 && (
        <svg width={width} height={height} className='absolute inset-0'>
          {[1, 3, 5].map((sixth, index) => {
            const y = (height * sixth) / 6;
            const [start, end] = side === 'in' ? [y, middle] : [middle, y];
            const path = `M0,${start} C${width * 0.55},${start} ${width * 0.45},${end} ${width},${end}`;
            return (
              <g key={sixth} fill='none' strokeLinecap='round'>
                <path d={path} stroke='hsl(var(--input))' strokeWidth='2' />
                <path
                  d={path}
                  pathLength='100'
                  stroke={
                    side === 'in' ? 'hsl(var(--sky))' : 'hsl(var(--ember))'
                  }
                  strokeWidth='3'
                  strokeDasharray='14 200'
                  strokeDashoffset='16'
                  className='animate-route-pulse motion-reduce:hidden'
                  style={{
                    animationDelay: `${index * STEP + (side === 'out' ? HOP : 0)}s`,
                    animationPlayState: paused ? 'paused' : 'running',
                  }}
                />
              </g>
            );
          })}
        </svg>
      )}
    </div>
  );
}

function Node({
  icon: Icon,
  label,
}: (typeof SOURCES)[number] | (typeof DESTINATIONS)[number]) {
  return (
    <li className='my-2.5 flex h-14 items-center gap-3 rounded-xl border bg-card px-4 text-base font-medium text-card-foreground shadow-[inset_0_1px_0_hsl(0_0%_100%/0.07),0_8px_20px_-10px_hsl(var(--shade))] sm:my-4 sm:h-16 sm:px-5'>
      <Icon className='size-5 shrink-0 text-muted-foreground' />
      <span className='sr-only sm:not-sr-only sm:whitespace-nowrap'>
        {label}
      </span>
    </li>
  );
}

const Integration = () => {
  const [paused, setPaused] = useState(false);

  return (
    <section id='integrations'>
      <div className='mx-auto max-w-6xl px-4 py-24 sm:px-6 lg:py-32'>
        <SectionHeading
          title={
            <>
              Hear about it <Accent>where you already work</Accent>
            </>
          }
        >
          Choose the fields that matter and write the message. FeedSpark sends
          it to Slack, Discord or email when a response comes in.
        </SectionHeading>

        <Reveal className='relative mt-10 lg:mt-14'>
          <div className='grid grid-cols-[auto_1fr_auto_1fr_auto] items-stretch rounded-3xl border bg-card bg-[radial-gradient(ellipse_at_50%_50%,hsl(var(--brand)/0.22),transparent_60%)] px-4 py-10 sm:px-10 sm:py-12 lg:px-20 lg:py-16'>
            <ul aria-label='Responses' className='grid grid-rows-3'>
              {SOURCES.map((source) => (
                <Node key={source.label} {...source} />
              ))}
            </ul>
            <Wires side='in' paused={paused} />
            <div className='flex items-center'>
              <span className='flex size-16 items-center justify-center rounded-2xl border border-foreground/10 dark:border-white/20 bg-card text-foreground shadow-[inset_0_1px_0_hsl(0_0%_100%/0.15),0_0_90px_hsl(var(--brand)/0.6)] sm:size-24 sm:rounded-3xl'>
                <Zap
                  className='size-7 fill-current sm:size-10'
                  strokeWidth={1.5}
                  aria-hidden='true'
                />
                <span className='sr-only'>FeedSpark sends them to</span>
              </span>
            </div>
            <Wires side='out' paused={paused} />
            <ul aria-label='Alerts' className='grid grid-rows-3'>
              {DESTINATIONS.map((destination) => (
                <Node key={destination.label} {...destination} />
              ))}
            </ul>
          </div>
          <PauseButton
            paused={paused}
            onToggle={() => setPaused((prev) => !prev)}
            label='diagram'
            className='absolute bottom-1.5 right-1.5 text-muted-foreground hover:bg-accent'
          />
        </Reveal>
      </div>
    </section>
  );
};

export default Integration;

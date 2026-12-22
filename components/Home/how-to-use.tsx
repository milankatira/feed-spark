'use client';

import { useEffect, useRef, useState } from 'react';
import { Check, MessageSquare } from 'lucide-react';
import { Accent, SectionHeading } from '@/components/marketing/heading';
import { cn } from '@/lib/utils';
import { CodeSnippet } from './code-snippet';

const SNIPPET = `<feed-spark-widget
  project-id="YOUR_PROJECT_ID"
></feed-spark-widget>

<script
  src="https://feed-spark-widget.vercel.app/widget.umd.js"
></script>`;

const MOCK =
  'w-full max-w-md rounded-2xl border bg-card p-6 text-left text-card-foreground shadow-[inset_0_1px_0_hsl(0_0%_100%/0.08),0_25px_50px_-12px_hsl(var(--shade))]';

function CreateMock() {
  return (
    <div aria-hidden='true' className={MOCK}>
      <p className='text-lg font-bold'>New form</p>
      <p className='mt-5 text-sm font-medium'>Name</p>
      <p className='mt-2 rounded-lg border border-brand px-3 py-2.5 text-base ring-2 ring-brand/40'>
        Product feedback
      </p>
      <p className='mt-4 text-sm font-medium'>Description</p>
      <p className='mt-2 rounded-lg border px-3 py-2.5 text-base text-muted-foreground'>
        Feedback from the web app
      </p>
      <p className='mt-6 rounded-lg bg-primary py-2.5 text-center text-base font-medium text-primary-foreground'>
        Create form
      </p>
    </div>
  );
}

function StyleMock() {
  return (
    <div aria-hidden='true' className={MOCK}>
      <p className='text-lg font-bold'>Theme</p>
      <p className='mt-5 text-sm font-medium'>Primary color</p>
      <p className='mt-3 flex gap-3'>
        {['#2563eb', '#047857', '#f97316', '#e11d48', '#a16207'].map(
          (color, index) => (
            <span
              key={color}
              className={cn(
                'flex size-9 items-center justify-center rounded-full text-white',
                index === 2 &&
                  'ring-2 ring-foreground ring-offset-4 ring-offset-card'
              )}
              style={{ backgroundColor: color }}
            >
              {index === 2 && <Check className='size-4' strokeWidth={3} />}
            </span>
          )
        )}
      </p>
      <p className='mt-6 text-sm font-medium'>Corner radius</p>
      <p className='mt-3 grid grid-cols-4 gap-2 text-center text-sm'>
        {['4px', '8px', '12px', '16px'].map((radius, index) => (
          <span
            key={radius}
            className={cn(
              'border py-2.5',
              index === 2 && 'border-foreground bg-foreground/10'
            )}
            style={{ borderRadius: radius }}
          >
            {radius}
          </span>
        ))}
      </p>
      <p className='mt-6 rounded-xl bg-[#f97316] py-2.5 text-center text-base font-medium text-black'>
        Submit
      </p>
    </div>
  );
}

/** What the snippet adds: a feedback button in the corner of the page. */
function ResultMock() {
  return (
    <div
      aria-hidden='true'
      className='paper overflow-hidden rounded-xl border bg-card text-left'
    >
      <div className='flex items-center gap-1.5 border-b px-4 py-2.5'>
        <span className='size-2 rounded-full bg-brand/20' />
        <span className='size-2 rounded-full bg-brand/20' />
        <span className='size-2 rounded-full bg-brand/20' />
        <span className='mx-auto -translate-x-4 text-xs text-muted-foreground'>
          yoursite.com
        </span>
      </div>
      <div className='flex h-28 items-end justify-between p-4'>
        <div className='w-1/2 space-y-2.5 self-start'>
          <div className='h-3 w-3/4 rounded-full bg-brand/20' />
          <div className='h-2 rounded-full bg-brand/10' />
          <div className='h-2 w-5/6 rounded-full bg-brand/10' />
        </div>
        <span className='flex items-center gap-2 rounded-full bg-brand px-4 py-2 text-sm font-medium text-brand-foreground shadow-lg shadow-brand/30'>
          <MessageSquare className='size-4' />
          Feedback
        </span>
      </div>
    </div>
  );
}

const STEPS = [
  {
    title: 'Create a form',
    description:
      'Give it a name and a description. Sections for bugs, ideas, ratings and contact are added for you.',
    visual: <CreateMock />,
  },
  {
    title: 'Make it yours',
    description:
      'Edit any field, turn off what you don’t need, and set the colors and corners. The preview updates as you go.',
    visual: <StyleMock />,
  },
  {
    title: 'Paste the snippet',
    description:
      'Add two tags before the closing body tag. The feedback button appears, and responses land in your dashboard.',
    visual: (
      <div className='w-full max-w-lg space-y-4'>
        <CodeSnippet code={SNIPPET} />
        <ResultMock />
      </div>
    ),
  },
];

export default function HowToUse() {
  const listRef = useRef<HTMLOListElement>(null);
  const [active, setActive] = useState(0);

  // The step crossing the middle of the screen drives the pinned visual.
  useEffect(() => {
    const items = Array.from(listRef.current?.children ?? []);
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(items.indexOf(entry.target));
        }),
      { rootMargin: '-50% 0px -50% 0px' }
    );
    items.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, []);

  return (
    <section id='how-it-works'>
      <div className='mx-auto max-w-6xl px-4 py-24 sm:px-6 lg:py-32'>
        <SectionHeading
          title={
            <>
              From new form to live widget <Accent>in three steps</Accent>
            </>
          }
        />
        <div className='mt-12 grid gap-16 lg:mt-0 lg:grid-cols-2'>
          <ol ref={listRef} className='min-w-0 space-y-16 lg:space-y-0'>
            {STEPS.map(({ title, description, visual }, index) => (
              <li
                key={title}
                className='lg:flex lg:h-[70vh] lg:min-h-112 lg:items-center'
              >
                <div
                  className={cn(
                    'transition-opacity duration-500',
                    index !== active && 'lg:opacity-40'
                  )}
                >
                  <span
                    aria-hidden='true'
                    className='font-serif text-6xl italic text-spark'
                  >
                    {index + 1}
                  </span>
                  <h3 className='mt-3 text-3xl font-bold tracking-tight'>
                    {title}
                  </h3>
                  <p className='mt-3 max-w-md text-pretty text-lg text-muted-foreground'>
                    {description}
                  </p>
                  <div className='mt-8 lg:hidden'>{visual}</div>
                </div>
              </li>
            ))}
          </ol>

          <div className='hidden lg:block'>
            <div className='sticky top-[calc(50vh-15rem)] h-128 overflow-hidden rounded-3xl border bg-foreground/2'>
              <div className='absolute inset-0 bg-[radial-gradient(ellipse_at_50%_120%,hsl(var(--brand)/0.45),transparent_65%)]' />
              {STEPS.map(({ title, visual }, index) => (
                <div
                  key={title}
                  className={cn(
                    'absolute inset-0 flex items-center justify-center p-6 transition-[opacity,transform,translate,scale,rotate,visibility] duration-500 ease-out-strong',
                    index === active
                      ? 'visible opacity-100'
                      : cn(
                          'invisible scale-[0.97] opacity-0',
                          index < active ? '-translate-y-10' : 'translate-y-10'
                        )
                  )}
                >
                  {visual}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

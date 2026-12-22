'use client';

import { useState } from 'react';
import { Bug, Check, Lightbulb, MessageSquare } from 'lucide-react';
import * as Tabs from '@radix-ui/react-tabs';
import { DynamicForm } from '@/components/Feedback/preview-dialog';
import { feedbackForm } from '@/constant/homepageDefaultData';
import { cn } from '@/lib/utils';

type Section = Parameters<typeof DynamicForm>[0]['section'];

const COPY = {
  'Report a Bug': {
    icon: Bug,
    label: 'Bug reports',
    description: 'What went wrong, in detail, with a screenshot.',
  },
  'Request a Feature': {
    icon: Lightbulb,
    label: 'Feature requests',
    description: 'What people want next, and how it would help them.',
  },
  'General Feedback': {
    icon: MessageSquare,
    label: 'General feedback',
    description: 'A comment and a rating from 1 to 5.',
  },
};

const TABS = Object.entries(COPY).flatMap(([title, copy]) => {
  const section = feedbackForm.sections.find((item) => item.title === title);
  return section ? [{ ...copy, section: section as unknown as Section }] : [];
});

const COLORS = [
  { name: 'Blue', value: '#2563eb' },
  { name: 'Green', value: '#047857' },
  { name: 'Orange', value: '#f97316' },
  { name: 'Black', value: '#18181b' },
];
const CORNERS = [
  { name: 'Square', value: '4px' },
  { name: 'Soft', value: '12px' },
  { name: 'Round', value: '20px' },
];

export function WidgetPlayground() {
  const [color, setColor] = useState(COLORS[0].value);
  const [corner, setCorner] = useState(CORNERS[1].value);

  return (
    <Tabs.Root
      defaultValue={TABS[0].section.id}
      orientation='vertical'
      className='mt-10 grid gap-6 lg:mt-14 lg:grid-cols-12 lg:gap-10'
    >
      <Tabs.List
        aria-label='Kinds of feedback'
        className='flex flex-col gap-2 lg:col-span-5'
      >
        {TABS.map(({ icon: Icon, label, description, section }) => (
          <Tabs.Trigger
            key={section.id}
            value={section.id}
            className='group flex items-start gap-4 rounded-2xl border border-transparent p-4 text-left transition-[background-color,border-color,box-shadow] duration-200 hover:bg-muted/60 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring data-[state=active]:border-border data-[state=active]:bg-card data-[state=active]:shadow-xs sm:p-5'
          >
            <span className='flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground transition-colors duration-200 group-data-[state=active]:bg-brand group-data-[state=active]:text-brand-foreground'>
              <Icon className='size-5' aria-hidden='true' />
            </span>
            <span>
              <span className='block text-lg font-medium'>{label}</span>
              <span className='mt-0.5 block text-pretty text-base text-muted-foreground'>
                {description}
              </span>
            </span>
          </Tabs.Trigger>
        ))}
        <p className='px-4 pt-3 text-pretty text-base text-muted-foreground sm:px-5'>
          Need something else? Add your own fields, or a link to your contact
          page.
        </p>
      </Tabs.List>

      <div className='flex flex-col overflow-hidden rounded-3xl border bg-[radial-gradient(ellipse_at_50%_0%,hsl(var(--brand)/0.3),transparent_65%)] lg:col-span-7'>
        <div className='flex flex-1 items-center justify-center p-4 sm:p-10'>
          <div
            className='paper w-full max-w-md border bg-card p-5 text-card-foreground shadow-xl shadow-black/10 dark:shadow-black/40 transition-[border-radius] duration-300 ease-out-strong sm:p-6'
            style={{ borderRadius: corner }}
          >
            {TABS.map(({ section }) => (
              <Tabs.Content
                key={section.id}
                value={section.id}
                className='animate-fade-up focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring'
              >
                <DynamicForm section={section} selectedPrimaryColor={color} />
              </Tabs.Content>
            ))}
          </div>
        </div>

        <div className='flex flex-wrap items-center justify-between gap-x-8 gap-y-3 border-t px-4 py-3 sm:px-6'>
          <div
            role='group'
            aria-label='Button color'
            className='-ml-1.5 flex items-center'
          >
            {COLORS.map(({ name, value }) => (
              <button
                key={value}
                type='button'
                aria-label={name}
                aria-pressed={color === value}
                onClick={() => setColor(value)}
                className='group flex size-11 items-center justify-center rounded-full focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring'
              >
                <span
                  className='flex size-7 items-center justify-center rounded-full border border-foreground/25 text-white transition-transform duration-150 ease-out-strong group-hover:scale-110 group-active:scale-95'
                  style={{ backgroundColor: value }}
                >
                  <Check
                    aria-hidden='true'
                    strokeWidth={3}
                    className={cn(
                      'size-3.5 transition-[opacity,transform,translate,scale,rotate] duration-200 ease-out-strong',
                      color === value ? 'opacity-100' : 'scale-50 opacity-0'
                    )}
                  />
                </span>
              </button>
            ))}
          </div>
          <div
            role='group'
            aria-label='Corner style'
            className='flex rounded-lg bg-muted p-1'
          >
            {CORNERS.map(({ name, value }) => (
              <button
                key={value}
                type='button'
                aria-pressed={corner === value}
                onClick={() => setCorner(value)}
                className={cn(
                  'h-9 rounded-md px-3 text-sm font-medium transition-[background-color,color,box-shadow] duration-200 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring',
                  corner === value
                    ? 'bg-background text-foreground shadow-xs'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                {name}
              </button>
            ))}
          </div>
        </div>
      </div>
    </Tabs.Root>
  );
}

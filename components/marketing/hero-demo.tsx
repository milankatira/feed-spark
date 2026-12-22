'use client';

import { Check, ChevronRight, MessageSquare, Zap } from 'lucide-react';
import { SlackIcon } from '@/components/icons/SlackIcon';
import AddCircleIcon from '@/components/icons/AddCircleIcon';
import BugIcon from '@/components/icons/BugIcon';
import InfoIcon from '@/components/icons/InfoIcon';
import MessageIcon from '@/components/icons/MessageIcon';
import { cn } from '@/lib/utils';
import { PauseButton } from './pause-button';
import { useDemo, type DemoApi } from './use-demo';

const TITLE = 'Export button does nothing';
const DETAILS = 'I clicked it twice on the March report.';

type View = 'closed' | 'menu' | 'form' | 'sent';

interface Scene {
  view: View;
  hovered: string;
  focused: '' | 'title' | 'details';
  title: string;
  details: string;
  /** The dashboard slides over the site on small screens. */
  inbox: boolean;
  rowOpen: boolean;
  rowShown: boolean;
  flight: { from: Point; to: Point; go: boolean } | null;
  alert: boolean;
}

interface Point {
  x: number;
  y: number;
}

const INITIAL: Scene = {
  view: 'closed',
  hovered: '',
  focused: '',
  title: '',
  details: '',
  inbox: false,
  rowOpen: false,
  rowShown: false,
  flight: null,
  alert: false,
};

const POSTER: Scene = {
  ...INITIAL,
  view: 'sent',
  inbox: true,
  rowOpen: true,
  rowShown: true,
  alert: true,
};

async function script(demo: DemoApi<Scene>) {
  await demo.wait(1300);

  await demo.move('launcher');
  await demo.press();
  demo.set({ view: 'menu' });
  await demo.wait(650);

  await demo.move('bug', { x: 0.8, y: 0.6 });
  demo.set({ hovered: 'bug' });
  await demo.wait(150);
  await demo.press();
  demo.set({ view: 'form', hovered: '' });
  await demo.wait(450);

  await demo.move('title', { x: 0.7, y: 0.6 });
  await demo.press();
  demo.set({ focused: 'title' });
  await demo.type('title', TITLE);
  await demo.wait(150);

  await demo.move('details', { x: 0.8, y: 0.7 });
  await demo.press();
  demo.set({ focused: 'details' });
  await demo.type('details', DETAILS);
  await demo.wait(200);

  await demo.move('submit', { x: 0.75, y: 0.6 });
  demo.set({ focused: '' });
  await demo.press();
  const title = demo.rect('title');
  // Set off from above the tick, so it never covers it.
  const from = { x: title.x, y: title.y - 36 };
  demo.set({ view: 'sent' });
  demo.hideCursor();
  await demo.wait(700);
  demo.set({ inbox: true });
  // The list has to settle on small screens before its position is read.
  await demo.wait(750);

  const to = demo.rect('row');
  demo.set({ flight: { from, to, go: false } });
  await demo.wait(60);
  // Room opens while the report is in the air, so no row sits empty.
  demo.set({ flight: { from, to, go: true }, rowOpen: true });
  await demo.wait(780);
  demo.set({ rowShown: true, flight: null });
  await demo.wait(700);

  demo.set({ alert: true });
  await demo.wait(3600);

  demo.set({ alert: false, view: 'closed', inbox: false });
  await demo.wait(350);
  demo.set({ rowOpen: false, rowShown: false, title: '', details: '' });
  await demo.wait(700);
}

const WINDOW =
  'overflow-hidden rounded-xl border bg-card text-card-foreground shadow-2xl shadow-black/15 dark:shadow-black/40';
const EASE = 'ease-out-strong';

function WindowBar({ children }: { children: React.ReactNode }) {
  return (
    <div className='flex h-10 items-center gap-3 border-b px-4'>
      <span className='flex gap-1.5'>
        {[0, 1, 2].map((dot) => (
          <span key={dot} className='size-2.5 rounded-full bg-brand/20' />
        ))}
      </span>
      {children}
    </div>
  );
}

function Line({ className }: { className?: string }) {
  return (
    <span className={cn('block h-2 rounded-full bg-brand/10', className)} />
  );
}

/** The page the widget is installed on. */
function CustomerSite() {
  return (
    <div className='p-5 sm:p-7 lg:pr-16'>
      <div className='flex items-center justify-between'>
        <p className='text-lg font-bold tracking-tight'>March report</p>
        <span className='rounded-md border px-3 py-1.5 text-xs font-medium'>
          Export CSV
        </span>
      </div>
      <div className='mt-6 flex h-36 items-end gap-2 border-b sm:gap-3'>
        {[38, 52, 45, 64, 58, 76, 70, 88, 82, 96].map((height, index) => (
          <span
            key={index}
            style={{ height: `${height}%` }}
            className='flex-1 rounded-t bg-linear-to-t from-brand/10 to-brand/25'
          />
        ))}
      </div>
      <div className='mt-6 space-y-5'>
        {['w-3/5', 'w-2/5', 'w-1/2', 'w-1/3', 'w-2/5'].map((width, index) => (
          <div key={index} className='flex items-center justify-between'>
            <Line className={width} />
            <Line className='w-12' />
          </div>
        ))}
      </div>
    </div>
  );
}

const SECTIONS = [
  {
    id: 'general',
    icon: MessageIcon,
    title: 'General Feedback',
    description: 'Give general feedback on this page',
  },
  {
    id: 'bug',
    icon: BugIcon,
    title: 'Report a Bug',
    description: "Let us know what's broken",
  },
  {
    id: 'feature',
    icon: AddCircleIcon,
    title: 'Request a Feature',
    description: 'Tell us how we can improve',
  },
  {
    id: 'contact',
    icon: InfoIcon,
    title: 'Contact Us',
    description: 'Tell us how we can help',
  },
];

function DemoField({
  target,
  label,
  placeholder,
  value,
  focused,
  tall,
}: {
  target: string;
  label: string;
  placeholder: string;
  value: string;
  focused: boolean;
  tall?: boolean;
}) {
  return (
    <div>
      <p className='text-xs font-medium'>{label}</p>
      <div
        data-target={target}
        className={cn(
          'mt-1.5 rounded-md border px-2.5 py-2 text-xs leading-4 transition-shadow duration-150',
          tall ? 'h-14' : 'h-[34px]',
          focused && 'border-brand ring-2 ring-brand/25'
        )}
      >
        {value || (
          <span className='text-muted-foreground'>
            {focused ? '' : placeholder}
          </span>
        )}
        {focused && (
          <span className='ml-px inline-block h-3 w-px align-[-2px] bg-foreground' />
        )}
      </div>
    </div>
  );
}

function Panel({
  show,
  className,
  children,
}: {
  show: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        'absolute inset-0 p-4 transition-[opacity,transform,translate,scale,rotate] duration-300',
        EASE,
        show ? 'opacity-100' : 'translate-y-2 opacity-0',
        className
      )}
    >
      {children}
    </div>
  );
}

function DemoWidget({ scene }: { scene: Scene }) {
  const open = scene.view !== 'closed';

  return (
    <div
      className={cn(
        'absolute inset-x-7 bottom-8 flex flex-col items-end gap-3 transition-opacity duration-300 sm:inset-x-10 lg:inset-x-auto lg:bottom-14 lg:left-7 lg:items-start',
        // Small screens show one thing at a time.
        scene.inbox && 'max-lg:opacity-0'
      )}
    >
      <div
        className={cn(
          'relative h-[272px] w-full max-w-72 lg:w-72 origin-bottom-right overflow-hidden rounded-xl border bg-popover text-popover-foreground shadow-xl transition-[opacity,transform,translate,scale,rotate] duration-300 lg:origin-bottom-left',
          EASE,
          open ? 'opacity-100' : 'translate-y-2 scale-95 opacity-0'
        )}
      >
        <Panel show={scene.view === 'menu'}>
          <p className='text-sm font-semibold'>Give us your feedback</p>
          <div className='-mx-2 mt-2'>
            {SECTIONS.map(({ id, icon: Icon, title, description }) => (
              <div
                key={id}
                data-target={id}
                className={cn(
                  'flex items-center gap-3 rounded-lg px-2 py-2 transition-colors duration-150',
                  scene.hovered === id && 'bg-accent'
                )}
              >
                <Icon
                  width={20}
                  height={20}
                  className='size-5 shrink-0 text-muted-foreground'
                />
                <div className='min-w-0 flex-1'>
                  <p className='text-[13px] font-medium leading-4'>{title}</p>
                  <p className='mt-1 truncate text-xs leading-4 text-muted-foreground'>
                    {description}
                  </p>
                </div>
                <ChevronRight className='size-3.5 text-muted-foreground' />
              </div>
            ))}
          </div>
        </Panel>

        <Panel show={scene.view === 'form'}>
          <p className='text-sm font-semibold'>Report a Bug</p>
          <div className='mt-3 space-y-3'>
            <DemoField
              target='title'
              label='Issue Title'
              placeholder='Brief description of the issue'
              value={scene.title}
              focused={scene.focused === 'title'}
            />
            <DemoField
              target='details'
              label='Issue Details'
              placeholder='Explain the issue in detail...'
              value={scene.details}
              focused={scene.focused === 'details'}
              tall
            />
            <div
              data-target='submit'
              className='flex h-9 items-center justify-center rounded-md bg-brand text-xs font-medium text-brand-foreground'
            >
              Submit
            </div>
          </div>
        </Panel>

        <Panel
          show={scene.view === 'sent'}
          className='flex flex-col items-center justify-center text-center'
        >
          <span
            className={cn(
              'flex size-11 items-center justify-center rounded-full bg-emerald-600 text-white transition-transform duration-500',
              EASE,
              scene.view === 'sent' ? 'scale-100' : 'scale-50'
            )}
          >
            <Check className='size-5' strokeWidth={3} />
          </span>
          <p className='mt-4 max-w-40 text-sm font-medium leading-5'>
            Feedback submitted successfully!
          </p>
        </Panel>
      </div>

      <div
        data-target='launcher'
        className='flex h-10 items-center gap-2 rounded-full bg-brand px-4 text-[13px] font-medium text-brand-foreground shadow-lg'
      >
        <MessageSquare className='size-4' />
        Feedback
      </div>
    </div>
  );
}

const REPORTS = [
  { title: 'Invoice total shows NaN', time: '2h ago' },
  { title: 'Dark mode resets on login', time: '5h ago' },
  { title: 'Search misses archived files', time: 'Yesterday' },
  { title: 'Avatar upload spins forever', time: 'Yesterday' },
];

function ReportRow({
  title,
  time,
  isNew,
}: {
  title: string;
  time: string;
  isNew?: boolean;
}) {
  return (
    <div className='flex h-[52px] items-center justify-between gap-4 px-5'>
      <span
        data-target={isNew ? 'row' : undefined}
        className='truncate text-[13px] font-medium'
      >
        {title}
      </span>
      <span
        className={cn(
          'shrink-0 text-xs',
          isNew ? 'font-medium text-spark' : 'text-muted-foreground'
        )}
      >
        {time}
      </span>
    </div>
  );
}

function Inbox({ scene }: { scene: Scene }) {
  return (
    <div
      className={cn(
        WINDOW,
        'absolute inset-x-4 bottom-28 transition-[opacity,transform,translate,scale,rotate] duration-700 sm:left-auto sm:w-[400px] lg:bottom-auto lg:right-8 lg:top-20 lg:w-[456px] lg:translate-y-0 lg:opacity-100',
        EASE,
        scene.inbox ? 'opacity-100' : 'translate-y-12 opacity-0'
      )}
    >
      <div className='flex h-14 items-center gap-2.5 border-b px-5'>
        <Zap className='size-[18px] fill-current' strokeWidth={1.5} />
        <p className='text-sm font-semibold'>Report a Bug</p>
        <p className='ml-auto text-xs tabular-nums text-muted-foreground'>
          <span className='relative inline-grid overflow-hidden text-right align-bottom leading-4'>
            <span
              className={cn(
                'col-start-1 row-start-1 transition-transform duration-500',
                EASE,
                scene.rowShown && '-translate-y-full'
              )}
            >
              38
            </span>
            <span
              className={cn(
                'col-start-1 row-start-1 transition-transform duration-500',
                EASE,
                !scene.rowShown && 'translate-y-full'
              )}
            >
              39
            </span>
          </span>{' '}
          responses
        </p>
      </div>
      <div
        className={cn(
          'grid transition-[grid-template-rows] duration-500',
          EASE,
          scene.rowOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
        )}
      >
        <div className='overflow-hidden'>
          <div
            className={cn(
              'border-b bg-brand/20',
              scene.rowShown ? 'opacity-100' : 'opacity-0'
            )}
          >
            <ReportRow title={TITLE} time='Just now' isNew />
          </div>
        </div>
      </div>
      <div className='divide-y'>
        {REPORTS.map((report, index) => (
          <div
            key={report.title}
            className={cn(index > 1 && 'hidden lg:block')}
          >
            <ReportRow {...report} />
          </div>
        ))}
      </div>
    </div>
  );
}

function SlackAlert({ show }: { show: boolean }) {
  return (
    <div
      className={cn(
        WINDOW,
        'absolute inset-x-4 bottom-5 flex gap-3 p-4 transition-[opacity,transform,translate,scale,rotate] sm:left-auto sm:w-[400px] lg:bottom-8 lg:right-14 lg:w-[380px]',
        EASE,
        show
          ? 'opacity-100 duration-700'
          : 'translate-y-6 scale-[0.97] opacity-0 duration-300'
      )}
    >
      <SlackIcon />
      <div className='min-w-0'>
        <p className='flex items-baseline gap-2 text-[13px] font-semibold'>
          FeedSpark
          <span className='text-xs font-normal text-muted-foreground'>
            in Slack, just now
          </span>
        </p>
        <p className='mt-1 truncate text-[13px]'>New bug: {TITLE}</p>
      </div>
    </div>
  );
}

export function HeroDemo() {
  const {
    stageRef,
    state: scene,
    cursor,
    paused,
    togglePaused,
  } = useDemo({ initial: INITIAL, poster: POSTER, script });
  const { flight } = scene;

  return (
    <div className='relative'>
      <div
        ref={stageRef}
        role='img'
        aria-label='Example: a visitor reports a bug through the FeedSpark widget. The report appears in FeedSpark, then an alert arrives in Slack.'
        className='relative h-[540px] select-none overflow-hidden rounded-3xl border border-foreground/10 bg-background/40 dark:border-white/15 dark:bg-white/6 text-left shadow-[inset_0_1px_0_hsl(0_0%_100%/0.2),0_40px_120px_-20px_hsl(var(--shade))] lg:h-[580px]'
      >
        <div
          className={cn(
            WINDOW,
            'paper absolute left-4 right-4 top-4 h-[620px] sm:left-6 sm:right-6 sm:top-6 lg:left-8 lg:right-auto lg:top-8 lg:w-[620px]'
          )}
        >
          <WindowBar>
            <span className='mx-auto rounded-md bg-muted px-8 py-1 text-xs text-muted-foreground sm:px-16'>
              yoursite.com
            </span>
            <span className='w-[42px]' />
          </WindowBar>
          <CustomerSite />
        </div>

        <div className='paper absolute left-0 right-0 top-0 h-full lg:left-8 lg:w-[620px]'>
          <DemoWidget scene={scene} />
        </div>

        <Inbox scene={scene} />
        <SlackAlert show={scene.alert} />

        {flight && (
          <span
            className='absolute left-0 top-0 whitespace-nowrap rounded-md bg-brand px-2.5 py-1.5 text-[13px] font-medium text-brand-foreground shadow-xl shadow-brand/40 transition-transform duration-780 ease-in-out-strong'
            style={{
              transform: flight.go
                ? `translate(${flight.to.x - 10}px, ${flight.to.y - 6}px)`
                : `translate(${flight.from.x}px, ${flight.from.y}px)`,
            }}
          >
            {TITLE}
          </span>
        )}

        <svg
          viewBox='0 0 24 24'
          className={cn(
            'absolute left-0 top-0 size-6 drop-shadow-md transition-[transform,translate,scale,rotate,opacity] ease-in-out-strong',
            cursor.pressed ? 'duration-100' : 'duration-700',
            cursor.visible ? 'opacity-100' : 'opacity-0'
          )}
          style={{
            transform: `translate(${cursor.x}px, ${cursor.y}px) scale(${cursor.pressed ? 0.85 : 1})`,
          }}
        >
          <path
            d='M4 2.5v16.2l4.3-4 2.7 6.4 3-1.3-2.7-6.2h5.9L4 2.5Z'
            fill='#111'
            stroke='#fff'
            strokeWidth='1.5'
            strokeLinejoin='round'
          />
        </svg>
      </div>

      <PauseButton
        paused={paused}
        onToggle={togglePaused}
        label='demo'
        className='absolute right-4 top-4 hidden border border-foreground/10 bg-background/80 text-foreground hover:bg-background dark:border-transparent dark:bg-foreground/10 dark:hover:bg-foreground/20 lg:flex'
      />
      <PauseButton
        paused={paused}
        onToggle={togglePaused}
        label='demo'
        className='absolute -bottom-12 right-0 text-muted-foreground hover:bg-accent lg:hidden'
      />
    </div>
  );
}

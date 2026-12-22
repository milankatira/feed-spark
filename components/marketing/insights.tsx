'use client';

import NumberFlow from '@number-flow/react';
import { cn } from '@/lib/utils';
import { Accent, SectionHeading } from './heading';
import { Reveal } from './reveal';
import { SpotlightCard } from './spotlight-card';
import { useInView } from './use-in-view';

// One example dataset drives every panel, using the app's 5-point scale:
// 5 = promoter, 4 = passive, 1 to 3 = detractor.
const RATINGS = [
  { stars: 5, count: 30 },
  { stars: 4, count: 12 },
  { stars: 3, count: 5 },
  { stars: 2, count: 2 },
  { stars: 1, count: 1 },
];
const DAILY = [2, 3, 3, 4, 3, 5, 4, 6, 5, 5, 7, 6, 7, 8];

const submissions = DAILY.reduce((sum, count) => sum + count, 0);
const total = RATINGS.reduce((sum, r) => sum + r.count, 0);
const average = RATINGS.reduce((sum, r) => sum + r.stars * r.count, 0) / total;
const share = (min: number, max: number) =>
  Math.round(
    (RATINGS.filter((r) => r.stars >= min && r.stars <= max).reduce(
      (sum, r) => sum + r.count,
      0
    ) /
      total) *
      100
  );
const promoters = share(5, 5);
const passives = share(4, 4);
const detractors = share(1, 3);
const nps = promoters - detractors;

const SENTIMENT = [
  { label: 'Positive', value: promoters, color: 'bg-emerald-400' },
  { label: 'Neutral', value: passives, color: 'bg-amber-300' },
  { label: 'Negative', value: detractors, color: 'bg-rose-400' },
];

// A smooth line through the daily counts, in a 100 by 40 box. Each point's
// tangent follows its neighbors, so the line doesn't step.
const POINTS = DAILY.map((count, index) => ({
  x: (index / (DAILY.length - 1)) * 100,
  y: 38 - (count / 9) * 36,
}));
const pointAt = (index: number) =>
  POINTS[Math.max(0, Math.min(POINTS.length - 1, index))];
const LINE = POINTS.slice(1).reduce((path, end, index) => {
  const start = POINTS[index];
  const before = pointAt(index - 1);
  const after = pointAt(index + 2);
  return `${path} C${start.x + (end.x - before.x) / 6},${start.y + (end.y - before.y) / 6} ${end.x - (after.x - start.x) / 6},${end.y - (after.y - start.y) / 6} ${end.x},${end.y}`;
}, `M${POINTS[0].x},${POINTS[0].y}`);

const CARD = 'flex h-full flex-col p-6 sm:p-8';
const FIGURE = 'mt-2 text-6xl font-bold tabular-nums tracking-[-0.04em]';
const UNIT = 'ml-2 text-base font-normal tracking-normal text-muted-foreground';
const GROW = 'transition-transform duration-1000 ease-out-strong';

function Trend() {
  const { ref, inView } = useInView<HTMLDivElement>();

  return (
    <div ref={ref} className={CARD}>
      <h3 className='text-base font-medium'>Submissions</h3>
      <p className={FIGURE}>
        <NumberFlow value={inView ? submissions : 0} />
        <span className={UNIT}>in 14 days</span>
      </p>
      <div className='relative mt-6 min-h-44 flex-1'>
        <svg
          viewBox='0 0 100 40'
          preserveAspectRatio='none'
          aria-hidden='true'
          className='absolute inset-0 size-full'
        >
          <defs>
            <linearGradient id='trend-line' x1='0' x2='1'>
              <stop offset='0' stopColor='hsl(var(--brand))' />
              <stop offset='.6' stopColor='hsl(var(--sky))' />
              <stop offset='1' stopColor='hsl(var(--line-end))' />
            </linearGradient>
            <linearGradient id='trend-fill' x1='0' y1='0' x2='0' y2='1'>
              <stop
                offset='0'
                stopColor='hsl(var(--brand))'
                stopOpacity='.28'
              />
              <stop offset='1' stopColor='hsl(var(--brand))' stopOpacity='0' />
            </linearGradient>
          </defs>
          {[2, 14, 26, 38].map((y) => (
            <line
              key={y}
              x1='0'
              x2='100'
              y1={y}
              y2={y}
              stroke='hsl(var(--border))'
              vectorEffect='non-scaling-stroke'
            />
          ))}
          {/* A wipe draws the line and its fill together. */}
          <g
            className='transition-[clip-path] ease-in-out-strong'
            style={{
              clipPath: inView ? 'inset(-10% 0 0 0)' : 'inset(-10% 100% 0 0)',
              transitionDuration: inView ? '1600ms' : '0ms',
            }}
          >
            <path d={`${LINE} L100,38 L0,38 Z`} fill='url(#trend-fill)' />
            <path
              d={LINE}
              fill='none'
              stroke='url(#trend-line)'
              strokeWidth='3'
              strokeLinecap='round'
              vectorEffect='non-scaling-stroke'
            />
          </g>
        </svg>
        <span
          aria-hidden='true'
          className={cn(
            'absolute right-0 size-3 -translate-y-1/2 translate-x-1/2 rounded-full bg-[hsl(var(--ember))] ring-4 ring-[hsl(var(--ember)/0.25)] transition-[opacity,transform,translate,scale,rotate] duration-300 ease-out-strong',
            inView
              ? 'scale-100 opacity-100 delay-1500'
              : 'scale-0 opacity-0'
          )}
          style={{ top: `${(POINTS[POINTS.length - 1].y / 40) * 100}%` }}
        />
      </div>
      <p className='mt-3 flex justify-between text-sm text-muted-foreground'>
        <span>Two weeks ago</span>
        <span>Today</span>
      </p>
    </div>
  );
}

function Score() {
  const { ref, inView } = useInView<HTMLDivElement>();
  // NPS runs from -100 to 100, so 0 sits halfway round the arc.
  const progress = inView ? (nps + 100) / 2 : 0;

  return (
    <div ref={ref} className={CARD}>
      <h3 className='text-base font-medium'>Net Promoter Score</h3>
      <div className='relative mx-auto mt-6 w-full max-w-60'>
        <svg viewBox='0 0 120 66' aria-hidden='true' className='w-full'>
          <defs>
            <linearGradient id='score-line' x1='0' x2='1'>
              <stop offset='0' stopColor='hsl(var(--brand))' />
              <stop offset='.55' stopColor='hsl(var(--sky))' />
              <stop offset='1' stopColor='hsl(var(--line-end))' />
            </linearGradient>
          </defs>
          <path
            d='M8 60a52 52 0 0 1 104 0'
            fill='none'
            stroke='hsl(var(--muted))'
            strokeWidth='10'
            strokeLinecap='round'
          />
          <path
            d='M8 60a52 52 0 0 1 104 0'
            fill='none'
            stroke='url(#score-line)'
            strokeWidth='10'
            strokeLinecap='round'
            pathLength='100'
            strokeDasharray='100 200'
            strokeDashoffset={100 - progress}
            className={cn(
              'transition-[stroke-dashoffset] ease-in-out-strong',
              inView ? 'duration-1400' : 'opacity-0 duration-0'
            )}
          />
        </svg>
        <p className='absolute inset-x-0 bottom-0 text-center text-6xl font-bold tabular-nums tracking-[-0.04em]'>
          <NumberFlow value={inView ? nps : 0} />
        </p>
      </div>
      <dl className='mt-auto divide-y pt-6 text-base'>
        {[
          { label: 'Promoters', rating: '5 stars', value: promoters },
          { label: 'Passives', rating: '4 stars', value: passives },
          { label: 'Detractors', rating: '1 to 3', value: detractors },
        ].map(({ label, rating, value }) => (
          <div key={label} className='flex items-baseline gap-2 py-2.5'>
            <dt>
              {label}{' '}
              <span className='text-sm text-muted-foreground'>{rating}</span>
            </dt>
            <dd className='ml-auto tabular-nums'>{value}%</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function Ratings() {
  const { ref, inView } = useInView<HTMLDivElement>();

  return (
    <div ref={ref} className={CARD}>
      <h3 className='text-base font-medium'>Average rating</h3>
      <p className={FIGURE}>
        <NumberFlow
          value={inView ? average : 0}
          format={{ minimumFractionDigits: 2, maximumFractionDigits: 2 }}
        />
        <span className={UNIT}>out of 5</span>
      </p>
      <ul className='mt-6 space-y-3.5'>
        {RATINGS.map(({ stars, count }, index) => (
          <li
            key={stars}
            className='flex items-center gap-4 text-base tabular-nums'
          >
            <span className='w-14 shrink-0'>
              {stars} {stars === 1 ? 'star' : 'stars'}
            </span>
            <span
              aria-hidden='true'
              className='h-2.5 flex-1 overflow-hidden rounded-full bg-muted'
            >
              <span
                className={cn(
                  'block h-full origin-left rounded-full bg-linear-to-r from-brand to-sky',
                  GROW
                )}
                style={{
                  width: `${(count / total) * 100}%`,
                  transform: inView ? 'none' : 'scaleX(0)',
                  transitionDelay: inView ? `${index * 70}ms` : '0ms',
                }}
              />
            </span>
            <span className='w-6 shrink-0 text-right text-muted-foreground'>
              {count}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Sentiment() {
  const { ref, inView } = useInView<HTMLDivElement>();

  return (
    <div ref={ref} className={CARD}>
      <h3 className='text-base font-medium'>Sentiment</h3>
      <p className={FIGURE}>
        <NumberFlow value={inView ? promoters : 0} suffix='%' />
        <span className={UNIT}>positive</span>
      </p>
      <div
        aria-hidden='true'
        className={cn(
          'mt-8 flex h-5 origin-left gap-1 overflow-hidden rounded-full',
          GROW
        )}
        style={{ transform: inView ? 'none' : 'scaleX(0)' }}
      >
        {SENTIMENT.map(({ label, value, color }) => (
          <span key={label} className={color} style={{ width: `${value}%` }} />
        ))}
      </div>
      <ul className='mt-auto divide-y pt-6'>
        {SENTIMENT.map(({ label, value, color }) => (
          <li key={label} className='flex items-center gap-3 py-2.5 text-base'>
            <span
              aria-hidden='true'
              className={cn('size-2.5 rounded-full', color)}
            />
            {label}
            <span className='ml-auto tabular-nums'>{value}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const Insights = () => {
  return (
    <section>
      <div className='mx-auto max-w-6xl px-4 py-24 sm:px-6 lg:py-32'>
        <SectionHeading
          title={
            <>
              See how people feel, <Accent>not just what they wrote</Accent>
            </>
          }
        >
          Every rating feeds an average, a sentiment split and a Net Promoter
          Score. Filter responses by date and export them to CSV.
        </SectionHeading>
        <div className='mt-10 grid gap-4 lg:mt-14 lg:grid-cols-5'>
          <Reveal className='grid lg:col-span-3'>
            <SpotlightCard>
              <Trend />
            </SpotlightCard>
          </Reveal>
          <Reveal className='grid lg:col-span-2' delay={80}>
            <SpotlightCard>
              <Score />
            </SpotlightCard>
          </Reveal>
          <Reveal className='grid lg:col-span-2'>
            <SpotlightCard>
              <Sentiment />
            </SpotlightCard>
          </Reveal>
          <Reveal className='grid lg:col-span-3' delay={80}>
            <SpotlightCard>
              <Ratings />
            </SpotlightCard>
          </Reveal>
        </div>
        <p className='mt-4 text-sm text-muted-foreground'>
          Charts show example data.
        </p>
      </div>
    </section>
  );
};

export default Insights;

'use client';

import { useState } from 'react';
import { Cell, Pie, PieChart } from 'recharts';
import { Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { ChartContainer } from '@/components/ui/chart';
import { Skeleton } from '@/components/ui/skeleton';

const VISIBLE_COUNTRIES = 6;

export interface OverviewData {
  submissionCount: number;
  ratingCounts: Record<number, number>;
  locations: { country: string | null; _count: { country: number } }[];
}

const percent = (count: number, total: number) =>
  total > 0 ? (count / total) * 100 : 0;

function summarizeRatings(ratingCounts: Record<number, number>) {
  const count = (star: number) => ratingCounts[star] ?? 0;
  const stars = [1, 2, 3, 4, 5];
  const total = stars.reduce((sum, star) => sum + count(star), 0);
  const score = stars.reduce((sum, star) => sum + star * count(star), 0);

  // NPS on a 5-point scale: 5 promoters, 4 passives, 1-3 detractors.
  const promoters = count(5);
  const passives = count(4);
  const detractors = count(1) + count(2) + count(3);

  return {
    total,
    average: total > 0 ? (score / total).toFixed(2) : null,
    promoters,
    passives,
    detractors,
    nps: Math.round(percent(promoters, total) - percent(detractors, total)),
  };
}

const COUNTRY_NAMES = new Intl.DisplayNames(['en'], { type: 'region' });

/** "IN" becomes "India". Anything that is not a country code stays as it is. */
const getCountryName = (country: string) =>
  /^[A-Z]{2}$/.test(country) ? (COUNTRY_NAMES.of(country) ?? country) : country;

/** Countries sorted by count. Submissions without a country become "Unknown". */
function summarizeCountries({ locations, submissionCount }: OverviewData) {
  const totals = new Map<string, number>();
  let known = 0;

  locations.forEach(({ country, _count }) => {
    if (!country) return;
    const name = getCountryName(country);
    totals.set(name, (totals.get(name) ?? 0) + _count.country);
    known += _count.country;
  });

  const unknown = submissionCount - known;
  if (unknown > 0) {
    totals.set('Unknown', (totals.get('Unknown') ?? 0) + unknown);
  }

  return Array.from(totals, ([name, count]) => ({ name, count })).sort(
    (a, b) => b.count - a.count
  );
}

function SectionCard({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <Card className='min-w-0'>
      <CardHeader>
        <CardTitle>
          <h3>{title}</h3>
        </CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

function EmptyNote({ children }: { children: React.ReactNode }) {
  return (
    <p className='flex min-h-40 items-center justify-center text-center text-sm text-muted-foreground'>
      {children}
    </p>
  );
}

function Bar({ value, className }: { value: number; className: string }) {
  return (
    <div
      aria-hidden='true'
      className='h-2 flex-1 overflow-hidden rounded-full bg-muted'
    >
      <div
        className={`h-full rounded-full ${className}`}
        style={{ width: `${value}%` }}
      />
    </div>
  );
}

export function FeedbackOverview({ data }: { data: OverviewData }) {
  const [showAllCountries, setShowAllCountries] = useState(false);

  const ratings = summarizeRatings(data.ratingCounts);
  const hasRatings = ratings.total > 0;
  const countries = summarizeCountries(data);
  const visibleCountries = showAllCountries
    ? countries
    : countries.slice(0, VISIBLE_COUNTRIES);

  const metrics = [
    { label: 'Submissions', value: data.submissionCount.toLocaleString() },
    { label: 'Ratings', value: ratings.total.toLocaleString() },
    {
      label: '4 and 5 star ratings',
      value: (ratings.promoters + ratings.passives).toLocaleString(),
    },
    {
      label: 'Average rating',
      value: ratings.average ? `${ratings.average} / 5` : 'No ratings yet',
      isEmpty: !ratings.average,
    },
  ];

  const sentiment = [
    {
      name: 'Positive',
      detail: '5 stars',
      count: ratings.promoters,
      color: '#059669',
    },
    {
      name: 'Neutral',
      detail: '4 stars',
      count: ratings.passives,
      color: '#f59e0b',
    },
    {
      name: 'Negative',
      detail: '1 to 3 stars',
      count: ratings.detractors,
      color: '#dc2626',
    },
  ];

  const npsGroups = [
    { name: 'Promoters', detail: '5 stars', count: ratings.promoters },
    { name: 'Passives', detail: '4 stars', count: ratings.passives },
    { name: 'Detractors', detail: '1 to 3 stars', count: ratings.detractors },
  ];

  return (
    <div className='space-y-4'>
      <dl className='grid grid-cols-2 gap-4 lg:grid-cols-4'>
        {metrics.map((metric) => (
          <Card key={metric.label} className='flex flex-col gap-1 p-4 sm:p-5'>
            <dt className='text-sm text-muted-foreground'>{metric.label}</dt>
            <dd
              className={
                metric.isEmpty
                  ? 'mt-auto text-base font-medium leading-8 text-muted-foreground'
                  : 'mt-auto text-3xl font-bold tabular-nums tracking-[-0.03em]'
              }
            >
              {metric.value}
            </dd>
          </Card>
        ))}
      </dl>

      <div className='grid gap-4 md:grid-cols-2'>
        <SectionCard
          title='Rating breakdown'
          description='How many people gave each star rating.'
        >
          {hasRatings ? (
            <ul className='space-y-3'>
              {[5, 4, 3, 2, 1].map((star) => {
                const count = data.ratingCounts[star] ?? 0;
                const share = percent(count, ratings.total);
                return (
                  <li
                    key={star}
                    className='flex items-center gap-3 text-sm tabular-nums'
                  >
                    <span className='flex w-8 items-center gap-1 font-medium'>
                      {star}
                      <Star
                        className='size-4 fill-amber-500 text-amber-500'
                        aria-hidden='true'
                      />
                      <span className='sr-only'>
                        {star === 1 ? 'star' : 'stars'}
                      </span>
                    </span>
                    <Bar value={share} className='bg-amber-500' />
                    <span className='w-24 text-right'>
                      {count.toLocaleString()}{' '}
                      <span className='text-muted-foreground'>
                        ({share.toFixed(1)}%)
                      </span>
                    </span>
                  </li>
                );
              })}
            </ul>
          ) : (
            <EmptyNote>No ratings yet</EmptyNote>
          )}
        </SectionCard>

        <SectionCard
          title='Sentiment'
          description='Based on the star ratings people gave.'
        >
          {hasRatings ? (
            <div className='flex flex-col items-center gap-6 sm:flex-row md:flex-col lg:flex-row'>
              <div aria-hidden='true' className='shrink-0'>
                <ChartContainer config={{}} className='aspect-square h-40'>
                  <PieChart accessibilityLayer={false}>
                    <Pie
                      data={sentiment}
                      dataKey='count'
                      nameKey='name'
                      innerRadius={46}
                      outerRadius={74}
                      stroke='none'
                      isAnimationActive={false}
                      rootTabIndex={-1}
                    >
                      {sentiment.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ChartContainer>
              </div>
              <ul className='w-full min-w-0 space-y-3 text-sm'>
                {sentiment.map((entry) => (
                  <li key={entry.name} className='flex items-center gap-3'>
                    <span
                      aria-hidden='true'
                      className='size-3 shrink-0 rounded-sm'
                      style={{ background: entry.color }}
                    />
                    <span className='min-w-0 flex-1'>
                      <span className='font-medium'>{entry.name}</span>{' '}
                      <span className='block text-muted-foreground'>
                        {entry.detail}
                      </span>
                    </span>
                    <span className='text-right tabular-nums'>
                      {entry.count.toLocaleString()}{' '}
                      <span className='text-muted-foreground'>
                        ({percent(entry.count, ratings.total).toFixed(1)}%)
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <EmptyNote>No ratings yet</EmptyNote>
          )}
        </SectionCard>

        <SectionCard
          title='Net promoter score'
          description='The share of 5 star ratings minus the share of 1 to 3 star ratings.'
        >
          {hasRatings ? (
            <div className='space-y-5'>
              <p className='flex items-baseline gap-2'>
                <span className='text-5xl font-bold tabular-nums tracking-[-0.04em]'>
                  {ratings.nps > 0 ? `+${ratings.nps}` : ratings.nps}
                </span>
                <span className='text-sm text-muted-foreground'>
                  on a scale of -100 to +100
                </span>
              </p>
              <dl className='divide-y border-t text-sm'>
                {npsGroups.map((group) => (
                  <div
                    key={group.name}
                    className='flex items-center justify-between gap-3 py-2.5 last:pb-0'
                  >
                    <dt>
                      <span className='font-medium'>{group.name}</span>{' '}
                      <span className='text-muted-foreground'>
                        ({group.detail})
                      </span>
                    </dt>
                    <dd className='tabular-nums'>
                      {group.count.toLocaleString()}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          ) : (
            <EmptyNote>No ratings yet</EmptyNote>
          )}
        </SectionCard>

        <SectionCard
          title='Countries'
          description='Where submissions were sent from.'
        >
          {countries.length > 0 ? (
            <>
              <ul className='space-y-3'>
                {visibleCountries.map(({ name, count }) => (
                  <li key={name} className='space-y-1.5 text-sm'>
                    <div className='flex justify-between gap-3'>
                      <span className='min-w-0 wrap-break-word font-medium'>
                        {name}
                      </span>
                      <span className='shrink-0 tabular-nums'>
                        {count.toLocaleString()}
                      </span>
                    </div>
                    <div className='flex'>
                      <Bar
                        value={percent(count, data.submissionCount)}
                        className='bg-linear-to-r from-brand to-sky'
                      />
                    </div>
                  </li>
                ))}
              </ul>
              {countries.length > VISIBLE_COUNTRIES && (
                <Button
                  variant='outline'
                  size='sm'
                  className='mt-4'
                  aria-expanded={showAllCountries}
                  onClick={() => setShowAllCountries((shown) => !shown)}
                >
                  {showAllCountries
                    ? 'Show fewer'
                    : `Show all ${countries.length} countries`}
                </Button>
              )}
            </>
          ) : (
            <EmptyNote>No submissions yet</EmptyNote>
          )}
        </SectionCard>
      </div>
    </div>
  );
}

export function FeedbackOverviewSkeleton() {
  return (
    <div className='space-y-4' role='status'>
      <span className='sr-only'>Loading insights</span>
      <div className='grid grid-cols-2 gap-4 lg:grid-cols-4'>
        {Array.from({ length: 4 }, (_, index) => (
          <Card key={index} className='space-y-3 p-4 sm:p-5'>
            <Skeleton className='h-4 w-24 max-w-full' />
            <Skeleton className='h-7 w-16' />
          </Card>
        ))}
      </div>
      <div className='grid gap-4 md:grid-cols-2'>
        {Array.from({ length: 4 }, (_, index) => (
          <Card key={index} className='space-y-6 p-6'>
            <div className='space-y-2'>
              <Skeleton className='h-4 w-32' />
              <Skeleton className='h-4 w-56 max-w-full' />
            </div>
            <Skeleton className='h-40 w-full' />
          </Card>
        ))}
      </div>
    </div>
  );
}

'use client';

import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import { format, parseISO } from 'date-fns';
import { getSubmissionsByDate } from '@/actions/insight.action';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
} from '@/components/ui/chart';
import { Skeleton } from '@/components/ui/skeleton';
import { LoadError } from './LoadError';
import { useAsyncData } from './use-async-data';

const DAY_MS = 24 * 60 * 60 * 1000;

const chartConfig = {
  submissions: { label: 'Submissions', color: 'hsl(var(--brand))' },
} satisfies ChartConfig;

interface DayCount {
  _id: string;
  count: number;
}

/** The server groups by UTC day and skips empty days, so add those as zero. */
function fillEmptyDays(counts: DayCount[], from: Date, to: Date): DayCount[] {
  const byDay = new Map(counts.map((day) => [day._id, day.count]));
  const lastDay = new Date(Math.min(to.getTime(), Date.now()))
    .toISOString()
    .slice(0, 10);
  const days: DayCount[] = [];

  let time = Date.parse(from.toISOString().slice(0, 10));
  while (time <= Date.parse(lastDay)) {
    const day = new Date(time).toISOString().slice(0, 10);
    days.push({ _id: day, count: byDay.get(day) ?? 0 });
    time += DAY_MS;
  }
  return days;
}

interface SubmissionTrendProps {
  feedbackId: string;
  from: Date;
  to: Date;
  rangeLabel: string;
}

export function SubmissionTrend({
  feedbackId,
  from,
  to,
  rangeLabel,
}: SubmissionTrendProps) {
  const { data, failed, retry } = useAsyncData(
    `${feedbackId}:${from.getTime()}:${to.getTime()}`,
    async () => {
      const result: unknown = await getSubmissionsByDate(feedbackId, from, to);
      return Array.isArray(result) ? (result as DayCount[]) : [];
    }
  );

  const total = data?.reduce((sum, day) => sum + day.count, 0) ?? 0;

  return (
    <Card className='min-w-0'>
      <CardHeader>
        <CardTitle>
          <h3>Submissions by day</h3>
        </CardTitle>
        <CardDescription>
          {data
            ? `${total.toLocaleString()} ${total === 1 ? 'submission' : 'submissions'}, ${rangeLabel}`
            : rangeLabel}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {failed ? (
          <LoadError title='Could not load submissions' onRetry={retry} />
        ) : !data ? (
          <div role='status'>
            <span className='sr-only'>Loading submissions by day</span>
            <Skeleton className='h-64 w-full' />
          </div>
        ) : total === 0 ? (
          <p className='flex h-64 items-center justify-center text-center text-sm text-muted-foreground'>
            No submissions in this date range
          </p>
        ) : (
          <ChartContainer
            config={chartConfig}
            className='aspect-auto h-64 w-full'
          >
            <AreaChart
              accessibilityLayer
              data={fillEmptyDays(data, from, to)}
              margin={{ top: 8, left: 0, right: 16 }}
            >
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey='_id'
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                minTickGap={32}
                tickFormatter={(value) => format(parseISO(value), 'd MMM')}
              />
              <YAxis
                allowDecimals={false}
                tickLine={false}
                axisLine={false}
                width={36}
              />
              <ChartTooltip
                content={({ active, payload }) => {
                  const day = payload?.[0]?.payload as DayCount | undefined;
                  if (!active || !day) return null;
                  return (
                    <div className='rounded-lg border bg-background px-3 py-2 shadow-xs'>
                      <p className='text-muted-foreground'>
                        {format(parseISO(day._id), 'd MMM yyyy')}
                      </p>
                      <p className='font-medium tabular-nums'>
                        {day.count.toLocaleString()}{' '}
                        {day.count === 1 ? 'submission' : 'submissions'}
                      </p>
                    </div>
                  );
                }}
              />
              <Area
                dataKey='count'
                name='Submissions'
                type='monotone'
                stroke='var(--color-submissions)'
                strokeWidth={2}
                fill='var(--color-submissions)'
                fillOpacity={0.12}
                dot={{ r: 2.5, fill: 'var(--color-submissions)' }}
                isAnimationActive={false}
              />
            </AreaChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  );
}

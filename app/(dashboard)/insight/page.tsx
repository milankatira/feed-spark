'use client';

import { useState } from 'react';
import Link from 'next/link';
import { endOfDay, format, isSameDay, startOfDay, subDays } from 'date-fns';
import { CalendarIcon, ClipboardList, MessageSquare } from 'lucide-react';
import { DateRange } from 'react-day-picker';
import {
  getLocationStats,
  getRatingStatistics,
  getSectionsByFeedbackId,
  getSubmissionCount,
  getUserFeedbacks,
} from '@/actions/insight.action';
import { EmptyState } from '@/components/empty-state';
import {
  FeedbackOverview,
  FeedbackOverviewSkeleton,
} from '@/components/Insight/FeedbackOverview';
import FeedbackTable, {
  type InsightSection,
} from '@/components/Insight/FeedbackTable';
import { LoadError } from '@/components/Insight/LoadError';
import { SubmissionTrend } from '@/components/Insight/SubmissionTrend';
import { useAsyncData } from '@/components/Insight/use-async-data';
import { PageHeader, PageShell } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useIsMobile } from '@/hooks/use-mobile';

interface CompleteRange {
  from: Date;
  to: Date;
}

const formatDay = (date: Date) => format(date, 'd MMM yyyy');

const formatRange = ({ from, to }: CompleteRange) =>
  `${formatDay(from)} to ${formatDay(to)}`;

function DateRangePicker({
  value,
  onChange,
}: {
  value: CompleteRange;
  onChange: (range: CompleteRange) => void;
}) {
  const isMobile = useIsMobile();
  const [open, setOpen] = useState(false);
  // Holds the start date until an end date is picked too.
  const [draft, setDraft] = useState<DateRange>(value);

  const handleSelect = (range: DateRange | undefined, day: Date) => {
    // With a full range, a click on its start does nothing, and a click on its
    // end starts a new range there. DayPicker would select that single day.
    if (draft.from && draft.to) {
      if (isSameDay(day, draft.from)) return;
      if (isSameDay(day, draft.to)) {
        setDraft({ from: draft.to, to: undefined });
        return;
      }
    }
    if (!range?.from) return;
    setDraft(range);
    if (range.to) {
      onChange({ from: startOfDay(range.from), to: endOfDay(range.to) });
    }
  };

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setDraft(value);
        setOpen(next);
      }}
    >
      <PopoverTrigger asChild>
        <Button
          variant='outline'
          className='w-full justify-start font-normal tabular-nums sm:w-auto'
          aria-label={`Date range: ${formatRange(value)}`}
        >
          <CalendarIcon aria-hidden='true' />
          {formatRange(value)}
        </Button>
      </PopoverTrigger>
      <PopoverContent className='w-auto p-0' align='end'>
        <Calendar
          autoFocus
          mode='range'
          defaultMonth={isMobile ? draft.to : subDays(value.to, 28)}
          selected={draft}
          onSelect={handleSelect}
          disabled={{ after: new Date() }}
          numberOfMonths={isMobile ? 1 : 2}
        />
      </PopoverContent>
    </Popover>
  );
}

function ResponseTabs({
  sections,
  range,
}: {
  sections: InsightSection[];
  range: CompleteRange;
}) {
  if (sections.length === 0) {
    return (
      <EmptyState
        icon={MessageSquare}
        title='This form has no feedback sections'
        description='Add a section to the form to start collecting responses.'
      />
    );
  }

  return (
    <Tabs defaultValue={sections[0].id}>
      <div className='overflow-x-auto pb-1'>
        <TabsList aria-label='Form sections'>
          {sections.map((section) => (
            <TabsTrigger key={section.id} value={section.id}>
              {section.title}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>
      {sections.map((section) => (
        <TabsContent key={section.id} value={section.id}>
          <FeedbackTable
            key={`${range.from.getTime()}:${range.to.getTime()}`}
            section={section}
            from={range.from}
            to={range.to}
          />
        </TabsContent>
      ))}
    </Tabs>
  );
}

function FormInsights({ feedbackId }: { feedbackId: string }) {
  const [range, setRange] = useState<CompleteRange>(() => ({
    from: startOfDay(subDays(new Date(), 6)),
    to: endOfDay(new Date()),
  }));

  const { data, failed, retry } = useAsyncData(feedbackId, async () => {
    const [submissionCount, ratings, locations, sections] = await Promise.all([
      getSubmissionCount(feedbackId),
      getRatingStatistics(feedbackId),
      getLocationStats(feedbackId),
      getSectionsByFeedbackId(feedbackId),
    ]);
    return {
      overview: {
        submissionCount,
        ratingCounts: ratings.ratingCounts,
        locations,
      },
      sections: sections.filter((section) => section.type !== 'CONTACT_US'),
    };
  });

  if (failed) {
    return (
      <LoadError title='Could not load this form’s insights' onRetry={retry} />
    );
  }

  return (
    <>
      <section aria-labelledby='all-time-heading' className='space-y-4'>
        <h2 id='all-time-heading' className='text-lg font-semibold'>
          All time
        </h2>
        {data ? (
          <FeedbackOverview key={feedbackId} data={data.overview} />
        ) : (
          <FeedbackOverviewSkeleton />
        )}
      </section>

      <section aria-labelledby='activity-heading' className='space-y-4'>
        <div className='flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'>
          <h2 id='activity-heading' className='text-lg font-semibold'>
            By date
          </h2>
          <DateRangePicker value={range} onChange={setRange} />
        </div>
        <SubmissionTrend
          feedbackId={feedbackId}
          from={range.from}
          to={range.to}
          rangeLabel={formatRange(range)}
        />
        {data ? (
          <ResponseTabs
            key={feedbackId}
            sections={data.sections}
            range={range}
          />
        ) : (
          <Skeleton className='h-80 w-full rounded-xl' />
        )}
      </section>
    </>
  );
}

export default function InsightPage() {
  const [pickedId, setPickedId] = useState<string | null>(null);
  const {
    data: forms,
    failed,
    retry,
  } = useAsyncData('forms', getUserFeedbacks);

  const selectedId = pickedId ?? forms?.[0]?.id;

  return (
    <PageShell>
      <PageHeader
        title='Insights'
        description='Ratings, trends and responses for each of your forms.'
      >
        {forms && selectedId && (
          <Select value={selectedId} onValueChange={setPickedId}>
            <SelectTrigger className='w-full sm:w-56' aria-label='Form'>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {forms.map((form) => (
                <SelectItem key={form.id} value={form.id}>
                  {form.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </PageHeader>

      {failed ? (
        <LoadError title='Could not load your forms' onRetry={retry} />
      ) : !forms ? (
        <FeedbackOverviewSkeleton />
      ) : selectedId ? (
        <FormInsights feedbackId={selectedId} />
      ) : (
        <EmptyState
          icon={ClipboardList}
          title='No forms yet'
          description='Create a feedback form first. Its ratings and responses will show up here.'
        >
          <Button asChild>
            <Link href='/feedback'>Go to forms</Link>
          </Button>
        </EmptyState>
      )}
    </PageShell>
  );
}

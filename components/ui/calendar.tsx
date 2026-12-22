'use client';

import * as React from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
} from 'lucide-react';
import {
  DayButton,
  DayPicker,
  type ChevronProps,
  type DayButtonProps,
} from 'react-day-picker';

import { cn } from '@/lib/utils';
import { buttonVariants } from '@/components/ui/button';

export type CalendarProps = React.ComponentProps<typeof DayPicker>;

const CHEVRONS = {
  up: ChevronUp,
  down: ChevronDown,
  left: ChevronLeft,
  right: ChevronRight,
};

function CalendarChevron({ orientation = 'left', className }: ChevronProps) {
  const Icon = CHEVRONS[orientation];
  return <Icon className={cn('h-4 w-4', className)} />;
}

// The state classes go on the button, because the day cell holds the range
// background behind it.
function CalendarDayButton({ className, ...props }: DayButtonProps) {
  const { today, outside, disabled, selected, range_middle } = props.modifiers;

  return (
    <DayButton
      className={cn(
        className,
        today && 'bg-accent text-accent-foreground',
        outside && 'text-muted-foreground',
        disabled && 'text-muted-foreground opacity-50',
        selected &&
          'bg-primary text-primary-foreground opacity-100 hover:bg-primary hover:text-primary-foreground focus:bg-primary focus:text-primary-foreground',
        selected &&
          range_middle &&
          'bg-accent text-accent-foreground hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground',
        selected &&
          outside &&
          'bg-accent/50 text-muted-foreground hover:bg-accent/50 hover:text-muted-foreground focus:bg-accent/50 focus:text-muted-foreground'
      )}
      {...props}
    />
  );
}

function Calendar({
  className,
  classNames,
  components,
  showOutsideDays = true,
  ...props
}: CalendarProps) {
  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      navLayout='around'
      className={cn('p-3', className)}
      classNames={{
        months: 'flex flex-col sm:flex-row space-y-4 sm:space-x-4 sm:space-y-0',
        month: 'relative space-y-4',
        month_caption: 'flex justify-center pt-1 items-center',
        caption_label: 'text-sm font-medium',
        button_previous: cn(
          buttonVariants({ variant: 'outline' }),
          'absolute left-1 top-0 h-7 w-7 bg-transparent p-0 opacity-50 hover:opacity-100 aria-disabled:pointer-events-none'
        ),
        button_next: cn(
          buttonVariants({ variant: 'outline' }),
          'absolute right-1 top-0 h-7 w-7 bg-transparent p-0 opacity-50 hover:opacity-100 aria-disabled:pointer-events-none'
        ),
        month_grid: 'w-full border-collapse',
        weekdays: 'flex',
        weekday:
          'text-muted-foreground rounded-md w-8 p-px font-normal text-[0.8rem]',
        week: 'flex w-full mt-2',
        day: 'relative h-8 w-8 p-0 text-center text-sm focus-within:relative focus-within:z-20 aria-selected:bg-accent data-outside:aria-selected:bg-accent/50 aria-selected:not-[.day-range-start,.day-range-middle,.day-range-end]:rounded-md aria-selected:first:rounded-l-md aria-selected:last:rounded-r-md',
        day_button: cn(
          buttonVariants({ variant: 'ghost' }),
          'h-8 w-8 p-0 font-normal'
        ),
        range_start: 'day-range-start rounded-l-md',
        range_middle: 'day-range-middle',
        range_end: 'day-range-end rounded-r-md',
        hidden: 'invisible',
        ...classNames,
      }}
      components={{
        Chevron: CalendarChevron,
        DayButton: CalendarDayButton,
        ...components,
      }}
      {...props}
    />
  );
}
Calendar.displayName = 'Calendar';

export { Calendar };

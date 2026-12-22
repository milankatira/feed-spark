'use client';

import * as React from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  HelpCircle,
  Star,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { getReadableTextColor } from '@/lib/color';
import { cn } from '@/lib/utils';
import MessageIcon from '../icons/MessageIcon';
import BugIcon from '../icons/BugIcon';
import InfoIcon from '../icons/InfoIcon';
import AddCircleIcon from '../icons/AddCircleIcon';

interface FormFieldData {
  id: string;
  label: string;
  type: 'TEXT' | 'EMAIL' | 'TEXTAREA' | 'RATING' | 'IMAGE' | 'URL';
  placeholder?: string;
  required?: boolean;
  url?: string;
}

interface SectionData {
  id: string;
  title: string;
  description: string;
  enabled: boolean;
  formFields: FormFieldData[];
  type: 'GENERAL_FEEDBACK' | 'REPORT_BUG' | 'FEATURE_REQUEST' | 'CONTACT_US';
}

interface FeedbackPageProps {
  sections: SectionData[];
  selectedPrimaryColor: string;
  selectedSecondaryColor: string;
  selectedBorderRadius: string;
  view: PreviewView;
  onViewChange: (view: PreviewView) => void;
  /** Shows the first icon as if someone were pointing at it. */
  highlightIcon?: boolean;
  /** Scrolls a long form down to its Submit button. */
  showSubmit?: boolean;
  className?: string;
}

const ROW_CLASS =
  'group flex w-full items-center gap-4 rounded-xl p-3 text-left transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';

const SECTION_ICONS: Record<
  string,
  React.ComponentType<{ width?: number; height?: number; className?: string }>
> = {
  'General Feedback': MessageIcon,
  'Report a Bug': BugIcon,
  'Request a Feature': AddCircleIcon,
  'Contact Us': InfoIcon,
};

/** A "Contact Us" section holding a single link opens that link directly. */
function getDirectLink(section: SectionData) {
  const [field] = section.formFields;
  return section.title === 'Contact Us' &&
    section.formFields.length === 1 &&
    field.type.toUpperCase() === 'URL'
    ? field.url
    : undefined;
}

function SectionRowContent({
  section,
  highlighted,
}: {
  section: SectionData;
  highlighted: boolean;
}) {
  const Icon = SECTION_ICONS[section.title] ?? HelpCircle;
  const TrailingIcon = getDirectLink(section) ? ExternalLink : ChevronRight;

  return (
    <>
      <span
        aria-hidden='true'
        className='flex size-10 shrink-0 items-center justify-center'
      >
        <Icon
          width={24}
          height={24}
          className={cn(
            'size-6 transition-colors duration-200 group-hover:text-[color:var(--widget-accent)] group-focus-visible:text-[color:var(--widget-accent)]',
            highlighted
              ? 'text-[color:var(--widget-accent)]'
              : 'text-muted-foreground'
          )}
        />
      </span>
      <span className='min-w-0 flex-1'>
        <span className='block break-words font-medium'>{section.title}</span>
        <span className='block break-words text-sm text-muted-foreground'>
          {section.description}
        </span>
      </span>
      <TrailingIcon
        aria-hidden='true'
        className='size-4 shrink-0 text-muted-foreground'
      />
    </>
  );
}

/** The id of the open section, or one of these two. */
export type PreviewView = 'closed' | 'menu' | (string & {});

/** The widget on a visitor's site. It is always light, like the real one. */
export default function FormPreview({
  sections,
  selectedPrimaryColor,
  selectedSecondaryColor,
  selectedBorderRadius,
  view,
  onViewChange,
  highlightIcon = false,
  showSubmit = false,
  className,
}: FeedbackPageProps) {
  const panelId = React.useId();
  const rootRef = React.useRef<HTMLDivElement>(null);
  const panelRef = React.useRef<HTMLDivElement>(null);
  // The control to focus once the view has changed, because the one that was
  // clicked is gone by then.
  const nextFocus = React.useRef<string | null>(null);

  const visibleSections = sections.filter((section) => section.enabled);
  const openSection = visibleSections.find((section) => section.id === view);

  React.useEffect(() => {
    if (!nextFocus.current) return;
    rootRef.current
      ?.querySelector<HTMLElement>(`[data-focus="${nextFocus.current}"]`)
      ?.focus({ preventScroll: true });
    nextFocus.current = null;
  }, [view]);

  React.useEffect(() => {
    const panel = panelRef.current;
    if (showSubmit && panel) panel.scrollTop = panel.scrollHeight;
  }, [showSubmit, view, selectedPrimaryColor]);

  const go = (next: PreviewView, focus: string) => {
    nextFocus.current = focus;
    onViewChange(next);
  };

  return (
    <div
      ref={rootRef}
      className={cn(
        'paper flex flex-col overflow-hidden rounded-2xl border bg-background text-foreground',
        className
      )}
      style={
        { '--widget-accent': selectedSecondaryColor } as React.CSSProperties
      }
    >
      <div
        aria-hidden='true'
        className='flex h-11 shrink-0 items-center gap-1.5 border-b bg-card px-4'
      >
        <span className='size-2.5 rounded-full bg-foreground/15' />
        <span className='size-2.5 rounded-full bg-foreground/15' />
        <span className='size-2.5 rounded-full bg-foreground/15' />
        <span className='mx-auto -translate-x-5 rounded-md bg-muted px-8 py-1 text-xs text-muted-foreground'>
          yoursite.com
        </span>
      </div>

      <div className='relative flex min-h-0 flex-1 flex-col items-end justify-end gap-3 bg-muted/60 p-4 sm:p-5'>
        <div aria-hidden='true' className='absolute inset-x-6 top-7 space-y-3'>
          <div className='h-4 w-2/5 rounded-full bg-foreground/10' />
          <div className='h-2.5 w-3/5 rounded-full bg-foreground/[0.06]' />
          <div className='h-2.5 w-1/2 rounded-full bg-foreground/[0.06]' />
        </div>

        {view !== 'closed' && (
          <div
            id={panelId}
            ref={panelRef}
            className='relative min-h-0 w-full max-w-sm animate-fade-up overflow-y-auto border bg-card p-4 text-card-foreground shadow-xl shadow-black/10 transition-[border-radius] duration-300 ease-out-strong'
            style={{ borderRadius: selectedBorderRadius }}
          >
            {openSection ? (
              <div key={openSection.id} className='animate-fade-up p-1'>
                <button
                  type='button'
                  data-focus='back'
                  onClick={() => go('menu', openSection.id)}
                  className='-ml-1.5 mb-3 flex h-8 items-center gap-1 rounded-md pl-1 pr-2.5 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
                >
                  <ChevronLeft className='size-4' aria-hidden='true' />
                  Back
                </button>
                <DynamicForm
                  section={openSection}
                  selectedPrimaryColor={selectedPrimaryColor}
                />
              </div>
            ) : (
              <div key='menu' className='animate-fade-up'>
                <p className='px-3 pb-2 pt-1 text-lg font-semibold'>
                  Give us your feedback
                </p>
                {visibleSections.length > 0 ? (
                  <ul>
                    {visibleSections.map((section, index) => {
                      const directLink = getDirectLink(section);
                      const content = (
                        <SectionRowContent
                          section={section}
                          highlighted={highlightIcon && index === 0}
                        />
                      );
                      return (
                        <li key={section.id}>
                          {directLink ? (
                            <a
                              href={directLink}
                              target='_blank'
                              rel='noopener noreferrer'
                              className={ROW_CLASS}
                            >
                              {content}
                              <span className='sr-only'>
                                (opens in a new tab)
                              </span>
                            </a>
                          ) : (
                            <button
                              type='button'
                              data-focus={section.id}
                              className={cn(
                                ROW_CLASS,
                                highlightIcon && index === 0 && 'bg-accent'
                              )}
                              onClick={() => go(section.id, 'back')}
                            >
                              {content}
                            </button>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <p className='px-3 py-6 text-sm text-muted-foreground'>
                    Every section is turned off, so there is nothing to show.
                  </p>
                )}
                <p className='mt-3 text-center text-xs text-muted-foreground'>
                  Powered by <span className='font-bold'>FeedSpark</span>
                </p>
              </div>
            )}
          </div>
        )}

        <button
          type='button'
          aria-expanded={view !== 'closed'}
          aria-controls={view !== 'closed' ? panelId : undefined}
          onClick={() => onViewChange(view === 'closed' ? 'menu' : 'closed')}
          className='relative flex h-10 shrink-0 items-center rounded-full bg-primary px-4 text-sm font-medium text-primary-foreground shadow-md transition-transform duration-150 ease-out-strong active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2'
        >
          Feedback
        </button>
      </div>
    </div>
  );
}

export function DynamicForm({
  section,
  selectedPrimaryColor,
}: {
  section: SectionData;
  selectedPrimaryColor: string;
}) {
  const [submitted, setSubmitted] = React.useState(false);

  return (
    <div className='min-w-0 space-y-6'>
      <div className='space-y-1.5 pr-6'>
        <h2 className='break-words text-xl font-semibold'>{section.title}</h2>
        <p className='break-words text-sm text-muted-foreground'>
          {section.description}
        </p>
      </div>
      <form
        noValidate
        className='space-y-4'
        onSubmit={(event) => {
          event.preventDefault();
          setSubmitted(true);
        }}
      >
        {section.formFields.map((field) => (
          <DynamicField key={field.id} field={field} />
        ))}
        <Button
          type='submit'
          className='w-full rounded-md border border-black/10 hover:opacity-90'
          style={{
            backgroundColor: selectedPrimaryColor,
            color: getReadableTextColor(selectedPrimaryColor),
          }}
        >
          Submit
        </Button>
        <p
          role='status'
          className='text-center text-sm text-muted-foreground empty:!mt-0'
        >
          {submitted && 'This is a preview, so nothing was sent.'}
        </p>
      </form>
    </div>
  );
}

function RatingField({ label, hint }: { label: string; hint?: string }) {
  const name = React.useId();
  const [rating, setRating] = React.useState(0);

  return (
    <fieldset className='space-y-1.5'>
      <legend className='text-sm font-medium leading-none'>{label}</legend>
      <div className='flex'>
        {[1, 2, 3, 4, 5].map((value) => (
          <label key={value} className='relative cursor-pointer p-1.5'>
            <input
              type='radio'
              name={name}
              value={value}
              checked={rating === value}
              onChange={() => setRating(value)}
              className='peer sr-only'
            />
            <Star
              aria-hidden='true'
              className={cn(
                'size-7 rounded-sm transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-ring',
                value <= rating
                  ? 'fill-amber-400 text-amber-500'
                  : 'text-muted-foreground'
              )}
            />
            <span className='sr-only'>
              {value} {value === 1 ? 'star' : 'stars'}
            </span>
          </label>
        ))}
      </div>
      {hint && <p className='text-xs text-muted-foreground'>{hint}</p>}
    </fieldset>
  );
}

export function DynamicField({ field }: { field: FormFieldData }) {
  const id = React.useId();
  // The editor can hold lower case types, so compare in one case.
  const type = field.type.toUpperCase() as FormFieldData['type'];

  switch (type) {
    case 'TEXT':
    case 'EMAIL':
      return (
        <div className='space-y-1.5'>
          <Label htmlFor={id}>{field.label}</Label>
          <Input
            id={id}
            type={type.toLowerCase()}
            placeholder={field.placeholder}
          />
        </div>
      );
    case 'TEXTAREA':
      return (
        <div className='space-y-1.5'>
          <Label htmlFor={id}>{field.label}</Label>
          <Textarea id={id} placeholder={field.placeholder} />
        </div>
      );
    case 'RATING':
      return <RatingField label={field.label} hint={field.placeholder} />;
    case 'IMAGE':
      return (
        <div className='space-y-1.5'>
          <Label htmlFor={id}>{field.label}</Label>
          <Input
            id={id}
            type='file'
            accept='image/*'
            className='h-auto cursor-pointer py-2 file:mr-3 file:cursor-pointer'
            aria-describedby={field.placeholder ? `${id}-hint` : undefined}
          />
          {field.placeholder && (
            <p id={`${id}-hint`} className='text-xs text-muted-foreground'>
              {field.placeholder}
            </p>
          )}
        </div>
      );
    case 'URL':
      return (
        <div className='space-y-1.5'>
          <p className='text-sm font-medium leading-none'>{field.label}</p>
          {field.url ? (
            <a
              href={field.url}
              target='_blank'
              rel='noopener noreferrer'
              className='break-all rounded-sm text-sm text-brand underline dark:text-ring underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
            >
              {field.url}
              <span className='sr-only'> (opens in a new tab)</span>
            </a>
          ) : (
            <p className='text-sm text-muted-foreground'>No link added yet.</p>
          )}
        </div>
      );
    default:
      return null;
  }
}

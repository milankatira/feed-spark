'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  CircleAlert,
  Loader2,
  MessageSquare,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  fetchCampaignsWithSections,
  fetchFieldsBySectionId,
} from '@/actions/feedback.action';
import { saveWorkflowAutomation } from '@/actions/workflowActions';
import { EmptyState } from '@/components/empty-state';
import { PageHeader, PageShell } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

type Campaign = Awaited<ReturnType<typeof fetchCampaignsWithSections>>[number];

interface FieldSuggestion {
  id: string;
  label: string;
}

interface Condition {
  field: string;
  operator: string;
  value: string;
}

interface Mention {
  start: number;
  end: number;
  query: string;
}

type Errors = Partial<
  Record<'title' | 'campaign' | 'fields' | 'conditions', string>
>;

const OPERATORS = [
  { value: 'equals', label: 'Equals' },
  { value: 'not_equals', label: 'Does not equal' },
  { value: 'greater_than', label: 'Is greater than' },
  { value: 'less_than', label: 'Is less than' },
  { value: 'starts_with', label: 'Starts with' },
  { value: 'ends_with', label: 'Ends with' },
  { value: 'contains', label: 'Contains' },
  { value: 'regex', label: 'Matches regular expression' },
];

const fieldLine = (field: FieldSuggestion) => `${field.label}: @${field.label}`;

const addLine = (message: string, line: string) =>
  message.trim() ? `${message.trimEnd()}\n${line}` : line;

const removeLines = (message: string, lines: string[]) =>
  message
    .split('\n')
    .filter((line) => !lines.includes(line))
    .join('\n');

/** The "@..." being typed right before the caret, if any. */
function findMention(text: string, caret: number): Mention | null {
  const match = /(?:^|\W)@([^@\n]*)$/.exec(text.slice(0, caret));
  if (!match) return null;
  return {
    start: caret - match[1].length - 1,
    end: caret,
    query: match[1].toLowerCase(),
  };
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className='text-sm text-destructive dark:text-red-400'>
      {message}
    </p>
  );
}

export default function WorkflowDetailsPage() {
  const router = useRouter();
  const { toast } = useToast();

  const [title, setTitle] = useState('');
  const [alertType, setAlertType] = useState('Feedback Complete');
  const [destination, setDestination] = useState('Slack');
  const [customMessage, setCustomMessage] = useState('');
  const [conditions, setConditions] = useState<Condition[]>([]);
  const [selectedFields, setSelectedFields] = useState<FieldSuggestion[]>([]);

  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [campaignsStatus, setCampaignsStatus] = useState<
    'loading' | 'ready' | 'failed'
  >('loading');
  const [selectedCampaign, setSelectedCampaign] = useState('');

  const [availableFields, setAvailableFields] = useState<FieldSuggestion[]>([]);
  const [fieldsStatus, setFieldsStatus] = useState<
    'loading' | 'ready' | 'failed'
  >('ready');
  // Only the newest request may update the list when campaigns change quickly.
  const fieldsRequestRef = useRef(0);

  const [mention, setMention] = useState<Mention | null>(null);
  const [activeSuggestion, setActiveSuggestion] = useState(0);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const [errors, setErrors] = useState<Errors>({});
  const [saving, setSaving] = useState(false);

  const suggestions = mention
    ? availableFields.filter((field) =>
        field.label.toLowerCase().includes(mention.query)
      )
    : [];
  const showSuggestions = suggestions.length > 0;

  const clearError = (key: keyof Errors) =>
    setErrors((prev) => ({ ...prev, [key]: undefined }));

  const loadCampaigns = useCallback(async () => {
    setCampaignsStatus('loading');
    try {
      setCampaigns(await fetchCampaignsWithSections());
      setCampaignsStatus('ready');
    } catch (error) {
      console.error('Error loading campaigns:', error);
      setCampaignsStatus('failed');
    }
  }, []);

  useEffect(() => {
    loadCampaigns();
  }, [loadCampaigns]);

  const loadFields = async (campaignId: string) => {
    const request = ++fieldsRequestRef.current;
    setFieldsStatus('loading');
    try {
      const fields = await fetchFieldsBySectionId(campaignId);
      if (request !== fieldsRequestRef.current) return;
      setAvailableFields(fields);
      setFieldsStatus('ready');
    } catch (error) {
      if (request !== fieldsRequestRef.current) return;
      console.error('Error loading fields:', error);
      setFieldsStatus('failed');
    }
  };

  const handleCampaignChange = (campaignId: string) => {
    if (campaignId === selectedCampaign) return;
    // Fields and conditions hold ids from the old section, so drop them.
    setCustomMessage((prev) =>
      removeLines(prev, selectedFields.map(fieldLine))
    );
    setSelectedFields([]);
    setConditions([]);
    setAvailableFields([]);
    setMention(null);
    setErrors((prev) => ({ title: prev.title }));
    setSelectedCampaign(campaignId);
    loadFields(campaignId);
  };

  const handleFieldToggle = (field: FieldSuggestion, checked: boolean) => {
    clearError('fields');
    if (checked) {
      setSelectedFields((prev) => [...prev, field]);
      setCustomMessage((prev) => addLine(prev, fieldLine(field)));
    } else {
      setSelectedFields((prev) => prev.filter(({ id }) => id !== field.id));
      setCustomMessage((prev) => removeLines(prev, [fieldLine(field)]));
    }
  };

  const updateCondition = (
    index: number,
    key: keyof Condition,
    value: string
  ) => {
    clearError('conditions');
    setConditions((prev) =>
      prev.map((condition, i) =>
        i === index ? { ...condition, [key]: value } : condition
      )
    );
  };

  const handleMessageChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const { value, selectionStart } = e.target;
    setCustomMessage(value);
    setMention(findMention(value, selectionStart));
    setActiveSuggestion(0);
  };

  const insertSuggestion = (field: FieldSuggestion) => {
    if (!mention) return;
    const before = `${customMessage.slice(0, mention.start)}@${field.label}`;
    setCustomMessage(before + customMessage.slice(mention.end));
    setMention(null);
    // Wait for the new value to render before placing the caret.
    requestAnimationFrame(() => {
      textareaRef.current?.focus();
      textareaRef.current?.setSelectionRange(before.length, before.length);
    });
  };

  const handleMessageKeyDown = (
    e: React.KeyboardEvent<HTMLTextAreaElement>
  ) => {
    if (!showSuggestions || e.nativeEvent.isComposing) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setActiveSuggestion((prev) => (prev + 1) % suggestions.length);
        break;
      case 'ArrowUp':
        e.preventDefault();
        setActiveSuggestion(
          (prev) => (prev - 1 + suggestions.length) % suggestions.length
        );
        break;
      case 'Enter':
      case 'Tab':
        e.preventDefault();
        insertSuggestion(suggestions[activeSuggestion]);
        break;
      case 'Escape':
        e.preventDefault();
        setMention(null);
        break;
      case 'ArrowLeft':
      case 'ArrowRight':
      case 'Home':
      case 'End':
        setMention(null);
        break;
    }
  };

  const validate = (): Errors => {
    const next: Errors = {};
    if (!title.trim()) next.title = 'Enter a title.';
    if (!selectedCampaign) next.campaign = 'Choose a form section.';
    else if (selectedFields.length === 0)
      next.fields = 'Choose at least one field. Nothing is sent without one.';
    if (conditions.some(({ field, value }) => !field || !value.trim()))
      next.conditions = 'Finish each condition or remove it.';
    return next;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const nextErrors = validate();
    setErrors(nextErrors);
    const [firstError] = Object.keys(nextErrors);
    if (firstError) {
      document.getElementById(firstError)?.focus();
      return;
    }

    setSaving(true);
    try {
      await saveWorkflowAutomation({
        title: title.trim(),
        alertType,
        campaign: selectedCampaign,
        destination,
        selectedFields: selectedFields.map((field) => field.id),
        customMessage,
        conditions,
        feedbackId:
          campaigns.find(({ id }) => id === selectedCampaign)?.feedbackId ?? '',
      });
      toast({ title: 'Automation saved' });
      router.push('/automation');
    } catch (error) {
      console.error('Error saving automation:', error);
      toast({
        title: "Couldn't save the automation",
        description: 'Your changes are still here. Try again.',
        variant: 'destructive',
      });
      setSaving(false);
    }
  };

  const header = (
    <PageHeader
      title='New automation'
      description='Choose what to watch, then where to send it.'
    />
  );

  if (campaignsStatus !== 'ready' || campaigns.length === 0) {
    return (
      <PageShell>
        <div className='max-w-2xl space-y-8'>
          {header}
          {campaignsStatus === 'loading' ? (
            <div
              role='status'
              aria-label='Loading form sections'
              className='space-y-6'
            >
              <Skeleton className='h-80 w-full rounded-xl' />
              <Skeleton className='h-64 w-full rounded-xl' />
            </div>
          ) : campaignsStatus === 'failed' ? (
            <EmptyState
              icon={CircleAlert}
              title="Couldn't load your forms"
              description='Check your connection and try again.'
            >
              <Button variant='outline' onClick={loadCampaigns}>
                Try again
              </Button>
            </EmptyState>
          ) : (
            <EmptyState
              icon={MessageSquare}
              title='Create a form first'
              description='Automations send answers from a feedback form, and you have no forms yet.'
            >
              <Button asChild>
                <Link href='/feedback'>Go to forms</Link>
              </Button>
            </EmptyState>
          )}
        </div>
      </PageShell>
    );
  }

  return (
    <PageShell>
      <form noValidate onSubmit={handleSubmit} className='max-w-2xl space-y-6'>
        {header}

        <Card>
          <CardHeader>
            <CardTitle>Trigger</CardTitle>
            <CardDescription>
              Which feedback should start this automation.
            </CardDescription>
          </CardHeader>
          <CardContent className='space-y-5'>
            <div className='space-y-2'>
              <Label htmlFor='title'>Title</Label>
              <Input
                id='title'
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  clearError('title');
                }}
                placeholder='Bug reports to Slack'
                aria-invalid={Boolean(errors.title)}
                aria-describedby={errors.title ? 'title-error' : undefined}
              />
              <FieldError id='title-error' message={errors.title} />
            </div>

            <div className='space-y-2'>
              <Label htmlFor='alert-type'>Send when</Label>
              <Select onValueChange={setAlertType} value={alertType}>
                <SelectTrigger id='alert-type'>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='Feedback Complete'>
                    Feedback is complete
                  </SelectItem>
                  <SelectItem value='Feedback Incomplete'>
                    Feedback is incomplete
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className='space-y-2'>
              <Label htmlFor='campaign'>Form section</Label>
              <Select
                value={selectedCampaign}
                onValueChange={handleCampaignChange}
              >
                <SelectTrigger
                  id='campaign'
                  aria-invalid={Boolean(errors.campaign)}
                  aria-describedby={
                    errors.campaign ? 'campaign-error' : undefined
                  }
                >
                  <SelectValue placeholder='Choose a section' />
                </SelectTrigger>
                <SelectContent>
                  {campaigns.map((campaign) => (
                    <SelectItem key={campaign.id} value={campaign.id}>
                      {campaign.title} ({campaign.feedbackTitle})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FieldError id='campaign-error' message={errors.campaign} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Message</CardTitle>
            <CardDescription>
              Where the message goes and what it says.
            </CardDescription>
          </CardHeader>
          <CardContent className='space-y-5'>
            <div className='space-y-2'>
              <Label htmlFor='destination'>Destination</Label>
              <Select onValueChange={setDestination} value={destination}>
                <SelectTrigger id='destination'>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='Slack'>Slack</SelectItem>
                  <SelectItem value='Discord'>Discord</SelectItem>
                  <SelectItem value='Email'>Email</SelectItem>
                </SelectContent>
              </Select>
              <p className='text-sm text-muted-foreground'>
                Connect it first on the{' '}
                <Link
                  href='/integration'
                  className='text-foreground underline underline-offset-2'
                >
                  integrations page
                </Link>
                .
              </p>
            </div>

            <fieldset
              id='fields'
              tabIndex={-1}
              className='space-y-1 focus:outline-hidden'
              aria-describedby={errors.fields ? 'fields-error' : undefined}
            >
              <legend className='mb-2 text-sm font-medium leading-none'>
                Fields to include
              </legend>
              {!selectedCampaign ? (
                <p className='text-sm text-muted-foreground'>
                  Choose a form section to see its fields.
                </p>
              ) : fieldsStatus === 'loading' ? (
                <div
                  role='status'
                  aria-label='Loading fields'
                  className='space-y-3 py-2'
                >
                  <Skeleton className='h-4 w-40' />
                  <Skeleton className='h-4 w-52' />
                  <Skeleton className='h-4 w-36' />
                </div>
              ) : fieldsStatus === 'failed' ? (
                <div className='flex flex-wrap items-center gap-3 text-sm'>
                  <span>Couldn&apos;t load the fields.</span>
                  <Button
                    type='button'
                    variant='outline'
                    size='sm'
                    onClick={() => loadFields(selectedCampaign)}
                  >
                    Try again
                  </Button>
                </div>
              ) : availableFields.length === 0 ? (
                <p className='text-sm text-muted-foreground'>
                  This section has no fields.
                </p>
              ) : (
                availableFields.map((field) => (
                  <div key={field.id} className='flex items-center gap-3'>
                    <Checkbox
                      id={`field-${field.id}`}
                      checked={selectedFields.some(({ id }) => id === field.id)}
                      onCheckedChange={(checked) =>
                        handleFieldToggle(field, checked === true)
                      }
                    />
                    <Label
                      htmlFor={`field-${field.id}`}
                      className='min-w-0 flex-1 cursor-pointer wrap-break-word py-2.5 font-normal'
                    >
                      {field.label}
                    </Label>
                  </div>
                ))
              )}
              <FieldError id='fields-error' message={errors.fields} />
            </fieldset>

            <div className='space-y-2'>
              <Label htmlFor='message'>Message</Label>
              <div className='relative'>
                <Textarea
                  id='message'
                  ref={textareaRef}
                  value={customMessage}
                  onChange={handleMessageChange}
                  onKeyDown={handleMessageKeyDown}
                  onClick={() => setMention(null)}
                  onBlur={() => setMention(null)}
                  rows={5}
                  autoComplete='off'
                  aria-describedby='message-hint'
                  aria-autocomplete='list'
                  aria-controls={
                    showSuggestions ? 'message-suggestions' : undefined
                  }
                  aria-activedescendant={
                    showSuggestions
                      ? `suggestion-${suggestions[activeSuggestion].id}`
                      : undefined
                  }
                />
                {showSuggestions && (
                  <ul
                    id='message-suggestions'
                    role='listbox'
                    aria-label='Fields'
                    className='absolute inset-x-0 top-full z-20 mt-1 max-h-48 overflow-y-auto rounded-md border bg-popover p-1 text-popover-foreground shadow-md'
                  >
                    {suggestions.map((field, index) => (
                      <li
                        key={field.id}
                        id={`suggestion-${field.id}`}
                        role='option'
                        aria-selected={index === activeSuggestion}
                        ref={(node) => {
                          if (index === activeSuggestion)
                            node?.scrollIntoView({ block: 'nearest' });
                        }}
                        // Keep focus in the textarea so blur doesn't close it.
                        onMouseDown={(e) => e.preventDefault()}
                        onMouseMove={() => setActiveSuggestion(index)}
                        onClick={() => insertSuggestion(field)}
                        className={cn(
                          'cursor-pointer wrap-break-word rounded-sm px-2 py-2 text-sm',
                          index === activeSuggestion &&
                            'bg-accent text-accent-foreground'
                        )}
                      >
                        {field.label}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <p id='message-hint' className='text-sm text-muted-foreground'>
                Type @ to insert an answer from the form.
              </p>
              <p role='status' className='sr-only'>
                {showSuggestions &&
                  `${suggestions.length} matching ${suggestions.length === 1 ? 'field' : 'fields'}. Use the arrow keys and press Enter to insert.`}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Conditions</CardTitle>
            <CardDescription>
              Optional rules for this automation.
            </CardDescription>
          </CardHeader>
          <CardContent
            id='conditions'
            tabIndex={-1}
            className='space-y-4 focus:outline-hidden'
          >
            {conditions.map((condition, index) => (
              <div
                key={index}
                role='group'
                aria-label={`Condition ${index + 1}`}
                className='grid gap-2 rounded-lg border p-3 sm:grid-cols-[1fr_1fr_1fr_auto] sm:border-0 sm:p-0'
              >
                <Select
                  onValueChange={(value) =>
                    updateCondition(index, 'field', value)
                  }
                  value={condition.field}
                >
                  <SelectTrigger aria-label='Field'>
                    <SelectValue placeholder='Choose a field' />
                  </SelectTrigger>
                  <SelectContent>
                    {availableFields.map((field) => (
                      <SelectItem key={field.id} value={field.id}>
                        {field.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select
                  onValueChange={(value) =>
                    updateCondition(index, 'operator', value)
                  }
                  value={condition.operator}
                >
                  <SelectTrigger aria-label='Comparison'>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {OPERATORS.map(({ value, label }) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Input
                  value={condition.value}
                  onChange={(e) =>
                    updateCondition(index, 'value', e.target.value)
                  }
                  placeholder='Value'
                  aria-label='Value'
                />
                <Button
                  type='button'
                  variant='ghost'
                  size='icon'
                  className='justify-self-end text-muted-foreground hover:text-destructive'
                  aria-label={`Remove condition ${index + 1}`}
                  onClick={() => {
                    clearError('conditions');
                    setConditions((prev) => prev.filter((_, i) => i !== index));
                  }}
                >
                  <Trash2 aria-hidden='true' />
                </Button>
              </div>
            ))}
            <FieldError id='conditions-error' message={errors.conditions} />
            <Button
              type='button'
              variant='outline'
              disabled={availableFields.length === 0}
              onClick={() =>
                setConditions((prev) => [
                  ...prev,
                  { field: '', operator: 'equals', value: '' },
                ])
              }
            >
              <Plus aria-hidden='true' />
              Add condition
            </Button>
            {!selectedCampaign && (
              <p className='text-sm text-muted-foreground'>
                Choose a form section first.
              </p>
            )}
          </CardContent>
        </Card>

        <div className='flex flex-col-reverse gap-2 sm:flex-row sm:justify-end'>
          <Button variant='outline' asChild>
            <Link href='/automation'>Cancel</Link>
          </Button>
          <Button type='submit' disabled={saving}>
            {saving && <Loader2 className='animate-spin' aria-hidden='true' />}
            {saving ? 'Saving...' : 'Save automation'}
          </Button>
        </div>
      </form>
    </PageShell>
  );
}

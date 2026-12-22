'use client';

import { use, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ChevronLeft,
  CircleAlert,
  Eye,
  Loader2,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  getFeedbackFormById,
  updateFeedbackFormFields,
  updateFeedbackTheme,
} from '@/actions/feedback.action';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { EmptyState } from '@/components/empty-state';
import FormPreview, {
  DynamicField,
  type PreviewView,
} from '@/components/Feedback/preview-dialog';
import {
  ThemeEditor,
  type ThemeData,
} from '@/components/Feedback/theme-editor';
import { CodeSnippet } from '@/components/Home/code-snippet';
import { PageShell } from '@/components/page-header';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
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
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

const FIELD_TYPES = [
  { value: 'TEXT', label: 'Short text' },
  { value: 'TEXTAREA', label: 'Long text' },
  { value: 'EMAIL', label: 'Email' },
  { value: 'RATING', label: 'Rating' },
  { value: 'IMAGE', label: 'Image' },
  { value: 'URL', label: 'Link' },
] as const;

type FieldType = (typeof FIELD_TYPES)[number]['value'];

interface FormFieldData {
  id: string;
  label: string;
  type: FieldType;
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

interface PageProps {
  params: Promise<{ feedbackId: string }>;
  searchParams: Promise<{ code?: string | string[] }>;
}

const DEFAULT_THEME: ThemeData = {
  primaryColor: '#0000FF',
  secondaryColor: '#FFFFFF',
  borderRadius: '8px',
};
const isFieldType = (type: string): type is FieldType =>
  FIELD_TYPES.some(({ value }) => value === type);

const toPayload = (sections: SectionData[]) =>
  sections.map((section) => ({
    id: section.id,
    title: section.title,
    description: section.description,
    enabled: section.enabled,
    type: section.type,
    fields: section.formFields.map((field) => ({
      id: field.id,
      label: field.label,
      url: field.url || '',
      placeholder: field.placeholder,
      type: field.type,
      required: true,
    })),
  }));

const serialize = (sections: SectionData[]) =>
  JSON.stringify(toPayload(sections));

/** Swaps "new-" ids for the ones the server stored the records under. */
const applyNewIds = (sections: SectionData[], newIds: Record<string, string>) =>
  sections.map((section) => ({
    ...section,
    id: newIds[section.id] ?? section.id,
    formFields: section.formFields.map((field) => ({
      ...field,
      id: newIds[field.id] ?? field.id,
    })),
  }));

const getFieldErrors = (field: FormFieldData) => ({
  label: field.label.trim() ? undefined : 'Enter a label.',
  url: field.type === 'URL' && !field.url?.trim() ? 'Enter a link.' : undefined,
});

/** Visitors never see a section that is switched off, so it can be unfinished. */
const hasFieldErrors = (section: SectionData) =>
  section.enabled &&
  section.formFields.some((field) => {
    const { label, url } = getFieldErrors(field);
    return Boolean(label || url);
  });

const errorTextClass = 'text-sm text-destructive dark:text-red-400';

function FieldEditor({
  field,
  index,
  canDelete,
  showErrors,
  onChange,
  onDelete,
}: {
  field: FormFieldData;
  index: number;
  canDelete: boolean;
  showErrors: boolean;
  onChange: (updates: Partial<FormFieldData>) => void;
  onDelete: () => void;
}) {
  const errors: Partial<ReturnType<typeof getFieldErrors>> = showErrors
    ? getFieldErrors(field)
    : {};
  const id = `field-${field.id}`;

  return (
    <div
      role='group'
      aria-label={`Field ${index + 1}`}
      className='space-y-4 rounded-lg border p-4'
    >
      <div className='flex h-9 items-center justify-between'>
        <p className='text-sm font-medium'>Field {index + 1}</p>
        {canDelete && (
          <Button
            variant='ghost'
            size='icon'
            className='text-muted-foreground hover:text-destructive'
            aria-label={`Delete field ${index + 1}: ${field.label}`}
            onClick={onDelete}
          >
            <Trash2 aria-hidden='true' />
          </Button>
        )}
      </div>

      <div className='grid gap-4 sm:grid-cols-2'>
        <div className='space-y-2'>
          <Label htmlFor={`${id}-type`}>Type</Label>
          <Select
            value={field.type}
            onValueChange={(type: FieldType) => onChange({ type })}
          >
            <SelectTrigger id={`${id}-type`}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {FIELD_TYPES.map(({ value, label }) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className='space-y-2'>
          <Label htmlFor={`${id}-label`}>Label</Label>
          <Input
            id={`${id}-label`}
            value={field.label}
            onChange={(e) => onChange({ label: e.target.value })}
            aria-invalid={Boolean(errors.label)}
            aria-describedby={errors.label ? `${id}-label-error` : undefined}
          />
          {errors.label && (
            <p id={`${id}-label-error`} className={errorTextClass}>
              {errors.label}
            </p>
          )}
        </div>
      </div>

      {field.type === 'URL' ? (
        <div className='space-y-2'>
          <Label htmlFor={`${id}-url`}>Link</Label>
          <Input
            id={`${id}-url`}
            type='url'
            value={field.url ?? ''}
            onChange={(e) => onChange({ url: e.target.value })}
            placeholder='https://example.com/contact'
            aria-invalid={Boolean(errors.url)}
            aria-describedby={errors.url ? `${id}-url-error` : undefined}
          />
          {errors.url && (
            <p id={`${id}-url-error`} className={errorTextClass}>
              {errors.url}
            </p>
          )}
        </div>
      ) : (
        <>
          <div className='space-y-2'>
            <Label htmlFor={`${id}-placeholder`}>Placeholder</Label>
            <Input
              id={`${id}-placeholder`}
              value={field.placeholder ?? ''}
              onChange={(e) => onChange({ placeholder: e.target.value })}
            />
          </div>
          <div className='space-y-3 rounded-lg bg-muted/50 p-4 lg:hidden'>
            <p className='text-xs text-muted-foreground'>Preview</p>
            <DynamicField field={field} />
          </div>
        </>
      )}
    </div>
  );
}

function EditorSkeleton() {
  return (
    <div role='status' aria-label='Loading form'>
      <div className='border-b'>
        <div className='mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8'>
          <div className='flex items-center gap-3'>
            <Skeleton className='size-9' />
            <Skeleton className='h-5 w-40' />
          </div>
          <Skeleton className='h-9 w-24' />
        </div>
      </div>
      <PageShell>
        <div className='grid gap-8 lg:grid-cols-2'>
          <div className='space-y-4'>
            <Skeleton className='h-9 w-full max-w-sm' />
            {[0, 1, 2, 3].map((item) => (
              <Skeleton key={item} className='h-20 w-full rounded-xl' />
            ))}
          </div>
          <Skeleton className='hidden h-96 w-full rounded-xl lg:block' />
        </div>
      </PageShell>
    </div>
  );
}

export default function FeedBackForm({ params, searchParams }: PageProps) {
  const { feedbackId } = use(params);
  const { code } = use(searchParams);

  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>(
    'loading'
  );
  const [title, setTitle] = useState('');
  const [sections, setSections] = useState<SectionData[]>([]);
  const [publishedSnapshot, setPublishedSnapshot] = useState('');
  const [theme, setTheme] = useState<ThemeData>(DEFAULT_THEME);
  const [savedTheme, setSavedTheme] = useState<ThemeData>(DEFAULT_THEME);

  const [publishing, setPublishing] = useState(false);
  // How many answers the pending publish would delete. Kept while the dialog
  // closes, so its text does not change on the way out.
  const [answersAtRisk, setAnswersAtRisk] = useState(0);
  const [confirmPublishOpen, setConfirmPublishOpen] = useState(false);
  const [savingTheme, setSavingTheme] = useState(false);
  const [showErrors, setShowErrors] = useState(false);

  const [activeTab, setActiveTab] = useState(
    code === 'true' ? 'code' : 'edit'
  );
  const [activeSectionId, setActiveSectionId] = useState('');
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewView, setPreviewView] = useState<PreviewView>('menu');
  const [highlightIcon, setHighlightIcon] = useState(false);

  const hasUnpublishedChanges =
    status === 'ready' && serialize(sections) !== publishedSnapshot;
  const hasUnsavedTheme =
    theme.primaryColor !== savedTheme.primaryColor ||
    theme.secondaryColor !== savedTheme.secondaryColor ||
    theme.borderRadius !== savedTheme.borderRadius;
  const hasPendingChanges = hasUnpublishedChanges || hasUnsavedTheme;

  const loadForm = useCallback(async () => {
    setStatus('loading');
    try {
      const data = await getFeedbackFormById(feedbackId);
      const loadedSections = (data.sections as unknown as SectionData[]).map(
        (section) => ({
          ...section,
          formFields: section.formFields
            .filter((field) => isFieldType(field.type))
            .map((field) => ({
              ...field,
              placeholder:
                field.type === 'URL' ? undefined : field.placeholder || '',
              url: field.type === 'URL' ? field.url || '' : undefined,
            })),
        })
      );
      const loadedTheme: ThemeData = data.theme
        ? {
            primaryColor: data.theme.primaryColor,
            secondaryColor: data.theme.secondaryColor,
            borderRadius: data.theme.borderRadius,
          }
        : DEFAULT_THEME;

      setTitle((data as unknown as { title: string }).title);
      setSections(loadedSections);
      setPublishedSnapshot(serialize(loadedSections));
      setTheme(loadedTheme);
      setSavedTheme(loadedTheme);
      setStatus('ready');
    } catch (error) {
      console.error('Error fetching feedback form:', error);
      setStatus('failed');
    }
  }, [feedbackId]);

  useEffect(() => {
    loadForm();
  }, [loadForm]);

  useEffect(() => {
    if (!hasPendingChanges) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [hasPendingChanges]);

  const updateSection = (
    sectionId: string,
    update: (section: SectionData) => SectionData
  ) =>
    setSections((prev) =>
      prev.map((section) =>
        section.id === sectionId ? update(section) : section
      )
    );

  const addField = (sectionId: string) =>
    updateSection(sectionId, (section) => ({
      ...section,
      formFields: [
        ...section.formFields,
        {
          // Only a local key. The server assigns the real id on publish.
          id: `new-${Date.now()}-${section.formFields.length}`,
          type: 'TEXT',
          label: 'New field',
          placeholder: 'Enter text here',
          required: false,
        },
      ],
    }));

  const updateField = (
    sectionId: string,
    fieldId: string,
    updates: Partial<FormFieldData>
  ) =>
    updateSection(sectionId, (section) => ({
      ...section,
      formFields: section.formFields.map((field) =>
        field.id === fieldId ? { ...field, ...updates } : field
      ),
    }));

  const deleteField = (sectionId: string, fieldId: string) =>
    updateSection(sectionId, (section) => ({
      ...section,
      formFields: section.formFields.filter((field) => field.id !== fieldId),
    }));

  const handlePublish = async () => {
    const invalidSection = sections.find(hasFieldErrors);
    if (invalidSection) {
      setShowErrors(true);
      setActiveTab('edit');
      setActiveSectionId(invalidSection.id);
      toast({
        title: `Check "${invalidSection.title}"`,
        description:
          'Fill in the missing labels or links, or switch this section off.',
        variant: 'destructive',
      });
      return;
    }

    setShowErrors(false);
    await publish();
  };

  const publish = async (deleteAnswers = false) => {
    setPublishing(true);
    try {
      const result = await updateFeedbackFormFields(
        feedbackId,
        toPayload(sections),
        deleteAnswers
      );
      if (result.status === 'needs-confirmation') {
        setAnswersAtRisk(result.answers);
        setConfirmPublishOpen(true);
        return;
      }
      // Edits made while publishing stay, and still count as unpublished.
      setSections((prev) => applyNewIds(prev, result.newIds));
      setPublishedSnapshot(serialize(applyNewIds(sections, result.newIds)));
      toast({
        title: 'Form published',
        description: 'Visitors now see the latest version.',
      });
      // Publishing means everything on screen goes live, colors included.
      if (hasUnsavedTheme) await saveTheme(theme);
    } catch (error) {
      console.error('Error updating form fields:', error);
      toast({
        title: "Couldn't publish the form",
        description:
          'Your changes are still here. Try again. If you edited this form in another tab, reload the page first.',
        variant: 'destructive',
      });
    } finally {
      setPublishing(false);
    }
  };

  const saveTheme = async (nextTheme: ThemeData) => {
    setSavingTheme(true);
    try {
      await updateFeedbackTheme(feedbackId, nextTheme);
      setTheme(nextTheme);
      setSavedTheme(nextTheme);
      toast({ title: 'Theme saved' });
      return true;
    } catch (error) {
      console.error('Error updating theme:', error);
      toast({
        title: "Couldn't save the theme",
        description: 'Check your connection and try again.',
        variant: 'destructive',
      });
      return false;
    } finally {
      setSavingTheme(false);
    }
  };

  if (status === 'loading') return <EditorSkeleton />;

  if (status === 'failed') {
    return (
      <PageShell>
        <EmptyState
          icon={CircleAlert}
          title="Couldn't open this form"
          description='It may have been deleted, or the connection dropped.'
        >
          <div className='flex flex-wrap justify-center gap-2'>
            <Button variant='outline' asChild>
              <Link href='/feedback'>Back to forms</Link>
            </Button>
            <Button onClick={loadForm}>Try again</Button>
          </div>
        </EmptyState>
      </PageShell>
    );
  }

  const showInPreview = (view: PreviewView, highlight = false) => {
    setPreviewView(view);
    setHighlightIcon(highlight);
  };

  // A form with a Submit button, so the button color has somewhere to show.
  const showFormInPreview = () => {
    const openForm = sections.find(({ id }) => id === previewView);
    // The shortest one, so the button is close to the top.
    const [shortestForm] = sections
      .filter(
        ({ enabled, formFields }) =>
          enabled && formFields.some(({ type }) => type !== 'URL')
      )
      .sort((a, b) => a.formFields.length - b.formFields.length);
    showInPreview((openForm ?? shortestForm)?.id ?? 'menu');
  };

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    if (tab === 'theme') showFormInPreview();
    if (tab === 'code') showInPreview('menu');
    if (tab === 'edit') showInPreview(activeSectionId || 'menu');
  };

  const preview = (className: string) => (
    <FormPreview
      sections={sections}
      selectedPrimaryColor={theme.primaryColor}
      selectedSecondaryColor={theme.secondaryColor}
      selectedBorderRadius={theme.borderRadius}
      view={previewView}
      onViewChange={showInPreview}
      highlightIcon={highlightIcon}
      showSubmit={activeTab === 'theme'}
      className={className}
    />
  );

  const embedCode = `<feed-spark-widget
  project-id="${feedbackId}"
></feed-spark-widget>

<script
  src="https://feed-spark-widget.vercel.app/widget.umd.js"
></script>`;

  return (
    <>
      <div className='sticky top-14 z-10 border-b bg-background'>
        <div className='mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8'>
          <div className='flex min-w-0 items-center gap-2'>
            <Button
              variant='ghost'
              size='icon'
              className='-ml-2 shrink-0'
              asChild
            >
              <Link href='/feedback' aria-label='Back to forms'>
                <ChevronLeft aria-hidden='true' />
              </Link>
            </Button>
            <div className='min-w-0'>
              <h1 className='truncate font-semibold' title={title}>
                {title || 'Edit form'}
              </h1>
              <p
                role='status'
                className='truncate text-xs text-muted-foreground'
              >
                {hasUnpublishedChanges
                  ? 'Unpublished changes'
                  : hasUnsavedTheme
                    ? 'Unsaved theme changes'
                    : 'All changes published'}
              </p>
            </div>
          </div>
          <div className='flex shrink-0 items-center gap-2'>
            <Button
              variant='outline'
              className='px-3 lg:hidden'
              onClick={() => setPreviewOpen(true)}
            >
              <Eye aria-hidden='true' />
              <span className='sr-only sm:not-sr-only'>Preview</span>
            </Button>
            <Button onClick={handlePublish} disabled={publishing}>
              {publishing && (
                <Loader2 className='animate-spin' aria-hidden='true' />
              )}
              {publishing ? 'Publishing...' : 'Publish'}
            </Button>
          </div>
        </div>
      </div>

      <PageShell>
        <div className='grid gap-8 lg:grid-cols-2'>
          <Tabs
            value={activeTab}
            onValueChange={handleTabChange}
            className='min-w-0'
          >
            <TabsList className='grid w-full max-w-sm grid-cols-3'>
              <TabsTrigger value='edit'>Edit</TabsTrigger>
              <TabsTrigger value='theme'>Theme</TabsTrigger>
              <TabsTrigger value='code'>Code</TabsTrigger>
            </TabsList>

            <TabsContent value='edit' className='mt-6'>
              <Accordion
                type='single'
                collapsible
                className='space-y-4'
                value={activeSectionId}
                onValueChange={(sectionId) => {
                  setActiveSectionId(sectionId);
                  showInPreview(sectionId || 'menu');
                }}
              >
                {sections.map((section) => {
                  const hasError = showErrors && hasFieldErrors(section);
                  return (
                    <AccordionItem
                      key={section.id}
                      value={section.id}
                      className='border-0'
                    >
                      <Card className={cn(hasError && 'border-destructive')}>
                        <div className='flex items-center gap-4 pl-4 sm:pl-5'>
                          <Switch
                            checked={section.enabled}
                            onCheckedChange={(enabled) =>
                              updateSection(section.id, (prev) => ({
                                ...prev,
                                enabled,
                              }))
                            }
                            aria-label={`Show "${section.title}" in the form`}
                          />
                          <div className='min-w-0 flex-1'>
                            <AccordionTrigger className='gap-4 rounded-r-xl pr-4 hover:no-underline focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring sm:pr-5'>
                              <span
                                className={cn(
                                  'min-w-0 space-y-1',
                                  !section.enabled && 'text-muted-foreground'
                                )}
                              >
                                <span className='block wrap-break-word text-base font-semibold'>
                                  {section.title}
                                </span>
                                <span className='block wrap-break-word font-normal text-muted-foreground'>
                                  {section.description}
                                </span>
                                {hasError && (
                                  <span className={cn('block', errorTextClass)}>
                                    Some fields need attention.
                                  </span>
                                )}
                              </span>
                            </AccordionTrigger>
                          </div>
                        </div>
                        <AccordionContent className='space-y-4 border-t p-4 pt-4 sm:p-5'>
                          {section.formFields.map((field, index) => (
                            <FieldEditor
                              key={field.id}
                              field={field}
                              index={index}
                              // A section always keeps at least one field.
                              canDelete={section.formFields.length > 1}
                              showErrors={showErrors && section.enabled}
                              onChange={(updates) =>
                                updateField(section.id, field.id, updates)
                              }
                              onDelete={() => deleteField(section.id, field.id)}
                            />
                          ))}
                          <Button
                            className='w-full'
                            variant='outline'
                            onClick={() => addField(section.id)}
                          >
                            <Plus aria-hidden='true' />
                            Add field
                          </Button>
                        </AccordionContent>
                      </Card>
                    </AccordionItem>
                  );
                })}
              </Accordion>
            </TabsContent>

            <TabsContent value='theme' className='mt-6'>
              <ThemeEditor
                theme={theme}
                changed={hasUnsavedTheme}
                saving={savingTheme}
                onPrimaryChange={(primaryColor) => {
                  setTheme((prev) => ({ ...prev, primaryColor }));
                  showFormInPreview();
                }}
                onSecondaryChange={(secondaryColor) => {
                  setTheme((prev) => ({ ...prev, secondaryColor }));
                  showInPreview('menu', true);
                }}
                onRadiusChange={(borderRadius) => {
                  setTheme((prev) => ({ ...prev, borderRadius }));
                  if (previewView === 'closed') showInPreview('menu');
                }}
                onDiscard={() => setTheme(savedTheme)}
                onSave={() => saveTheme(theme)}
              />
            </TabsContent>

            <TabsContent value='code' className='mt-6'>
              <Card className='p-5 sm:p-6'>
                <h2 className='font-medium'>Add the form to your site</h2>
                <p className='mb-5 mt-1 max-w-prose text-pretty text-sm text-muted-foreground'>
                  Paste this before the closing body tag on every page where the
                  form should appear.
                </p>
                <CodeSnippet code={embedCode} />
              </Card>
            </TabsContent>
          </Tabs>

          <div className='hidden lg:block'>
            <section aria-label='Form preview' className='sticky top-36'>
              {preview('h-[min(42rem,calc(100svh-10.5rem))]')}
            </section>
          </div>
        </div>
      </PageShell>

      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent className='max-h-[85svh] max-w-md overflow-y-auto p-4 sm:p-6'>
          <DialogHeader>
            <DialogTitle>Preview</DialogTitle>
            <DialogDescription>
              Tap a section to see its form.
            </DialogDescription>
          </DialogHeader>
          {preview('h-[60svh]')}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={confirmPublishOpen}
        onOpenChange={setConfirmPublishOpen}
        title={`Delete ${answersAtRisk} collected ${answersAtRisk === 1 ? 'answer' : 'answers'}?`}
        description='You removed fields that people have already answered. Publishing permanently deletes the answers to those fields. Answers to every other field are kept. To save a copy first, export your responses from Insight.'
        confirmLabel='Delete answers and publish'
        onConfirm={() => publish(true)}
      />
    </>
  );
}

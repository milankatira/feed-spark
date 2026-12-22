'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  Code,
  MessageSquare,
  MoreVertical,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { deleteFeedback, getFeedbackByUser } from '@/actions/feedback.action';
import FeedbackDialog from '@/components/Feedback/feedback-dialog';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { EmptyState } from '@/components/empty-state';
import { PageHeader, PageShell } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';

type FeedbackForm = Awaited<ReturnType<typeof getFeedbackByUser>>[number];

const GRID = 'grid gap-4 sm:grid-cols-2 xl:grid-cols-3';

const formatSubmissions = (count: number) =>
  `${count.toLocaleString()} ${count === 1 ? 'submission' : 'submissions'}`;

export default function FeedbackPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [forms, setForms] = useState<FeedbackForm[]>([]);
  const [status, setStatus] = useState<'loading' | 'error' | 'ready'>(
    'loading'
  );
  const [searchTerm, setSearchTerm] = useState('');
  const [formToDelete, setFormToDelete] = useState<FeedbackForm | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const loadForms = useCallback(async () => {
    setStatus('loading');
    try {
      setForms(await getFeedbackByUser());
      setStatus('ready');
    } catch (error) {
      console.error('Error fetching feedbacks:', error);
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    loadForms();
  }, [loadForms]);

  const query = searchTerm.trim().toLowerCase();
  const visibleForms = forms.filter((form) =>
    form.title.toLowerCase().includes(query)
  );

  const handleDelete = async () => {
    if (!formToDelete) return;
    try {
      await deleteFeedback(formToDelete.id);
      setForms((current) =>
        current.filter((form) => form.id !== formToDelete.id)
      );
      toast({ title: 'Form deleted', description: formToDelete.title });
    } catch (error) {
      console.error('Error deleting feedback:', error);
      toast({
        title: 'Could not delete the form',
        description: 'Nothing was removed. Please try again.',
        variant: 'destructive',
      });
    }
  };

  const createButton = (
    <FeedbackDialog onSuccess={(data) => router.push(`/feedback/${data.id}`)}>
      <Button>
        <Plus aria-hidden='true' />
        Create form
      </Button>
    </FeedbackDialog>
  );

  const isEmpty = status === 'ready' && forms.length === 0;

  return (
    <PageShell>
      <PageHeader
        title='Feedback forms'
        description='Edit a form, copy its code or check how many responses it has.'
      >
        {!isEmpty && createButton}
      </PageHeader>

      {status === 'loading' && (
        <div role='status'>
          <span className='sr-only'>Loading forms</span>
          <Skeleton className='mb-6 h-9 max-w-sm' />
          <div className={GRID}>
            {[0, 1, 2, 3, 4, 5].map((item) => (
              <Skeleton key={item} className='h-36 rounded-xl' />
            ))}
          </div>
        </div>
      )}

      {status === 'error' && (
        <EmptyState
          icon={AlertCircle}
          title='Could not load your forms'
          description='Check your connection and try again.'
        >
          <Button variant='outline' onClick={loadForms}>
            Try again
          </Button>
        </EmptyState>
      )}

      {isEmpty && (
        <EmptyState
          icon={MessageSquare}
          title='No forms yet'
          description='Create your first form to start collecting feedback on your site.'
        >
          {createButton}
        </EmptyState>
      )}

      {status === 'ready' && forms.length > 0 && (
        <div className='space-y-6'>
          <div className='relative max-w-sm'>
            <Label htmlFor='form-search' className='sr-only'>
              Search forms by title
            </Label>
            <Search
              className='pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground'
              aria-hidden='true'
            />
            <Input
              id='form-search'
              type='search'
              placeholder='Search by title'
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className='pl-9'
            />
          </div>

          <p role='status' className='sr-only'>
            {query &&
              `${visibleForms.length} ${visibleForms.length === 1 ? 'form' : 'forms'} found`}
          </p>

          {visibleForms.length === 0 ? (
            <EmptyState
              icon={Search}
              title='No matching forms'
              description={`No form title contains "${searchTerm.trim()}".`}
            >
              <Button variant='outline' onClick={() => setSearchTerm('')}>
                Clear search
              </Button>
            </EmptyState>
          ) : (
            <ul className={GRID}>
              {visibleForms.map((form) => (
                <li key={form.id} className='min-w-0'>
                  <Card className='relative flex h-full flex-col p-5 transition-colors focus-within:border-ring hover:border-foreground/25'>
                    <div className='flex items-start gap-2'>
                      <h2 className='min-w-0 flex-1 wrap-break-word font-medium leading-snug'>
                        {/* The link covers the card. The menu sits above it. */}
                        <Link
                          href={`/feedback/${form.id}`}
                          className='outline-hidden after:absolute after:inset-0 after:rounded-2xl focus-visible:after:ring-2 focus-visible:after:ring-ring'
                        >
                          {form.title}
                        </Link>
                      </h2>
                      <DropdownMenu modal={false}>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant='ghost'
                            size='icon'
                            aria-label={`Actions for ${form.title}`}
                            className='relative z-10 -mr-2 -mt-2 shrink-0 text-muted-foreground'
                          >
                            <MoreVertical aria-hidden='true' />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align='end'>
                          <DropdownMenuItem asChild>
                            <Link href={`/feedback/${form.id}`}>
                              <Pencil aria-hidden='true' />
                              Edit form
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem asChild>
                            <Link href={`/feedback/${form.id}?code=true`}>
                              <Code aria-hidden='true' />
                              View code
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            className='text-destructive focus:text-destructive dark:text-red-400 dark:focus:text-red-400'
                            onSelect={() => {
                              setFormToDelete(form);
                              setConfirmOpen(true);
                            }}
                          >
                            <Trash2 aria-hidden='true' />
                            Delete form
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                    <p className='mb-5 mt-1 line-clamp-2 wrap-break-word text-sm text-muted-foreground'>
                      {form.description}
                    </p>
                    <p className='mt-auto text-sm tabular-nums'>
                      {formatSubmissions(form._count.Submission)}
                    </p>
                  </Card>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title={`Delete "${formToDelete?.title ?? 'this form'}"?`}
        description={`This permanently deletes the form and its ${formatSubmissions(formToDelete?._count.Submission ?? 0)}. You cannot undo this.`}
        confirmLabel='Delete form'
        onConfirm={handleDelete}
      />
    </PageShell>
  );
}

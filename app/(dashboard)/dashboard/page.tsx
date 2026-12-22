'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AlertCircle, Globe, Loader2, Plus, Trash2 } from 'lucide-react';
import {
  fetchAuthorizedOrigins,
  addAuthorizedOrigin,
  deleteAuthorizedOrigin,
} from '@/actions/dashboard.action';
import { syncUserInDb } from '@/actions/auth.action';
import FeedbackDialog from '@/components/Feedback/feedback-dialog';
import { ConfirmDialog } from '@/components/confirm-dialog';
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
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';

type Origin = Awaited<ReturnType<typeof fetchAuthorizedOrigins>>[number];

/** Returns the scheme, host and port of a web address, or null if invalid. */
const parseOrigin = (value: string) => {
  try {
    const url = new URL(value.trim());
    return ['http:', 'https:'].includes(url.protocol) ? url.origin : null;
  } catch {
    return null;
  }
};

export default function DashboardPage() {
  const { toast } = useToast();
  const router = useRouter();
  const [origins, setOrigins] = useState<Origin[]>([]);
  const [status, setStatus] = useState<'loading' | 'error' | 'ready'>(
    'loading'
  );
  const [newOrigin, setNewOrigin] = useState('');
  const [error, setError] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [originToDelete, setOriginToDelete] = useState<Origin | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const loadOrigins = useCallback(async () => {
    setStatus('loading');
    try {
      // A new account has no database user until this finishes.
      await syncUserInDb();
      setOrigins(await fetchAuthorizedOrigins());
      setStatus('ready');
    } catch (err) {
      console.error('Error loading origins:', err);
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    loadOrigins();
  }, [loadOrigins]);

  const handleAddOrigin = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isAdding) return;

    const origin = parseOrigin(newOrigin);
    if (!origin) {
      setError('Enter a full address that starts with https:// or http://.');
      return;
    }
    if (origins.some((item) => item.origin === origin)) {
      setError(`${origin} is already in your list.`);
      return;
    }

    setError('');
    setIsAdding(true);
    try {
      const entry = await addAuthorizedOrigin(origin);
      setOrigins((current) => [...current, entry]);
      setNewOrigin('');
      toast({ title: 'Origin added', description: origin });
    } catch (err) {
      console.error('Error adding origin:', err);
      setError('Could not add this origin. Please try again.');
    } finally {
      setIsAdding(false);
    }
  };

  const handleDeleteOrigin = async () => {
    if (!originToDelete) return;
    try {
      await deleteAuthorizedOrigin(originToDelete.id);
      setOrigins((current) =>
        current.filter((item) => item.id !== originToDelete.id)
      );
      toast({ title: 'Origin removed', description: originToDelete.origin });
    } catch (err) {
      console.error('Error deleting origin:', err);
      toast({
        title: 'Could not remove the origin',
        description: 'It is still in your list. Please try again.',
        variant: 'destructive',
      });
    }
  };

  return (
    <PageShell>
      <PageHeader
        title='Dashboard'
        description='Create a feedback form, then list the sites where you will use it.'
      >
        <FeedbackDialog
          onSuccess={(data) => router.push(`/feedback/${data.id}`)}
        >
          <Button>
            <Plus aria-hidden='true' />
            Create form
          </Button>
        </FeedbackDialog>
      </PageHeader>

      <Card>
        <CardHeader>
          <CardTitle>
            <h2>Authorized origins</h2>
          </CardTitle>
          <CardDescription className='max-w-prose text-pretty'>
            An origin is the first part of a site&apos;s address, such as
            https://example.com.
          </CardDescription>
        </CardHeader>
        <CardContent className='space-y-6'>
          <form onSubmit={handleAddOrigin} noValidate className='space-y-2'>
            <Label htmlFor='new-origin'>Site address</Label>
            <div className='flex flex-col gap-2 sm:flex-row'>
              <Input
                id='new-origin'
                type='url'
                inputMode='url'
                autoComplete='url'
                placeholder='https://example.com'
                value={newOrigin}
                onChange={(e) => {
                  setNewOrigin(e.target.value);
                  setError('');
                }}
                disabled={status !== 'ready'}
                aria-invalid={!!error}
                aria-describedby={error ? 'new-origin-error' : undefined}
                className='sm:max-w-md'
              />
              <Button
                type='submit'
                variant='outline'
                disabled={isAdding || status !== 'ready'}
              >
                {isAdding ? (
                  <Loader2 className='animate-spin' aria-hidden='true' />
                ) : (
                  <Plus aria-hidden='true' />
                )}
                {isAdding ? 'Adding…' : 'Add origin'}
              </Button>
            </div>
            {error && (
              <p
                id='new-origin-error'
                role='alert'
                className='wrap-break-word text-sm text-destructive dark:text-red-400'
              >
                {error}
              </p>
            )}
          </form>

          {status === 'loading' && (
            <div role='status' className='space-y-2'>
              <span className='sr-only'>Loading origins</span>
              {[0, 1, 2].map((item) => (
                <Skeleton key={item} className='h-[54px] rounded-lg' />
              ))}
            </div>
          )}

          {status === 'error' && (
            <EmptyState
              icon={AlertCircle}
              title='Could not load your origins'
              description='Check your connection and try again.'
            >
              <Button variant='outline' onClick={loadOrigins}>
                Try again
              </Button>
            </EmptyState>
          )}

          {status === 'ready' && origins.length === 0 && (
            <EmptyState
              icon={Globe}
              title='No origins yet'
              description='Add the address of the first site where you will show a form.'
            />
          )}

          {status === 'ready' && origins.length > 0 && (
            <ul className='divide-y rounded-lg border'>
              {origins.map((origin) => (
                <li
                  key={origin.id}
                  className='flex items-center gap-3 py-2 pl-4 pr-2'
                >
                  <Globe
                    className='size-4 shrink-0 text-muted-foreground'
                    aria-hidden='true'
                  />
                  <span
                    className='min-w-0 flex-1 truncate text-sm font-medium'
                    title={origin.origin}
                  >
                    {origin.origin}
                  </span>
                  <Button
                    variant='ghost'
                    size='icon'
                    aria-label={`Remove ${origin.origin}`}
                    className='shrink-0 text-muted-foreground'
                    onClick={() => {
                      setOriginToDelete(origin);
                      setConfirmOpen(true);
                    }}
                  >
                    <Trash2 aria-hidden='true' />
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title='Remove this origin?'
        description={`${originToDelete?.origin ?? 'This origin'} will be removed from your list. You can add it again later.`}
        confirmLabel='Remove origin'
        onConfirm={handleDeleteOrigin}
      />
    </PageShell>
  );
}

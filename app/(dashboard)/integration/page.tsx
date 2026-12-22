'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Mail,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  addEmailConnection,
  findConnectionByUserId,
  removeEmailConnection,
} from '@/actions/connection.action';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { EmptyState } from '@/components/empty-state';
import { DiscordIcon } from '@/components/icons/DiscordIcon';
import { GmailIcon } from '@/components/icons/GmailIcon';
import { SlackIcon } from '@/components/icons/SlackIcon';
import { PageHeader, PageShell } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface EmailConnection {
  id: string;
  email: string;
}

interface Connections {
  discord: boolean;
  slack: boolean;
  emails: EmailConnection[];
}

function ConnectedStatus({ label }: { label: string }) {
  return (
    <span className='inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700 dark:text-emerald-400'>
      <CheckCircle2 className='size-4' aria-hidden='true' />
      {label}
    </span>
  );
}

function IntegrationRow({
  icon,
  name,
  description,
  children,
}: {
  icon: React.ReactNode;
  name: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <li className='flex flex-col gap-4 py-5 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between'>
      <div className='flex min-w-0 items-center gap-4'>
        <div className='flex size-11 shrink-0 items-center justify-center rounded-lg border bg-background'>
          {icon}
        </div>
        <div className='min-w-0'>
          <h3 className='font-medium'>{name}</h3>
          <p className='text-pretty text-sm text-muted-foreground'>
            {description}
          </p>
        </div>
      </div>
      <div className='flex shrink-0 flex-wrap items-center gap-3'>
        {children}
      </div>
    </li>
  );
}

function AddEmailDialog({
  existing,
  onAdded,
}: {
  existing: EmailConnection[];
  onAdded: (email: EmailConnection) => void;
}) {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleOpenChange = (next: boolean) => {
    if (saving) return;
    setOpen(next);
    if (!next) {
      setValue('');
      setError(null);
    }
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (saving) return;

    const email = value.trim();
    if (!EMAIL_PATTERN.test(email)) {
      setError('Enter an email address like name@example.com.');
      return;
    }
    if (
      existing.some((item) => item.email.toLowerCase() === email.toLowerCase())
    ) {
      setError('This email address is already on your list.');
      return;
    }

    setSaving(true);
    setError(null);
    try {
      const result = await addEmailConnection(email);
      onAdded({ id: result.id, email: result.email ?? email });
      setOpen(false);
      setValue('');
      toast({ title: 'Email added', description: email });
    } catch (err) {
      console.error('Error adding email:', err);
      setError('Could not add this email. Try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button size='sm'>
          <Plus aria-hidden='true' />
          Add email
        </Button>
      </DialogTrigger>
      <DialogContent className='sm:max-w-md'>
        <form onSubmit={handleSubmit} noValidate className='grid gap-5'>
          <DialogHeader>
            <DialogTitle>Add an email address</DialogTitle>
            <DialogDescription>
              Your automations can send feedback alerts to this address.
            </DialogDescription>
          </DialogHeader>
          <div className='space-y-2'>
            <Label htmlFor='notification-email'>Email address</Label>
            <Input
              id='notification-email'
              type='email'
              autoComplete='email'
              placeholder='name@example.com'
              value={value}
              onChange={(event) => {
                setValue(event.target.value);
                setError(null);
              }}
              aria-invalid={error !== null}
              aria-describedby={error ? 'notification-email-error' : undefined}
            />
            {error && (
              <p
                id='notification-email-error'
                role='alert'
                className='text-sm text-red-700 dark:text-red-400'
              >
                {error}
              </p>
            )}
          </div>
          <DialogFooter>
            <Button type='submit' disabled={saving}>
              {saving && (
                <Loader2 className='animate-spin' aria-hidden='true' />
              )}
              {saving ? 'Adding' : 'Add email'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function IntegrationSkeleton() {
  return (
    <div className='grid gap-6 lg:grid-cols-3' role='status'>
      <span className='sr-only'>Loading integrations</span>
      <Card className='space-y-6 p-6 lg:col-span-2'>
        <Skeleton className='h-5 w-40' />
        {Array.from({ length: 3 }, (_, index) => (
          <div key={index} className='flex items-center gap-4'>
            <Skeleton className='size-11 shrink-0' />
            <div className='flex-1 space-y-2'>
              <Skeleton className='h-4 w-24' />
              <Skeleton className='h-4 w-64 max-w-full' />
            </div>
            <Skeleton className='hidden h-8 w-24 sm:block' />
          </div>
        ))}
      </Card>
      <Card className='space-y-6 p-6'>
        <Skeleton className='h-5 w-32' />
        <Skeleton className='h-11 w-full' />
        <Skeleton className='h-11 w-full' />
      </Card>
    </div>
  );
}

export default function IntegrationPage() {
  const { toast } = useToast();
  const [connections, setConnections] = useState<Connections | null>(null);
  const [failed, setFailed] = useState(false);
  const [emailToRemove, setEmailToRemove] = useState<EmailConnection | null>(
    null
  );
  const [confirmOpen, setConfirmOpen] = useState(false);

  const loadConnections = useCallback(async () => {
    setFailed(false);
    try {
      const data = await findConnectionByUserId();
      setConnections({
        discord: data.some((item) => item.type === 'Discord'),
        slack: data.some((item) => item.type === 'Slack'),
        emails: data
          .filter((item) => item.type === 'Email')
          .map((item) => ({ id: item.id, email: item.email ?? '' })),
      });
    } catch (error) {
      console.error('Error loading connections:', error);
      setFailed(true);
    }
  }, []);

  useEffect(() => {
    loadConnections();
  }, [loadConnections]);

  const handleConnect = (name: string, redirectUrl: string | undefined) => {
    if (!redirectUrl) {
      toast({
        title: `${name} is not set up yet`,
        description: `The ${name} connection link is missing from this app’s settings.`,
        variant: 'destructive',
      });
      return;
    }
    window.location.href = redirectUrl;
  };

  const handleRemoveEmail = async () => {
    if (!emailToRemove) return;
    try {
      await removeEmailConnection(emailToRemove.id);
      setConnections(
        (prev) =>
          prev && {
            ...prev,
            emails: prev.emails.filter((item) => item.id !== emailToRemove.id),
          }
      );
      toast({ title: 'Email removed', description: emailToRemove.email });
    } catch (error) {
      console.error('Error removing email:', error);
      toast({
        title: 'Could not remove this email',
        description: 'Check your connection, then try again.',
        variant: 'destructive',
      });
    }
  };

  const apps = [
    {
      name: 'Discord',
      description: 'Send new feedback to a Discord channel.',
      icon: <DiscordIcon />,
      isConnected: connections?.discord,
      redirectUrl: process.env.NEXT_PUBLIC_DISCORD_REDIRECT,
    },
    {
      name: 'Slack',
      description: 'Send new feedback to your team in Slack.',
      icon: <SlackIcon />,
      isConnected: connections?.slack,
      redirectUrl: process.env.NEXT_PUBLIC_SLACK_REDIRECT,
    },
  ];

  const emailCount = connections?.emails.length ?? 0;

  return (
    <PageShell>
      <PageHeader
        title='Integrations'
        description='Choose where your automations can send feedback alerts.'
      />

      {failed ? (
        <div role='alert'>
          <EmptyState
            icon={AlertCircle}
            title='Could not load your integrations'
            description='Check your connection, then try again.'
          >
            <Button variant='outline' onClick={loadConnections}>
              Try again
            </Button>
          </EmptyState>
        </div>
      ) : !connections ? (
        <IntegrationSkeleton />
      ) : (
        <div className='grid items-start gap-6 lg:grid-cols-3'>
          <Card className='min-w-0 lg:col-span-2'>
            <CardHeader>
              <CardTitle>
                <h2>Available integrations</h2>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className='divide-y'>
                {apps.map((app) => (
                  <IntegrationRow
                    key={app.name}
                    icon={app.icon}
                    name={app.name}
                    description={app.description}
                  >
                    {app.isConnected ? (
                      <ConnectedStatus label='Connected' />
                    ) : (
                      <Button
                        size='sm'
                        aria-label={`Connect ${app.name}`}
                        onClick={() => handleConnect(app.name, app.redirectUrl)}
                      >
                        Connect
                      </Button>
                    )}
                  </IntegrationRow>
                ))}
                <IntegrationRow
                  icon={<GmailIcon />}
                  name='Email'
                  description='Send new feedback to one or more email addresses.'
                >
                  {emailCount > 0 && (
                    <ConnectedStatus
                      label={`${emailCount} ${emailCount === 1 ? 'address' : 'addresses'}`}
                    />
                  )}
                  <AddEmailDialog
                    existing={connections.emails}
                    onAdded={(email) =>
                      setConnections(
                        (prev) =>
                          prev && { ...prev, emails: [...prev.emails, email] }
                      )
                    }
                  />
                </IntegrationRow>
              </ul>
            </CardContent>
          </Card>

          <Card className='min-w-0'>
            <CardHeader>
              <CardTitle>
                <h2>Email addresses</h2>
              </CardTitle>
              <CardDescription>
                Addresses your automations can use.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {emailCount > 0 ? (
                <ul className='divide-y'>
                  {connections.emails.map((item) => (
                    <li
                      key={item.id}
                      className='flex items-center justify-between gap-2 py-2 first:pt-0 last:pb-0'
                    >
                      <span className='min-w-0 text-sm [overflow-wrap:anywhere]'>
                        {item.email}
                      </span>
                      <Button
                        variant='ghost'
                        size='icon'
                        className='shrink-0 text-muted-foreground hover:text-foreground'
                        aria-label={`Remove ${item.email}`}
                        onClick={() => {
                          setEmailToRemove(item);
                          setConfirmOpen(true);
                        }}
                      >
                        <Trash2 aria-hidden='true' />
                      </Button>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className='flex flex-col items-center gap-2 py-6 text-center text-sm text-muted-foreground'>
                  <Mail className='size-5' aria-hidden='true' />
                  <p>No email addresses yet</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title='Remove this email address?'
        description={`${emailToRemove?.email ?? 'This address'} will be removed from your integrations.`}
        confirmLabel='Remove email'
        onConfirm={handleRemoveEmail}
      />
    </PageShell>
  );
}

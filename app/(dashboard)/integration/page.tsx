'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardDescription, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Input } from '@/components/ui/input';
import Image from 'next/image';
import { findConnectionByUserId, addEmailConnection, removeEmailConnection } from '@/actions/connection.action';
import { Loader2, Mail, Plus, X } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

export default function ConnectionsPage() {
  const { toast } = useToast();
  const [connections, setConnections] = useState({
    discord: false,
    slack: false,
    emails: [] as { id: string; email: string }[],
  });
  const [loading, setLoading] = useState<boolean>(true);
  const [newEmail, setNewEmail] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  useEffect(() => {
    fetchConnections();
  }, []);

  async function fetchConnections() {
    try {
      setLoading(true);
      const data = await findConnectionByUserId();

      if (Array.isArray(data)) {
        const emailConnections = data
          .filter(conn => conn.type === 'Email')
          .map(conn => ({ id: conn.id, email: conn.email || '' }));

        setConnections({
          discord: data.some(conn => conn.type === 'Discord'),
          slack: data.some(conn => conn.type === 'Slack'),
          emails: emailConnections,
        });
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to load connections',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  }

  const handleAddEmail = async () => {
    if (!newEmail || !newEmail.includes('@')) {
      toast({
        title: 'Invalid Email',
        description: 'Please enter a valid email address',
        variant: 'destructive',
      });
      return;
    }

    try {
      const result = await addEmailConnection(newEmail);
      setConnections(prev => ({
        ...prev,
        emails: [...prev.emails, { id: result.id, email: result.email || '' }],
      }));
      setNewEmail('');
      setIsDialogOpen(false);
      toast({
        title: 'Success',
        description: 'Email has been added successfully',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to add email',
        variant: 'destructive',
      });
    }
  };

  const handleRemoveEmail = async (id: string) => {
    try {
      await removeEmailConnection(id);
      setConnections(prev => ({
        ...prev,
        emails: prev.emails.filter(email => email.id !== id),
      }));
      toast({
        title: 'Success',
        description: 'Email has been removed successfully',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to remove email',
        variant: 'destructive',
      });
    }
  };

  const integrations = [
    {
      name: 'Discord',
      description: 'Connect your Discord to send notifications and messages.',
      isConnected: connections.discord,
      icon: 'https://discord.com/assets/2c21aeda16de354ba5334551a883b481.png',
    },
    {
      name: 'Slack',
      description: 'Use Slack to send notifications to team members.',
      isConnected: connections.slack,
      icon: 'https://a.slack-edge.com/80588/marketing/img/icons/icon_slack_hash_colored.png',
    },
    {
      name: 'Email',
      description: 'Add email addresses for notification delivery.',
      isConnected: connections.emails.length > 0,
      icon: 'https://ssl.gstatic.com/ui/v1/icons/mail/rfr/gmail.ico',
    },
  ];

  return (
    <div className='max-w-full mx-5 py-10 px-4'>
      <h1 className='text-3xl font-bold mb-4'>Connections</h1>
      <p className='mb-4 opacity-70'>
        Connect all your apps directly from here.
      </p>

      <Separator className='my-6' />

      {loading ? (
        <div className='flex justify-center items-center py-20'>
          <Loader2 className='animate-spin h-6 w-6 text-muted-foreground' />
        </div>
      ) : (
        <div className='flex flex-col space-y-4 max-w-lg'>
          {integrations.map((integration, index) => (
            <Card
              key={index}
              className='flex items-center justify-between px-4 py-4 shadow-md'
            >
              <div className='flex items-center space-x-4'>
                <Image
                  src={integration.icon}
                  alt={`${integration.name} Logo`}
                  width={40}
                  height={40}
                  className='rounded-md'
                />
                <div>
                  <CardTitle className='text-lg font-medium'>
                    {integration.name}
                  </CardTitle>
                  <CardDescription className='text-sm'>
                    {integration.description}
                  </CardDescription>
                </div>
              </div>
              {integration.name === 'Email' ? (
                <div className='flex items-center gap-2'>
                  <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                    <DialogTrigger asChild>
                      <Button variant='default' size='sm'>
                        <Plus className='h-4 w-4 mr-2' />
                        Add Email
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Add Email Notification</DialogTitle>
                        <DialogDescription>
                          Add an email address to receive notifications
                        </DialogDescription>
                      </DialogHeader>
                      <div className='flex flex-col gap-4'>
                        <Input
                          placeholder='Enter email address'
                          type='email'
                          value={newEmail}
                          onChange={(e) => setNewEmail(e.target.value)}
                        />
                        <Button onClick={handleAddEmail} disabled={!newEmail}>
                          Add Email
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              ) : (
                <Button
                  variant={integration.isConnected ? 'ghost' : 'default'}
                  className='px-4 py-2 text-sm'
                  onClick={() => {
                    if (!integration.isConnected) {
                      const redirectUrl =
                        integration.name === 'Discord'
                          ? process.env.NEXT_PUBLIC_DISCORD_REDIRECT
                          : process.env.NEXT_PUBLIC_SLACK_REDIRECT;
                      window.location.href = redirectUrl || '#';
                    }
                  }}
                >
                  {loading
                    ? 'Loading...'
                    : integration.isConnected
                      ? 'Connected'
                      : 'Connect'}
                </Button>
              )}
            </Card>
          ))}

          {/* Email List */}
          {connections.emails.length > 0 && (
            <Card className='p-4'>
              <CardTitle className='text-lg font-medium mb-4'>
                Connected Emails
              </CardTitle>
              <div className='space-y-2'>
                {connections.emails.map((email) => (
                  <div
                    key={email.id}
                    className='flex items-center justify-between p-2 rounded-lg border bg-card'
                  >
                    <div className='flex items-center gap-2'>
                      <Mail className='h-4 w-4 text-muted-foreground' />
                      <span>{email.email}</span>
                    </div>
                    <Button
                      variant='ghost'
                      size='sm'
                      onClick={() => handleRemoveEmail(email.id)}
                    >
                      <X className='h-4 w-4 text-muted-foreground' />
                    </Button>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}

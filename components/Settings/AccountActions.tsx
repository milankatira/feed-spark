'use client';

import { useState } from 'react';
import { useClerk } from '@clerk/nextjs';
import { LogOut, UserCog } from 'lucide-react';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';

export default function AccountActions() {
  const { toast } = useToast();
  const { openUserProfile, signOut } = useClerk();
  const [confirmOpen, setConfirmOpen] = useState(false);

  const handleSignOut = async () => {
    try {
      await signOut({ redirectUrl: '/' });
    } catch (error) {
      console.error('Error signing out:', error);
      toast({
        title: 'Could not sign out',
        description: 'Check your connection and try again.',
        variant: 'destructive',
      });
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h2>Account</h2>
        </CardTitle>
        <CardDescription className='max-w-prose text-pretty'>
          Update your profile, email addresses and sign-in security.
        </CardDescription>
      </CardHeader>
      <CardContent className='flex flex-wrap gap-2'>
        <Button onClick={() => openUserProfile()}>
          <UserCog aria-hidden='true' />
          Manage account
        </Button>
        <Button variant='outline' onClick={() => setConfirmOpen(true)}>
          <LogOut aria-hidden='true' />
          Sign out
        </Button>
      </CardContent>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title='Sign out of FeedSpark?'
        description='You can sign back in at any time. Your forms keep collecting feedback.'
        confirmLabel='Sign out'
        destructive={false}
        onConfirm={handleSignOut}
      />
    </Card>
  );
}

'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { syncUserInDb } from '@/actions/auth.action';
import { Button } from '@/components/ui/button';
import { LoadingSpinner } from '@/components/ui/loading-spinner';

const Page = () => {
  const router = useRouter();
  const started = useRef(false);
  const [failed, setFailed] = useState(false);

  const syncUser = useCallback(async () => {
    setFailed(false);
    try {
      const user = await syncUserInDb();
      if (!user) throw new Error('No signed-in user');
      router.replace('/dashboard');
    } catch (error) {
      console.error('Error syncing user:', error);
      setFailed(true);
    }
  }, [router]);

  useEffect(() => {
    // Two calls at once could both try to create the same user.
    if (started.current) return;
    started.current = true;
    syncUser();
  }, [syncUser]);

  if (failed) {
    return (
      <div role='alert' className='max-w-sm text-center'>
        <h1 className='text-xl font-bold tracking-tight'>
          We could not set up your account
        </h1>
        <p className='mt-2 text-pretty text-sm text-muted-foreground'>
          Check your connection and try again.
        </p>
        <Button className='mt-6' onClick={syncUser}>
          Try again
        </Button>
      </div>
    );
  }

  return (
    <div className='flex max-w-sm flex-col items-center text-center'>
      <LoadingSpinner size='md' />
      <h1 className='mt-6 text-xl font-bold tracking-tight'>
        Setting up your account
      </h1>
      <p className='mt-2 text-sm text-muted-foreground'>
        Your dashboard will open in a moment.
      </p>
    </div>
  );
};

export default Page;

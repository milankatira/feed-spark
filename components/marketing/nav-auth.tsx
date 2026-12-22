'use client';

import Link from 'next/link';
import { useAuth } from '@clerk/nextjs';
import { Button } from '@/components/ui/button';
import { SheetClose } from '@/components/ui/sheet';

// Signed-out links are the default, so they are in the server HTML and still
// work if Clerk is slow to load.
export function HeaderAuth() {
  const { isSignedIn } = useAuth();

  if (isSignedIn) {
    return (
      <Button asChild className='hidden rounded-full sm:inline-flex'>
        <Link href='/dashboard'>Dashboard</Link>
      </Button>
    );
  }

  return (
    <>
      <Button
        asChild
        variant='ghost'
        className='hidden rounded-full sm:inline-flex'
      >
        <Link href='/sign-in'>Sign in</Link>
      </Button>
      <Button asChild className='hidden rounded-full sm:inline-flex'>
        <Link href='/sign-up'>Start for free</Link>
      </Button>
    </>
  );
}

export function MenuAuth() {
  const { isSignedIn } = useAuth();

  if (isSignedIn) {
    return (
      <SheetClose asChild>
        <Button asChild size='lg' className='rounded-full'>
          <Link href='/dashboard'>Dashboard</Link>
        </Button>
      </SheetClose>
    );
  }

  return (
    <>
      <SheetClose asChild>
        <Button asChild size='lg' className='rounded-full'>
          <Link href='/sign-up'>Start for free</Link>
        </Button>
      </SheetClose>
      <SheetClose asChild>
        <Button asChild size='lg' className='rounded-full' variant='outline'>
          <Link href='/sign-in'>Sign in</Link>
        </Button>
      </SheetClose>
    </>
  );
}

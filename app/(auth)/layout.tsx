import { ReactNode } from 'react';
import Link from 'next/link';
import { Logo } from '@/components/logo';
import { NO_INDEX } from '@/config/metadata';

export const metadata = { robots: NO_INDEX };

const Layout = ({ children }: { children: ReactNode }) => {
  return (
    <div className='flex min-h-svh flex-col'>
      <header className='px-4 py-4 sm:px-6'>
        <Link
          href='/'
          className='inline-flex min-h-11 items-center rounded-md outline-hidden focus-visible:ring-2 focus-visible:ring-ring'
        >
          <Logo />
        </Link>
      </header>
      <main className='flex flex-1 items-center justify-center px-4 pb-16 pt-4'>
        {children}
      </main>
    </div>
  );
};

export default Layout;

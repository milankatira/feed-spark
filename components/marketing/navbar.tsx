import Link from 'next/link';
import { Logo } from '@/components/logo';
import { ThemeToggle } from '@/components/theme-toggle';
import { HeaderShell, NavLinks } from './header-shell';
import MobileMenu from './mobile-menu';
import { HeaderAuth } from './nav-auth';

export function Header() {
  return (
    <HeaderShell>
      <Link
        href='/'
        className='flex min-h-11 items-center rounded-md focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring'
      >
        <Logo />
      </Link>
      <NavLinks />
      <div className='flex items-center gap-1'>
        <ThemeToggle className='size-11 lg:size-9' />
        <HeaderAuth />
        <MobileMenu />
      </div>
    </HeaderShell>
  );
}

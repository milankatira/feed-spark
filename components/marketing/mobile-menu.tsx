'use client';

import { useRef } from 'react';
import { Menu } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { Logo } from '@/components/logo';
import { NAV_LINKS } from '@/constant/links';
import { MenuAuth } from './nav-auth';

const MobileMenu = () => {
  const triggerRef = useRef<HTMLButtonElement>(null);

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button
          ref={triggerRef}
          variant='ghost'
          size='icon'
          className='-mr-1.5 size-11 rounded-full lg:hidden [&_svg]:size-5'
        >
          <Menu aria-hidden='true' />
          <span className='sr-only'>Open menu</span>
        </Button>
      </SheetTrigger>
      <SheetContent
        side='right'
        aria-describedby={undefined}
        onCloseAutoFocus={(event) => {
          // A normal focus call scrolls, which cancels the jump to a section.
          event.preventDefault();
          triggerRef.current?.focus({ preventScroll: true });
        }}
        className='landing w-full overflow-y-auto sm:w-80'
      >
        <SheetHeader className='-mt-3.5 mb-5'>
          <SheetTitle className='flex'>
            <Logo />
            <span className='sr-only'> menu</span>
          </SheetTitle>
        </SheetHeader>
        <nav aria-label='Mobile'>
          <ul className='flex flex-col'>
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <SheetClose asChild>
                  <a
                    href={link.href}
                    className='flex min-h-12 items-center rounded-md text-base font-medium focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring'
                  >
                    {link.name}
                  </a>
                </SheetClose>
              </li>
            ))}
          </ul>
        </nav>
        <div className='mt-4 flex flex-col gap-3 border-t pt-6'>
          <MenuAuth />
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default MobileMenu;

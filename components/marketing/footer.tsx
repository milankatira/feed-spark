import Link from 'next/link';
import { Logo } from '@/components/logo';
import { NAV_LINKS } from '@/constant/links';

const linkClass =
  'inline-flex min-h-11 items-center rounded-md text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring sm:min-h-9';

export function Footer() {
  return (
    <footer className='relative overflow-hidden border-t'>
      <div className='mx-auto max-w-6xl px-4 py-12 sm:px-6'>
        <div className='flex flex-col gap-10 sm:flex-row sm:justify-between'>
          <div>
            <p>
              <Logo />
            </p>
            <p className='mt-2 max-w-xs text-sm text-muted-foreground'>
              Collect user feedback inside your product.
            </p>
          </div>
          <nav
            aria-label='Footer'
            className='grid grid-cols-2 gap-x-12 sm:gap-x-20'
          >
            <div>
              <h2 className='mb-1 text-sm font-medium'>Product</h2>
              <ul>
                {NAV_LINKS.map((link) => (
                  <li key={link.href}>
                    <a href={`/${link.href}`} className={linkClass}>
                      {link.name}
                    </a>
                  </li>
                ))}
                <li>
                  <Link href='/docs/install-widget' className={linkClass}>
                    Install guide
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h2 className='mb-1 text-sm font-medium'>Account</h2>
              <ul>
                <li>
                  <Link href='/sign-in' className={linkClass}>
                    Sign in
                  </Link>
                </li>
                <li>
                  <Link href='/sign-up' className={linkClass}>
                    Create account
                  </Link>
                </li>
              </ul>
            </div>
          </nav>
        </div>
        <p className='mt-10 border-t pt-6 text-sm text-muted-foreground'>
          © {new Date().getFullYear()} FeedSpark. All rights reserved.
        </p>
      </div>
      <p
        aria-hidden='true'
        className='select-none bg-linear-to-b from-brand/30 to-brand/5 dark:from-foreground/20 dark:to-foreground/5 pb-16 pr-[0.06em] pt-6 sm:pb-24 bg-clip-text text-center text-[19vw] font-bold leading-[1.1] tracking-[-0.06em] text-transparent'
      >
        FeedSpark
      </p>
    </footer>
  );
}

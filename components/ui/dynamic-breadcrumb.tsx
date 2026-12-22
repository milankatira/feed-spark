'use client';

import { Fragment } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';

const getLabel = (segments: string[], index: number) => {
  const segment = segments[index];
  const parent = segments[index - 1];

  if (parent === 'feedback') return 'Edit form';
  if (parent === 'automation' && segment === 'create') return 'New automation';
  return segment.charAt(0).toUpperCase() + segment.slice(1);
};

const DynamicBreadcrumb: React.FC = () => {
  const segments = usePathname().split('/').filter(Boolean);

  const crumbs = segments.map((_, index) => ({
    href: `/${segments.slice(0, index + 1).join('/')}`,
    label: getLabel(segments, index),
  }));

  if (segments[0] !== 'dashboard') {
    crumbs.unshift({ href: '/dashboard', label: 'Dashboard' });
  }

  // Three levels do not fit on the smallest phones, so drop the first there.
  const hideFirst = crumbs.length > 2 ? 'max-[359px]:hidden' : undefined;

  return (
    <Breadcrumb className='min-w-0'>
      <BreadcrumbList className='flex-nowrap whitespace-nowrap'>
        {crumbs.map((crumb, index) => (
          <Fragment key={crumb.href}>
            {index > 0 && (
              <BreadcrumbSeparator
                className={index === 1 ? hideFirst : undefined}
              />
            )}
            <BreadcrumbItem className={index === 0 ? hideFirst : undefined}>
              {index === crumbs.length - 1 ? (
                <BreadcrumbPage>{crumb.label}</BreadcrumbPage>
              ) : (
                <BreadcrumbLink asChild>
                  <Link href={crumb.href}>{crumb.label}</Link>
                </BreadcrumbLink>
              )}
            </BreadcrumbItem>
          </Fragment>
        ))}
      </BreadcrumbList>
    </Breadcrumb>
  );
};

export default DynamicBreadcrumb;

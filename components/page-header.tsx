interface PageHeaderProps {
  title: string;
  description?: string;
  children?: React.ReactNode;
}

export function PageHeader({ title, description, children }: PageHeaderProps) {
  return (
    <div className='flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between'>
      <div className='min-w-0 space-y-2'>
        <h1 className='text-balance text-3xl font-bold tracking-[-0.03em] sm:text-4xl'>
          {title}
        </h1>
        {description && (
          <p className='max-w-prose text-pretty text-base text-muted-foreground'>
            {description}
          </p>
        )}
      </div>
      {children && (
        <div className='flex shrink-0 flex-wrap items-center gap-2'>
          {children}
        </div>
      )}
    </div>
  );
}

/** Shared page padding and width, so every dashboard screen lines up. */
export function PageShell({ children }: { children: React.ReactNode }) {
  return (
    <div className='mx-auto w-full max-w-7xl space-y-8 px-4 pb-16 pt-8 sm:px-6 lg:px-8 lg:pt-12'>
      {children}
    </div>
  );
}

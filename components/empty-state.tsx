import type { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description?: string;
  children?: React.ReactNode;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  children,
}: EmptyStateProps) {
  return (
    <div className='flex flex-col items-center justify-center rounded-2xl border border-dashed px-6 py-14 text-center'>
      <div className='mb-4 flex size-11 items-center justify-center rounded-full bg-muted'>
        <Icon className='size-5 text-muted-foreground' aria-hidden='true' />
      </div>
      <p className='font-medium'>{title}</p>
      {description && (
        <p className='mt-1 max-w-sm text-pretty text-sm text-muted-foreground'>
          {description}
        </p>
      )}
      {children && <div className='mt-5'>{children}</div>}
    </div>
  );
}

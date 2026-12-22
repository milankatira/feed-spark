import Icons from '@/components/global/icons';
import { cn } from '@/lib/utils';

export const SlackIcon = ({ className }: { className?: string }) => (
  <span
    aria-hidden='true'
    className={cn(
      'flex size-6 shrink-0 items-center justify-center [&>svg]:size-full',
      className
    )}
  >
    <Icons.slack />
  </span>
);

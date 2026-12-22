import { Pause, Play } from 'lucide-react';
import { cn } from '@/lib/utils';

interface PauseButtonProps {
  paused: boolean;
  onToggle: () => void;
  label: string;
  className?: string;
}

export function PauseButton({
  paused,
  onToggle,
  label,
  className,
}: PauseButtonProps) {
  const Icon = paused ? Play : Pause;

  return (
    <button
      type='button'
      onClick={onToggle}
      aria-label={`${paused ? 'Play' : 'Pause'} ${label}`}
      className={cn(
        'flex size-11 items-center justify-center rounded-full transition-[background-color,transform,translate,scale,rotate] duration-150 ease-out-strong focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring active:scale-95 motion-reduce:hidden',
        className
      )}
    >
      <Icon className='size-4 fill-current' aria-hidden='true' />
    </button>
  );
}

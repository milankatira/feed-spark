import { cn } from '@/lib/utils';
import { Reveal } from './reveal';

/** The serif italic half of a headline. */
export function Accent({ children }: { children: React.ReactNode }) {
  return (
    <em className='pr-[0.06em] font-serif text-[1.08em] font-normal italic tracking-[-0.02em] [word-spacing:0.06em]'>
      {children}
    </em>
  );
}

export function SectionHeading({
  title,
  children,
  centered,
}: {
  title: React.ReactNode;
  children?: React.ReactNode;
  centered?: boolean;
}) {
  return (
    <Reveal className={cn(centered && 'text-center')}>
      <h2
        className={cn(
          'max-w-4xl text-balance text-4xl font-bold leading-[1.05] tracking-[-0.03em] sm:text-6xl/none',
          centered && 'mx-auto'
        )}
      >
        {title}
      </h2>
      {children && (
        <p
          className={cn(
            'mt-5 max-w-2xl text-pretty text-lg text-muted-foreground',
            centered && 'mx-auto'
          )}
        >
          {children}
        </p>
      )}
    </Reveal>
  );
}

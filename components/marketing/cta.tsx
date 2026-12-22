import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Aurora } from './aurora';
import { Accent } from './heading';
import { Reveal } from './reveal';

const CTA = () => {
  return (
    <section className='relative overflow-hidden py-32 lg:py-48'>
      {/* The ribbon fades behind the words, so they stay readable. */}
      <div className='absolute inset-0 [mask-image:radial-gradient(ellipse_50%_55%_at_50%_50%,rgb(0_0_0/0.18),black)]'>
        <Aurora
          offset={40}
          className='absolute inset-0 opacity-90 [mask-image:linear-gradient(transparent,black_35%,black_65%,transparent)]'
        />
      </div>
      <Reveal className='relative mx-auto max-w-5xl px-4 text-center sm:px-6'>
        <h2 className='text-balance text-5xl font-bold leading-[1] tracking-[-0.04em] sm:text-7xl lg:text-[5.5rem]'>
          Find out what <Accent>your users think</Accent>
        </h2>
        <p className='mx-auto mt-6 max-w-xl text-pretty text-lg sm:text-xl'>
          Create your first form and add it to your site today.
        </p>
        <Button
          asChild
          size='lg'
          className='group mt-9 h-12 w-full rounded-full px-8 text-base sm:w-auto'
        >
          <Link href='/sign-up'>
            Start for free
            <ArrowRight
              aria-hidden='true'
              className='transition-transform duration-200 ease-out-strong group-hover:translate-x-1'
            />
          </Link>
        </Button>
      </Reveal>
    </section>
  );
};

export default CTA;

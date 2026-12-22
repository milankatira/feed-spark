import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Aurora } from './aurora';
import { Accent } from './heading';
import { HeroDemo } from './hero-demo';

const Hero = () => {
  return (
    <section className='relative overflow-hidden pb-24 pt-32 sm:pt-40 lg:pb-32'>
      {/* The ribbon fades behind the words, so they stay readable. */}
      <div className='absolute inset-0 [mask-image:radial-gradient(ellipse_34rem_23rem_at_50%_23rem,rgb(0_0_0/0.15)_35%,black)]'>
        <Aurora className='absolute inset-x-0 top-[26rem] h-[44rem] animate-aurora-in [mask-image:linear-gradient(transparent,black_22%,black_70%,transparent)] sm:top-[23rem] lg:h-[52rem]' />
      </div>

      <div className='relative mx-auto max-w-6xl px-4 sm:px-6'>
        <div className='text-center'>
          <h1 className='text-[2.75rem] font-bold leading-[1] tracking-[-0.04em] sm:text-7xl lg:text-[5.75rem]'>
            <span className='block animate-rise'>Collect user feedback</span>
            <span
              className='block animate-rise pb-2'
              style={{ animationDelay: '110ms' }}
            >
              <Accent>inside your product</Accent>
            </span>
          </h1>
          <div className='animate-fade-up' style={{ animationDelay: '260ms' }}>
            <p className='mx-auto mt-5 max-w-xl text-pretty text-lg text-muted-foreground sm:text-xl'>
              One widget for bug reports, feature requests and ratings, with
              alerts in Slack, Discord or email.
            </p>
            <div className='mt-8 flex flex-col justify-center gap-3 sm:flex-row'>
              <Button
                asChild
                size='lg'
                className='group h-12 rounded-full px-7 text-base'
              >
                <Link href='/sign-up'>
                  Start for free
                  <ArrowRight
                    aria-hidden='true'
                    className='transition-transform duration-200 ease-out-strong group-hover:translate-x-1'
                  />
                </Link>
              </Button>
              <Button
                asChild
                size='lg'
                variant='outline'
                className='h-12 rounded-full border-foreground/15 bg-background/60 px-7 text-base backdrop-blur hover:bg-foreground/10'
              >
                <a href='#how-it-works'>See how it works</a>
              </Button>
            </div>
            <p className='mt-5 text-sm text-foreground/85'>
              Free during beta. No credit card required.
            </p>
          </div>
        </div>

        <div className='mt-14 lg:mt-16'>
          <div className='animate-stage-in'>
            <HeroDemo />
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;

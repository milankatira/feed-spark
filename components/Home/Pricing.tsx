import Link from 'next/link';
import { Check } from 'lucide-react';
import { Accent, SectionHeading } from '@/components/marketing/heading';
import { Reveal } from '@/components/marketing/reveal';
import { SpotlightCard } from '@/components/marketing/spotlight-card';
import { Button } from '@/components/ui/button';

const INCLUDED = [
  'Forms in your own colors',
  'Bug reports with screenshots',
  'Feature requests',
  'Ratings, sentiment and NPS',
  'Slack, Discord and email alerts',
  'CSV export',
];

export default function PricingSection() {
  return (
    <section id='pricing'>
      <div className='mx-auto max-w-6xl px-4 py-24 sm:px-6 lg:py-32'>
        <SectionHeading
          centered
          title={
            <>
              Free <Accent>while we’re in beta</Accent>
            </>
          }
        >
          We plan to add paid plans later. Until then, everything here costs
          nothing.
        </SectionHeading>

        <Reveal className='mx-auto mt-12 max-w-4xl lg:mt-16'>
          <SpotlightCard className='grid md:grid-cols-5'>
            <div className='flex flex-col border-b p-7 sm:p-10 md:col-span-2 md:border-b-0 md:border-r'>
              <h3 className='text-lg font-medium'>Beta</h3>
              <p className='mt-4 text-7xl font-bold tracking-[-0.04em]'>$0</p>
              <p className='mt-4 text-base text-muted-foreground'>
                No credit card required.
              </p>
              <Button
                asChild
                size='lg'
                className='mt-10 h-12 w-full md:mt-auto rounded-full text-base'
              >
                <Link href='/sign-up'>Start for free</Link>
              </Button>
            </div>
            <div className='p-7 sm:p-10 md:col-span-3'>
              <h3 className='text-lg font-medium'>What’s included</h3>
              <ul className='mt-6 space-y-4'>
                {INCLUDED.map((item) => (
                  <li key={item} className='flex items-center gap-3.5 text-lg'>
                    <span className='flex size-6 shrink-0 items-center justify-center rounded-full bg-brand text-brand-foreground'>
                      <Check
                        className='size-3.5'
                        strokeWidth={3}
                        aria-hidden='true'
                      />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </SpotlightCard>
        </Reveal>
      </div>
    </section>
  );
}

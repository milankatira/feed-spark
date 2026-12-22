'use client';

import { useState } from 'react';
import { Check } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { SubscribeButton } from './subscribe-button';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';

interface PricingPlansProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  currentPlan: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  plans: any[];
}

export default function PricingPlans({
  currentPlan,
  plans,
}: PricingPlansProps) {
  const [isYearly, setIsYearly] = useState(false);

  return (
    <section id='pricing' aria-labelledby='plans-heading'>
      <div className='mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between'>
        <h2 id='plans-heading' className='text-xl font-bold tracking-tight'>
          Plans
        </h2>
        <div className='flex items-center gap-3'>
          <Switch
            id='yearly-prices'
            checked={isYearly}
            onCheckedChange={setIsYearly}
          />
          <Label htmlFor='yearly-prices'>Show yearly prices (save 20%)</Label>
        </div>
      </div>

      <div className='grid gap-4 md:grid-cols-3'>
        {plans.map((plan) => (
          <Card key={plan.id} className='flex flex-col p-6'>
            <h3 className='font-semibold'>{plan.name}</h3>
            <p className='mt-3 text-3xl font-bold tabular-nums tracking-tight'>
              ${isYearly ? (plan.price * 0.8 * 12).toFixed(2) : plan.price}
              <span className='text-base font-normal tracking-normal text-muted-foreground'>
                /{isYearly ? 'year' : 'month'}
              </span>
            </p>
            <ul className='mb-8 mt-6 space-y-3 text-sm'>
              {plan.features.map((feature: string) => (
                <li key={feature} className='flex items-start gap-2'>
                  <Check
                    className='mt-0.5 size-4 shrink-0 text-brand'
                    aria-hidden='true'
                  />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
            <div className='mt-auto'>
              {currentPlan?.type === plan.type ? (
                <Button variant='outline' className='w-full' disabled>
                  Current plan
                </Button>
              ) : (
                <SubscribeButton
                  planId={plan.id}
                  planName={plan.name}
                  className='w-full'
                />
              )}
            </div>
          </Card>
        ))}
      </div>
    </section>
  );
}

'use client';

import { Progress } from '@/components/ui/progress';
import { Card } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

interface SubscriptionUsageProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  subscription: any;
}

export default function SubscriptionUsage({
  subscription,
}: SubscriptionUsageProps) {
  // Example usage limits (you'll need to implement actual usage tracking)
  const usage = {
    responses: 850,
    maxResponses: subscription?.plan?.type === 'FREE' ? 1000 : 'unlimited',
    forms: 3,
    maxForms: subscription?.plan?.type === 'FREE' ? 5 : 'unlimited',
  };

  const getUsagePercentage = (used: number, max: number | string) => {
    if (max === 'unlimited') return 0;
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    //@ts-ignore
    return (used / max) * 100;
  };

  const isNearLimit = (used: number, max: number | string) => {
    if (max === 'unlimited') return false;
    return used / (max as number) > 0.8;
  };

  return (
    <div className='grid gap-4 md:grid-cols-2'>
      <Card className='p-6'>
        <h2 className='mb-4 font-semibold'>Responses</h2>
        <div className='space-y-4'>
          <Progress
            aria-label='Responses used'
            value={getUsagePercentage(usage.responses, usage.maxResponses)}
          />
          <p className='text-sm tabular-nums text-muted-foreground'>
            {usage.maxResponses === 'unlimited'
              ? `${usage.responses} responses, no limit`
              : `${usage.responses} of ${usage.maxResponses} responses`}
          </p>
          {isNearLimit(usage.responses, usage.maxResponses) && (
            <Alert variant='default'>
              <AlertTriangle className='h-4 w-4' />
              <AlertTitle>Close to your response limit</AlertTitle>
              <AlertDescription>
                You are close to your monthly response limit. Upgrade to keep
                collecting feedback.{' '}
                <Button asChild variant='link' className='h-auto p-0'>
                  <Link href='#pricing'>View plans</Link>
                </Button>
              </AlertDescription>
            </Alert>
          )}
        </div>
      </Card>

      <Card className='p-6'>
        <h2 className='mb-4 font-semibold'>Active forms</h2>
        <div className='space-y-4'>
          <Progress
            aria-label='Forms used'
            value={getUsagePercentage(usage.forms, usage.maxForms)}
          />
          <p className='text-sm tabular-nums text-muted-foreground'>
            {usage.maxForms === 'unlimited'
              ? `${usage.forms} forms, no limit`
              : `${usage.forms} of ${usage.maxForms} forms`}
          </p>
          {isNearLimit(usage.forms, usage.maxForms) && (
            <Alert variant='default'>
              <AlertTriangle className='h-4 w-4' />
              <AlertTitle>Close to your form limit</AlertTitle>
              <AlertDescription>
                You are close to your form limit. Upgrade to create more forms.{' '}
                <Button asChild variant='link' className='h-auto p-0'>
                  <Link href='#pricing'>View plans</Link>
                </Button>
              </AlertDescription>
            </Alert>
          )}
        </div>
      </Card>
    </div>
  );
}

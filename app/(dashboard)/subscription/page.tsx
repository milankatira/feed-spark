import {
  getCurrentSubscription,
  getAvailablePlans,
} from '@/actions/subscription.action';
import { PageHeader, PageShell } from '@/components/page-header';
import SubscriptionUsage from '@/components/subscription/usage';
import PricingPlans from '@/components/subscription/pricing-plans';

export default async function SubscriptionPage() {
  const [currentSubscription, plans] = await Promise.all([
    getCurrentSubscription(),
    getAvailablePlans(),
  ]);

  const details = [
    {
      label: 'Current plan',
      value: currentSubscription?.plan?.name || 'Free',
    },
    { label: 'Status', value: currentSubscription?.status || 'Active' },
    {
      label: 'Next billing',
      value: currentSubscription?.currentPeriodEnd
        ? new Date(currentSubscription.currentPeriodEnd).toLocaleDateString()
        : 'N/A',
    },
  ];

  return (
    <PageShell>
      <PageHeader
        title='Subscription'
        description='See your plan and usage, or choose a different plan.'
      />

      <dl className='grid divide-y rounded-xl border bg-card shadow-xs sm:grid-cols-3 sm:divide-x sm:divide-y-0'>
        {details.map(({ label, value }) => (
          <div key={label} className='p-5'>
            <dt className='text-sm text-muted-foreground'>{label}</dt>
            <dd className='mt-1 text-lg font-semibold tabular-nums first-letter:uppercase'>
              {value}
            </dd>
          </div>
        ))}
      </dl>

      <SubscriptionUsage subscription={currentSubscription} />

      <PricingPlans currentPlan={currentSubscription?.plan} plans={plans} />
    </PageShell>
  );
}

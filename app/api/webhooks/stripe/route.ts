import { headers } from 'next/headers';
import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import prisma from '@/lib/prisma';

export const dynamic = 'force-dynamic';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2026-12-16.endive',
});

type Period = { current_period_start: number; current_period_end: number };

// The payload follows the webhook endpoint's API version: the period is on the
// items since 2025-03-31.basil, and on the subscription itself before that.
function getPeriod(subscription: Stripe.Subscription): Period {
  const item = subscription.items.data[0];
  return item?.current_period_end ? item : (subscription as unknown as Period);
}

export async function POST(req: Request) {
  const body = await req.text();
  const signature = (await headers()).get('stripe-signature')!;

  try {
    const event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );

    if (event.type === 'checkout.session.completed') {
      const session = event.data.object as Stripe.Checkout.Session;
      const { userId, planId } = session.metadata!;

      // Get plan details to set initial credits
      const plan = await prisma.plan.findUnique({
        where: { id: planId },
      });

      // Create or update subscription in database
      await prisma.subscription.create({
        data: {
          userId,
          planId,
          stripeCustomerId: session.customer as string,
          stripeSubscriptionId: session.id,
          status: 'active',
          isActive: true,
          credits: plan?.type === 'FREE' ? 1000 : 5000, // Set credits based on plan
          currentPeriodStart: new Date(),
          currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        },
      });
    }

    // Handle subscription status changes
    if (event.type === 'customer.subscription.updated') {
      const subscription = event.data.object as Stripe.Subscription;
      const period = getPeriod(subscription);

      await prisma.subscription.update({
        where: { stripeSubscriptionId: subscription.id },
        data: {
          status: subscription.status,
          isActive: subscription.status === 'active',
          currentPeriodStart: new Date(period.current_period_start * 1000),
          currentPeriodEnd: new Date(period.current_period_end * 1000),
        },
      });
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('Webhook error:', error);
    return NextResponse.json(
      { error: 'Webhook handler failed' },
      { status: 400 }
    );
  }
}

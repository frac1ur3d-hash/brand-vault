import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';

export const PDF_PRICING_TIERS = {
  micro_10: {
    name: 'PDF to Excel — 10 Conversion Pack',
    description: '10 High-Precision Conversions • Never Expires • Zero Recurring Fees',
    amountCents: 299,
    credits: 10,
    unitPriceDisplay: '$0.30 / conversion',
  },
  pro_30: {
    name: 'PDF to Excel — 30 Conversion Pack (Best Value)',
    description: '30 High-Precision Conversions • Never Expires • Zero Recurring Fees',
    amountCents: 699,
    credits: 30,
    unitPriceDisplay: '$0.23 / conversion',
  },
  lifetime: {
    name: 'PDF to Excel — Lifetime Unlimited Pass',
    description: 'Unlimited Conversions Forever • Never Expires • Zero Subscriptions',
    amountCents: 1999,
    credits: -1,
    unitPriceDisplay: 'One-Time Payment',
  },
} as const;

export type TierKey = keyof typeof PDF_PRICING_TIERS;

export async function POST(req: NextRequest) {
  try {
    const stripeKey = process.env.STRIPE_SECRET_KEY;
    if (!stripeKey) {
      return NextResponse.json({ error: 'Stripe secret key is not configured' }, { status: 500 });
    }

    const stripe = new Stripe(stripeKey, {
      apiVersion: '2025-02-24.acacia' as any,
    });

    const body = await req.json().catch(() => ({}));
    const tier: TierKey = (body.tier in PDF_PRICING_TIERS) ? body.tier : 'pro_30';
    const tierData = PDF_PRICING_TIERS[tier];
    const customerEmail = body.customerEmail ? String(body.customerEmail).trim() : undefined;

    const origin = req.headers.get('origin') || process.env.NEXT_PUBLIC_BASE_URL || 'https://aetherdynamics.net';

    const sessionParams: Stripe.Checkout.SessionCreateParams = {
      line_items: [
        {
          price_data: {
            currency: 'usd',
            unit_amount: tierData.amountCents,
            product_data: {
              name: tierData.name,
              description: tierData.description,
            },
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: `${origin}/tools/pdf-to-excel?session_id={CHECKOUT_SESSION_ID}&tier=${tier}`,
      cancel_url: `${origin}/tools/pdf-to-excel?canceled=true`,
      metadata: {
        product: 'pdf-to-excel',
        tier,
        credits: String(tierData.credits),
      },
    };

    if (customerEmail) {
      sessionParams.customer_email = customerEmail;
    }

    const session = await stripe.checkout.sessions.create(sessionParams);

    if (!session.url) {
      return NextResponse.json({ error: 'Failed to create Stripe Checkout URL' }, { status: 500 });
    }

    return NextResponse.json({ url: session.url, sessionId: session.id });
  } catch (error: any) {
    console.error('Stripe PDF to Excel Checkout Error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error while initializing checkout' },
      { status: 500 }
    );
  }
}

import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';

export const TOOL_GEN_TIERS = {
  single: {
    name: 'Custom Tool Generator — Single Tool Unlock',
    description: '1 Fully Functional Custom Micro-Tool • Instant Access',
    amountCents: 199,
    credits: 1,
  },
  pack_10: {
    name: 'Custom Tool Generator — 10 Tools Pack',
    description: '10 Custom Generated Micro-Tools • Save 75% • Never Expires',
    amountCents: 499,
    credits: 10,
  },
  lifetime: {
    name: 'BrandVault Tool Suite — Lifetime All-Access Pass',
    description: 'Unlimited Tool Generations + Unlimited PDF to Excel Conversions Forever',
    amountCents: 1999,
    credits: -1,
  },
} as const;

export async function POST(req: NextRequest) {
  try {
    const stripeKey = process.env.STRIPE_SECRET_KEY;
    if (!stripeKey) {
      return NextResponse.json({ error: 'Stripe is not configured' }, { status: 500 });
    }

    const stripe = new Stripe(stripeKey, {
      apiVersion: '2025-02-24.acacia' as any,
    });

    const body = await req.json().catch(() => ({}));
    const tierKey = (body.tier in TOOL_GEN_TIERS) ? (body.tier as keyof typeof TOOL_GEN_TIERS) : 'pack_10';
    const tierData = TOOL_GEN_TIERS[tierKey];

    const origin = req.headers.get('origin') || process.env.NEXT_PUBLIC_BASE_URL || 'https://aetherdynamics.net';

    const session = await stripe.checkout.sessions.create({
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
      success_url: `${origin}/tools/pain-point-builder?session_id={CHECKOUT_SESSION_ID}&tier=${tierKey}`,
      cancel_url: `${origin}/tools/pain-point-builder?canceled=true`,
      metadata: {
        product: 'tool-generator',
        tier: tierKey,
        credits: String(tierData.credits),
      },
    });

    if (!session.url) {
      return NextResponse.json({ error: 'Failed to create checkout URL' }, { status: 500 });
    }

    return NextResponse.json({ url: session.url });
  } catch (error: any) {
    console.error('Stripe Tool Generator Checkout Error:', error);
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}

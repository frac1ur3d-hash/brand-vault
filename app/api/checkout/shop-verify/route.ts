import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';

const PRICE_TO_PRODUCT: Record<string, 'statement-vault' | 'recon-vault' | 'concierge'> = {
  price_1USFgu8a7qlQqW2LrODZQew1: 'statement-vault',
  price_1USFgv8a7qlQqW2LMkOnk4l4: 'recon-vault',
  price_1USGGr8a7qlQqW2LenhSDU1y: 'concierge',
};

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const sessionId = typeof body.sessionId === 'string' ? body.sessionId.trim() : '';

    if (!sessionId || !sessionId.startsWith('cs_')) {
      return NextResponse.json({ paid: false, error: 'Missing or invalid session_id' }, { status: 400 });
    }

    const stripeKey = process.env.STRIPE_SECRET_KEY;
    if (!stripeKey) {
      return NextResponse.json({ error: 'Stripe is not configured' }, { status: 500 });
    }

    const stripe = new Stripe(stripeKey, {
      apiVersion: '2025-02-24.acacia' as any,
    });

    const session = await stripe.checkout.sessions.retrieve(sessionId, {
      expand: ['line_items'],
    });

    const isPaid = session.payment_status === 'paid' || session.status === 'complete';
    if (!isPaid) {
      return NextResponse.json({
        paid: false,
        status: session.status,
        message: 'Payment not confirmed yet.',
      });
    }

    const metaProduct = session.metadata?.product;
    const linePriceId = session.line_items?.data?.[0]?.price?.id;
    const resolvedProduct =
      (metaProduct === 'statement-vault' || metaProduct === 'recon-vault' || metaProduct === 'concierge'
        ? metaProduct
        : undefined) ||
      (linePriceId ? PRICE_TO_PRODUCT[linePriceId] : undefined) ||
      'recon-vault';

    return NextResponse.json({
      paid: true,
      product: resolvedProduct,
      customerEmail: session.customer_details?.email || session.customer_email || null,
      amountTotal: session.amount_total,
      currency: session.currency,
    });
  } catch (error: any) {
    console.error('Shop verify error:', error);
    return NextResponse.json(
      { paid: false, error: error.message || 'Failed to verify checkout session' },
      { status: 500 }
    );
  }
}

import { NextRequest, NextResponse } from 'next/server';
import { unstable_rethrow } from 'next/navigation';
import Stripe from 'stripe';
import fs from 'node:fs/promises';
import path from 'node:path';

const DOWNLOAD_MAP = {
  'statement-vault': {
    filename: 'statement-vault-v1.0.zip',
    priceId: 'price_1USFgu8a7qlQqW2LrODZQew1',
  },
  'recon-vault': {
    filename: 'recon-vault-v1.0.zip',
    priceId: 'price_1USFgv8a7qlQqW2LMkOnk4l4',
  },
} as const;

type DownloadProduct = keyof typeof DOWNLOAD_MAP;

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const sessionId = (searchParams.get('session_id') || '').trim();
    const requestedProduct = (searchParams.get('product') || '').trim() as DownloadProduct;

    if (!sessionId || !sessionId.startsWith('cs_')) {
      return NextResponse.json({ error: 'Valid Stripe checkout session_id is required.' }, { status: 401 });
    }

    if (!(requestedProduct in DOWNLOAD_MAP)) {
      return NextResponse.json({ error: 'Unknown software product requested.' }, { status: 400 });
    }

    const stripeKey = process.env.STRIPE_SECRET_KEY;
    if (!stripeKey) {
      return NextResponse.json({ error: 'Stripe is not configured.' }, { status: 500 });
    }

    const stripe = new Stripe(stripeKey, {
      apiVersion: '2025-02-24.acacia' as any,
    });

    const session = await stripe.checkout.sessions.retrieve(sessionId, {
      expand: ['line_items'],
    });

    if (session.payment_status !== 'paid') {
      return NextResponse.json({ error: 'Payment has not been completed for this session.' }, { status: 403 });
    }

    const expected = DOWNLOAD_MAP[requestedProduct];
    const metaProduct = session.metadata?.product;
    const purchasedPriceIds = (session.line_items?.data || []).map((li) => li.price?.id).filter(Boolean);

    const authorized =
      metaProduct === requestedProduct || purchasedPriceIds.includes(expected.priceId);

    if (!authorized) {
      return NextResponse.json(
        { error: 'This checkout session does not grant access to the requested package.' },
        { status: 403 }
      );
    }

    const filePath = path.join(process.cwd(), 'private-downloads', expected.filename);
    const fileBuffer = await fs.readFile(filePath);

    return new NextResponse(fileBuffer, {
      status: 200,
      headers: {
        'Content-Type': 'application/zip',
        'Content-Disposition': `attachment; filename="${expected.filename}"`,
        'Cache-Control': 'no-store, private',
      },
    });
  } catch (error: any) {
    unstable_rethrow(error);
    console.error('Verified download error:', error);
    return NextResponse.json(
      { error: error.message || 'Unable to serve download package.' },
      { status: 500 }
    );
  }
}

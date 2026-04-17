import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // Stripe integration stub. In production, use the Stripe SDK:
    //   import Stripe from "stripe";
    //   const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
    //   const session = await stripe.checkout.sessions.create({ ... });
    //   return NextResponse.json({ url: session.url });

    if (!process.env.STRIPE_SECRET_KEY) {
      return NextResponse.json({
        url: `/checkout?mock=1&amount=${body.amount || 0}`,
        mock: true,
      });
    }

    return NextResponse.json({ error: "Stripe integration not yet implemented" }, { status: 501 });
  } catch {
    return NextResponse.json({ error: "Checkout failed" }, { status: 500 });
  }
}

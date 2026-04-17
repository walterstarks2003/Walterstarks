import { NextRequest, NextResponse } from "next/server";
import { createOrder, getOrdersByEmail } from "@/lib/orders";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const required = ["email", "customerName", "organization", "chapter", "crossingYear", "paintingType"];
    for (const field of required) {
      if (!body[field]) {
        return NextResponse.json({ error: `Missing required field: ${field}` }, { status: 400 });
      }
    }

    const order = createOrder({
      email: body.email,
      customerName: body.customerName,
      organization: body.organization,
      chapter: body.chapter,
      crossingYear: body.crossingYear,
      paintingType: body.paintingType,
      lineMembers: body.lineMembers || "",
      stylePreference: body.stylePreference || "cinematic",
      customText: body.customText || "",
      price: Number(body.price) || 0,
    });

    return NextResponse.json({
      orderId: order.id,
      status: order.status,
      message: "Order created. You'll receive an email within 48 hours.",
    });
  } catch {
    return NextResponse.json({ error: "Failed to create order" }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  const email = req.nextUrl.searchParams.get("email");
  if (!email) {
    return NextResponse.json({ error: "Email required" }, { status: 400 });
  }

  const orders = getOrdersByEmail(email);
  return NextResponse.json({ orders });
}

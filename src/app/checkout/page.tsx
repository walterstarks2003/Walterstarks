"use client";

import { useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";

function CheckoutForm() {
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [processing, setProcessing] = useState(false);
  const [orderComplete, setOrderComplete] = useState(false);
  const [orderId, setOrderId] = useState("");

  let orderData: Record<string, string> = {};
  try {
    const raw = searchParams.get("data");
    if (raw) orderData = JSON.parse(atob(raw));
  } catch {
    // invalid data, show error
  }

  const price = orderData.price || "0";

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !name) return;

    setProcessing(true);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...orderData, email, customerName: name }),
      });
      const data = await res.json();
      setOrderId(data.orderId);
      setOrderComplete(true);
    } catch {
      alert("Something went wrong. Please try again.");
    } finally {
      setProcessing(false);
    }
  };

  if (orderComplete) {
    return (
      <div className="min-h-screen bg-gray-50 py-20">
        <div className="max-w-lg mx-auto px-4 text-center">
          <div className="bg-white border border-gray-200 rounded-xl p-8">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold mb-3">Order Confirmed</h2>
            <p className="text-gray-600 mb-2">
              Your painting is being created. You&rsquo;ll receive an email at <strong>{email}</strong> within 48 hours with your download link.
            </p>
            <p className="text-sm text-gray-400 mb-6">Order ID: {orderId}</p>
            <a
              href="/dashboard"
              className="inline-block bg-gray-900 text-white font-medium px-6 py-3 rounded-lg hover:bg-gray-800 transition-colors"
            >
              View order status &rarr;
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-lg mx-auto px-4 sm:px-6">
        <div className="bg-white border border-gray-200 rounded-xl p-6 md:p-8">
          <h2 className="text-2xl font-bold mb-2">Checkout</h2>
          <p className="text-gray-500 text-sm mb-8">Complete your order</p>

          {/* Order summary */}
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <div className="flex justify-between text-sm mb-1">
              <span className="text-gray-600">{orderData.organization || "Custom Painting"}</span>
              <span className="font-semibold">${price}</span>
            </div>
            <p className="text-xs text-gray-400">
              {orderData.chapter} &middot; {orderData.crossingYear} &middot; {orderData.stylePreference}
            </p>
          </div>

          <form onSubmit={handleCheckout} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                Full Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
                className="w-full h-10 px-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full h-10 px-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent"
              />
              <p className="text-xs text-gray-400 mt-1">We&rsquo;ll send your painting to this email.</p>
            </div>

            {/* Payment placeholder */}
            <div className="border border-dashed border-gray-300 rounded-lg p-4 text-center">
              <p className="text-sm text-gray-500">Stripe payment form will be embedded here.</p>
              <p className="text-xs text-gray-400 mt-1">Configure STRIPE_SECRET_KEY to enable live payments.</p>
            </div>

            <button
              type="submit"
              disabled={processing || !name || !email}
              className="w-full bg-gray-900 text-white font-medium py-3 rounded-lg hover:bg-gray-800 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              {processing ? "Processing..." : `Pay $${price}`}
            </button>
          </form>

          <p className="text-xs text-gray-400 text-center mt-4">
            30-day money-back guarantee. One free revision included.
          </p>
        </div>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-gray-50 flex items-center justify-center">Loading...</div>}>
      <CheckoutForm />
    </Suspense>
  );
}

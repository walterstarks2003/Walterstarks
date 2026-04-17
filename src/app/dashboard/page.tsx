"use client";

import { useState } from "react";
import Link from "next/link";

interface Order {
  id: string;
  organization: string;
  chapter: string;
  crossingYear: string;
  paintingType: string;
  status: "pending" | "generating" | "ready" | "downloaded";
  price: number;
  createdAt: string;
  downloadUrl?: string;
}

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  pending: { label: "Pending", color: "bg-yellow-100 text-yellow-800" },
  generating: { label: "Generating", color: "bg-blue-100 text-blue-800" },
  ready: { label: "Ready for Download", color: "bg-green-100 text-green-800" },
  downloaded: { label: "Downloaded", color: "bg-gray-100 text-gray-600" },
};

export default function DashboardPage() {
  const [email, setEmail] = useState("");
  const [orders, setOrders] = useState<Order[]>([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setLoading(true);
    try {
      const res = await fetch(`/api/orders?email=${encodeURIComponent(email)}`);
      const data = await res.json();
      setOrders(data.orders || []);
    } catch {
      setOrders([]);
    } finally {
      setSearched(true);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        <h1 className="text-3xl font-bold mb-2">My Orders</h1>
        <p className="text-gray-500 text-sm mb-8">Look up your order status and download your paintings.</p>

        <form onSubmit={handleLookup} className="flex gap-3 mb-10">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter the email you used to order"
            className="flex-1 h-10 px-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent"
          />
          <button
            type="submit"
            disabled={loading}
            className="bg-gray-900 text-white font-medium px-6 py-2 rounded-lg text-sm hover:bg-gray-800 transition-colors disabled:bg-gray-300"
          >
            {loading ? "Looking up..." : "Look up"}
          </button>
        </form>

        {searched && orders.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500 mb-4">No orders found for this email.</p>
            <Link href="/customize" className="text-sm font-medium text-gray-900 underline">
              Create your first painting &rarr;
            </Link>
          </div>
        )}

        {orders.length > 0 && (
          <div className="space-y-4">
            {orders.map((order) => {
              const status = STATUS_LABELS[order.status] || STATUS_LABELS.pending;
              return (
                <div key={order.id} className="bg-white border border-gray-200 rounded-xl p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-semibold">{order.organization}</h3>
                      <p className="text-sm text-gray-500">
                        {order.chapter} &middot; {order.crossingYear}
                      </p>
                    </div>
                    <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${status.color}`}>
                      {status.label}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500">Order {order.id}</span>
                    <span className="font-medium">${order.price}</span>
                  </div>
                  {order.status === "ready" && order.downloadUrl && (
                    <a
                      href={order.downloadUrl}
                      className="inline-block mt-4 bg-gray-900 text-white text-sm font-medium px-5 py-2 rounded-lg hover:bg-gray-800 transition-colors"
                    >
                      Download painting &rarr;
                    </a>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

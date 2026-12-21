"use client";

import { useCallback, useEffect, useState } from "react";
import { Package, RefreshCw } from "lucide-react";
import { fetchJson } from "@/lib/api";
import { SectionHeader } from "@/components/layout/section-header";

interface Order {
  id: string;
  order_number: string;
  customer: string;
  origin: string;
  destination: string;
  status: string;
  scheduled_pickup: string;
  scheduled_delivery: string;
  weight_kg: number;
  priority: string;
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setOrders(await fetchJson<Order[]>("/api/v1/orders"));
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Order data could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void loadOrders(); }, [loadOrders]);

  const statusColor = (status: string) => {
    switch (status) {
      case "pending": return "bg-[#fff5e5] text-[#8a642c]";
      case "assigned": return "bg-[#edf3ee] text-[#436750]";
      case "picked_up": return "bg-[#f1eef7] text-[#66527c]";
      case "in_transit": return "bg-[#edf1f7] text-[#465e7a]";
      case "delivered": return "bg-[#edf3ee] text-[#436750]";
      case "delayed": return "bg-[#fff0ec] text-[#8b4932]";
      default: return "bg-[#f1f3f0] text-[#59675e]";
    }
  };

  const priorityColor = (priority: string) => {
    switch (priority) {
      case "express": return "bg-[#b6533c]";
      case "high": return "bg-[#c88742]";
      case "normal": return "bg-[#668b6f]";
      default: return "bg-[#879188]";
    }
  };

  return (
    <div>
      <SectionHeader
        eyebrow="Operations · Service"
        title="Order control"
        description="Follow shipments from assignment through delivery, with status and priority in one view."
        action={
          <button onClick={() => void loadOrders()} disabled={loading} className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-[#dfe4dd] bg-white px-3 text-sm font-medium text-[#43554a] hover:bg-[#f8faf7] disabled:cursor-wait disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c96f4a]">
            <RefreshCw aria-hidden="true" className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} /> Refresh
          </button>
        }
      />
      {error && (
        <div role="alert" className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#edc8ba] bg-[#fff7f3] px-4 py-3 text-sm text-[#8b4932]">
          <span>Order data is unavailable: {error}</span>
          <button onClick={() => void loadOrders()} className="min-h-9 rounded-lg px-3 font-medium hover:bg-[#f9e8e0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c96f4a]">Try again</button>
        </div>
      )}
      {loading && orders.length === 0 ? (
        <div role="status" className="rounded-xl border border-[#e5e8e2] bg-white p-8 text-sm text-[#68756e]">Loading order data…</div>
      ) : orders.length === 0 && !error ? (
        <div className="rounded-xl border border-dashed border-[#d6ddd5] bg-white p-10 text-center">
          <Package aria-hidden="true" className="mx-auto h-8 w-8 text-[#829187]" />
          <h2 className="mt-3 font-semibold text-[#33463a]">No orders to display</h2>
          <p className="mt-1 text-sm text-[#626e66]">Real mode needs connected order records. Switch to simulation mode to load a sample dataset.</p>
          <a href="/simulation" className="mt-4 inline-flex min-h-10 items-center rounded-lg bg-[#294337] px-4 text-sm font-medium text-white hover:bg-[#20372b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c96f4a] focus-visible:ring-offset-2">Open simulation settings</a>
        </div>
      ) : orders.length > 0 && (
      <div className="overflow-hidden rounded-xl border border-[#e5e8e2] bg-white shadow-[0_1px_3px_rgba(27,39,32,0.04)]">
        <div className="flex items-center justify-between border-b border-[#edf0eb] px-5 py-4">
          <div>
            <h2 className="text-sm font-semibold text-[#2c3d33]">Shipment list</h2>
            <p className="mt-0.5 text-xs text-[#626e66]">Showing up to 100 recent orders</p>
          </div>
          {loading && <span role="status" className="text-xs text-[#626e66]">Updating…</span>}
        </div>
        <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-[#f8f9f6]">
            <tr className="border-b border-[#edf0eb] text-xs text-[#6e7a72]">
              <th scope="col" className="whitespace-nowrap px-5 py-3 font-medium">Order #</th>
              <th scope="col" className="whitespace-nowrap px-4 py-3 font-medium">Customer</th>
              <th scope="col" className="whitespace-nowrap px-4 py-3 font-medium">Route</th>
              <th scope="col" className="whitespace-nowrap px-4 py-3 font-medium">Status</th>
              <th scope="col" className="whitespace-nowrap px-4 py-3 font-medium">Priority</th>
              <th scope="col" className="whitespace-nowrap px-4 py-3 font-medium">Weight</th>
              <th scope="col" className="whitespace-nowrap px-4 py-3 font-medium">Scheduled pickup</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id} className="border-b border-[#edf0eb] text-sm last:border-0 hover:bg-[#fafbf9]">
                <td className="whitespace-nowrap px-5 py-3.5 font-medium text-[#33463a]">{o.order_number}</td>
                <td className="whitespace-nowrap px-4 py-3.5 text-[#68756e]">{o.customer}</td>
                <td className="whitespace-nowrap px-4 py-3.5 text-[#68756e]">{o.origin} <span aria-hidden="true" className="px-1 text-[#a3ada5]">→</span> {o.destination}</td>
                <td className="whitespace-nowrap px-4 py-3.5"><span className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${statusColor(o.status)}`}>{o.status.replaceAll("_", " ")}</span></td>
                <td className="whitespace-nowrap px-4 py-3.5"><span className="inline-flex items-center gap-2 text-xs font-medium capitalize text-[#59675e]"><span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${priorityColor(o.priority)}`} />{o.priority}</span></td>
                <td className="whitespace-nowrap px-4 py-3.5 text-[#68756e]">{o.weight_kg.toLocaleString()} kg</td>
                <td className="whitespace-nowrap px-4 py-3.5 text-[#68756e]">{new Date(o.scheduled_pickup).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      </div>
      )}
    </div>
  );
}
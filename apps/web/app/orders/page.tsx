"use client";

import { useEffect, useState } from "react";
import { Package, Clock, RefreshCw } from "lucide-react";
import { fetchJson } from "@/lib/api";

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

  useEffect(() => {
    fetchJson<Order[]>("/api/v1/orders")
      .then((data) => { setOrders(data); setLoading(false); })
      .catch(console.error);
  }, []);

  const statusColor = (status: string) => {
    switch (status) {
      case "pending": return "bg-amber-100 text-amber-700";
      case "assigned": return "bg-blue-100 text-blue-700";
      case "picked_up": return "bg-purple-100 text-purple-700";
      case "in_transit": return "bg-indigo-100 text-indigo-700";
      case "delivered": return "bg-green-100 text-green-700";
      case "delayed": return "bg-red-100 text-red-700";
      default: return "bg-gray-100 text-gray-700";
    }
  };

  const priorityColor = (priority: string) => {
    switch (priority) {
      case "express": return "bg-red-500";
      case "high": return "bg-orange-500";
      case "normal": return "bg-blue-500";
      default: return "bg-gray-500";
    }
  };

  if (loading) return <div className="max-w-7xl mx-auto py-10 text-center">Loading orders...</div>;

  return (
    <div className="max-w-7xl mx-auto py-10 px-4">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Order Control</h1>
        <button className="flex items-center gap-2 text-sm hover:underline"><RefreshCw className="w-4 h-4" /> Refresh</button>
      </div>

      <div className="bg-card border rounded-xl p-6 shadow-sm overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b text-muted-foreground">
              <th className="pb-3 font-medium">Order #</th>
              <th className="pb-3 font-medium">Customer</th>
              <th className="pb-3 font-medium">Route</th>
              <th className="pb-3 font-medium">Status</th>
              <th className="pb-3 font-medium">Priority</th>
              <th className="pb-3 font-medium">Weight</th>
              <th className="pb-3 font-medium">Scheduled</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id} className="border-b hover:bg-muted/50 transition-colors">
                <td className="py-3 font-medium">{o.order_number}</td>
                <td className="py-3 text-muted-foreground">{o.customer}</td>
                <td className="py-3 text-muted-foreground">{o.origin} → {o.destination}</td>
                <td className="py-3"><span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColor(o.status)}`}>{o.status.replace("_", " ")}</span></td>
                <td className="py-3"><span className={`px-2 py-1 rounded-full text-xs font-medium ${priorityColor(o.priority)}`} className="text-white">{o.priority}</span></td>
                <td className="py-3 text-muted-foreground">{o.weight_kg.toLocaleString()} kg</td>
                <td className="py-3 text-muted-foreground">{new Date(o.scheduled_pickup).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
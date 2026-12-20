"use client";

import { useEffect, useState } from "react";
import { Warehouse, Package, RefreshCw } from "lucide-react";
import { fetchJson } from "@/lib/api";

interface WarehouseData {
  id: string;
  name: string;
  location: string;
  capacity: number;
  current_utilization: number;
  status: string;
}

interface Dock {
  id: string;
  dock_number: number;
  status: string;
}

export default function WarehousePage() {
  const [warehouses, setWarehouses] = useState<WarehouseData[]>([]);
  const [docks, setDocks] = useState<Dock[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetchJson<WarehouseData[]>("/api/v1/warehouse"),
      fetchJson<Dock[]>("/api/v1/warehouse/docks"),
    ]).then(([wh, dk]) => {
      setWarehouses(wh);
      setDocks(dk);
      setLoading(false);
    }).catch(console.error);
  }, []);

  const whStatusColor = (status: string) => {
    switch (status) {
      case "normal": return "bg-green-100 text-green-700";
      case "congested": return "bg-red-100 text-red-700";
      default: return "bg-amber-100 text-amber-700";
    }
  };

  const dockStatusColor = (status: string) => {
    switch (status) {
      case "available": return "bg-green-100 text-green-700";
      case "occupied": return "bg-red-100 text-red-700";
      case "reserved": return "bg-amber-100 text-amber-700";
      default: return "bg-gray-100 text-gray-700";
    }
  };

  if (loading) return <div className="max-w-7xl mx-auto py-10 text-center">Loading warehouse data...</div>;

  return (
    <div className="max-w-7xl mx-auto py-10 px-4">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Warehouse Operations</h1>
        <button className="flex items-center gap-2 text-sm hover:underline"><RefreshCw className="w-4 h-4" /> Refresh</button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {warehouses.map((wh) => (
          <div key={wh.id} className="bg-card border rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Warehouse className="w-5 h-5 text-logistics-600" />
                <span className="font-semibold">{wh.name}</span>
              </div>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${whStatusColor(wh.status)}`}>
                {wh.status.replace("_", " ")}
              </span>
            </div>
            <p className="text-sm text-muted-foreground mb-4">{wh.location}</p>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Capacity</span>
                <span className="font-medium">{wh.capacity}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Utilization</span>
                <span className="font-medium">{wh.current_utilization}</span>
              </div>
              <div className="w-full bg-muted/50 rounded-full h-2">
                <div className={`bg-logistics-600 h-2 rounded-full`} style={{ width: `${(wh.current_utilization / wh.capacity) * 100}%` }}></div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-card border rounded-xl p-6 shadow-sm">
        <h3 className="font-semibold mb-4 flex items-center gap-2">
          <Package className="w-4 h-4" /> Dock Doors
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b text-muted-foreground">
                <th className="pb-3 font-medium">Warehouse</th>
                <th className="pb-3 font-medium">Dock #</th>
                <th className="pb-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {docks.map((d) => {
                const wh = warehouses.find(w => whDockBelongsTo(w.id, d.id));
                return (
                  <tr key={d.id} className="border-b">
                    <td className="py-3 text-muted-foreground">{wh ? wh.name : "Unknown"}</td>
                    <td className="py-3 font-medium">#{d.dock_number}</td>
                    <td className="py-3"><span className={`px-2 py-1 rounded-full text-xs font-medium ${dockStatusColor(d.status)}`}>{d.status.replace("_", " ")}</span></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function whDockBelongsTo(whId: string, dockId: string): boolean {
  return true;
}
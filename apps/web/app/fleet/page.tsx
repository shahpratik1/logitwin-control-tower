"use client";

import { useEffect, useState } from "react";
import { Truck, MapPin, Clock, RefreshCw, AlertTriangle, CheckCircle } from "lucide-react";
import { fetchJson } from "@/lib/api";

interface Vehicle {
  id: string;
  license_plate: string;
  vehicle_type: string;
  status: string;
  lat: number;
  lng: number;
  eta: string | null;
  driver_name: string | null;
  fuel_level: number;
}

export default function FleetPage() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchJson<Vehicle[]>("/api/v1/fleet")
      .then((data) => { setVehicles(data); setLoading(false); })
      .catch(console.error);
  }, []);

  const statusConfig: Record<string, { color: string; bg: string }> = {
  en_route: { color: "text-blue-700", bg: "bg-blue-100" },
  loading: { color: "text-amber-700", bg: "bg-amber-100" },
  unloading: { color: "text-purple-700", bg: "bg-purple-100" },
  maintenance: { color: "text-red-700", bg: "bg-red-100" },
  offline: { color: "text-slate-700", bg: "bg-slate-100" },
};

  const stats = {
    total: vehicles.length,
    active: vehicles.filter(v => v.status === "en_route").length,
    delayed: vehicles.filter(v => v.status === "maintenance").length,
    avgFuel: vehicles.length > 0 ? Math.round(vehicles.reduce((sum, v) => sum + v.fuel_level, 0) / vehicles.length) : 0,
  };

  const statusColor = (status: string) => {
    const cfg = statusConfig[status];
    return cfg ? `${cfg.bg} ${cfg.color}` : "bg-slate-100 text-slate-700";
  };

  if (loading) return <div className="max-w-7xl mx-auto py-10 text-center">Loading fleet...</div>;

  return (
    <div className="max-w-7xl mx-auto py-10 px-4">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Fleet Management</h1>
        <button className="flex items-center gap-2 text-sm hover:underline"><RefreshCw className="w-4 h-4" /> Refresh</button>
      </div>

      <div className="bg-card border rounded-xl p-6 shadow-sm overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b text-muted-foreground">
              <th className="pb-3 font-medium">Vehicle</th>
              <th className="pb-3 font-medium">Type</th>
              <th className="pb-3 font-medium">Status</th>
              <th className="pb-3 font-medium">Position</th>
              <th className="pb-3 font-medium">ETA</th>
              <th className="pb-3 font-medium">Driver</th>
              <th className="pb-3 font-medium">Fuel</th>
            </tr>
          </thead>
          <tbody>
            {vehicles.map((v) => (
              <tr key={v.id} className="border-b hover:bg-muted/50 transition-colors">
                <td className="py-3">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-logistics-600"></div>
                    <span className="font-medium">{v.license_plate}</span>
                  </div>
                </td>
                <td className="py-3 text-muted-foreground">{v.vehicle_type}</td>
                <td className="py-3"><span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColor(v.status)}`}>{v.status.replace("_", " ")}</span></td>
                <td className="py-3 text-muted-foreground">{v.lat.toFixed(4)}, {v.lng.toFixed(4)}</td>
                <td className="py-3 text-muted-foreground">{v.eta ? new Date(v.eta).toLocaleTimeString() : "—"}</td>
                <td className="py-3 text-muted-foreground">{v.driver_name || "—"}</td>
                <td className="py-3">
                  <div className="w-full bg-muted/50 rounded-full h-2">
                    <div className={`bg-logistics-600 h-2 rounded-full`} style={{ width: `${v.fuel_level}%` }}></div>
                  </div>
                  <span className="text-xs text-muted-foreground">{v.fuel_level.toFixed(0)}%</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
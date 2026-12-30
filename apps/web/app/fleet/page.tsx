"use client";

import { useCallback, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { Truck, RefreshCw } from "lucide-react";
import { fetchJson } from "@/lib/api";
import { SectionHeader } from "@/components/layout/section-header";

const FleetMap = dynamic(
  () => import("@/components/maps/fleet-map").then((module) => module.FleetMap),
  {
    ssr: false,
    loading: () => (
      <div role="status" className="h-[360px] animate-pulse bg-[#edf0eb] sm:h-[440px]">
        <span className="sr-only">Loading OpenStreetMap…</span>
      </div>
    ),
  },
);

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
  const [error, setError] = useState<string | null>(null);

  const loadVehicles = useCallback(async (showLoading = false) => {
    if (showLoading || vehicles.length === 0) setLoading(true);
    try {
      setVehicles(await fetchJson<Vehicle[]>("/api/v1/fleet"));
      setError(null);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Fleet data could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, [vehicles.length]);

  useEffect(() => { void loadVehicles(); }, [loadVehicles]);

  useEffect(() => {
    const interval = window.setInterval(() => {
      void loadVehicles();
    }, 10000);
    return () => window.clearInterval(interval);
  }, [loadVehicles]);

  const statusConfig: Record<string, { color: string; bg: string }> = {
    en_route: { color: "text-[#3f624a]", bg: "bg-[#edf3ee]" },
    loading: { color: "text-[#8a642c]", bg: "bg-[#fff5e5]" },
    unloading: { color: "text-[#66527c]", bg: "bg-[#f1eef7]" },
    maintenance: { color: "text-[#8b4932]", bg: "bg-[#fff0ec]" },
    offline: { color: "text-[#59675e]", bg: "bg-[#f1f3f0]" },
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

  return (
    <div>
      <SectionHeader
        eyebrow="Operations · Transport"
        title="Fleet management"
        description="Monitor vehicle status, location and readiness across the network."
        action={
          <button onClick={() => void loadVehicles(true)} disabled={loading} className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-[#dfe4dd] bg-white px-3 text-sm font-medium text-[#43554a] hover:bg-[#f8faf7] disabled:cursor-wait disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c96f4a]">
            <RefreshCw aria-hidden="true" className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} /> Refresh
          </button>
        }
      />

      {error && (
        <div role="alert" className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#edc8ba] bg-[#fff7f3] px-4 py-3 text-sm text-[#8b4932]">
          <span>Fleet data is unavailable: {error}</span>
          <button onClick={() => void loadVehicles()} className="min-h-9 rounded-lg px-3 font-medium hover:bg-[#f9e8e0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c96f4a]">Try again</button>
        </div>
      )}

      {vehicles.length > 0 && (
        <section aria-labelledby="fleet-map-title" className="mb-5 overflow-hidden rounded-xl border border-[#e5e8e2] bg-white shadow-[0_1px_3px_rgba(27,39,32,0.04)]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#edf0eb] px-5 py-4">
            <div>
              <h2 id="fleet-map-title" className="text-sm font-semibold text-[#2c3d33]">Fleet positions</h2>
              <p className="mt-0.5 text-xs text-[#626e66]">Vehicle coordinates from the operations API · refreshes every 10 seconds</p>
            </div>
            <span className="rounded-full bg-[#edf3ee] px-2.5 py-1 text-xs font-medium text-[#436750]">{vehicles.length} vehicles mapped</span>
          </div>
          <FleetMap vehicles={vehicles} />
        </section>
      )}

      {loading && vehicles.length === 0 ? (
        <div role="status" className="rounded-xl border border-[#e5e8e2] bg-white p-8 text-sm text-[#68756e]">Loading fleet data…</div>
      ) : vehicles.length === 0 && !error ? (
        <div className="rounded-xl border border-dashed border-[#d6ddd5] bg-white p-10 text-center">
          <Truck aria-hidden="true" className="mx-auto h-8 w-8 text-[#829187]" />
          <h2 className="mt-3 font-semibold text-[#33463a]">No vehicles to display</h2>
          <p className="mt-1 text-sm text-[#626e66]">Real mode needs connected fleet records. Switch to simulation mode to load a sample dataset.</p>
          <a href="/simulation" className="mt-4 inline-flex min-h-10 items-center rounded-lg bg-[#294337] px-4 text-sm font-medium text-white hover:bg-[#20372b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c96f4a] focus-visible:ring-offset-2">Open simulation settings</a>
        </div>
      ) : vehicles.length > 0 && (
      <div className="overflow-hidden rounded-xl border border-[#e5e8e2] bg-white shadow-[0_1px_3px_rgba(27,39,32,0.04)]">
        <div className="flex items-center justify-between border-b border-[#edf0eb] px-5 py-4">
          <div>
            <h2 className="text-sm font-semibold text-[#2c3d33]">Vehicles</h2>
            <p className="mt-0.5 text-xs text-[#626e66]">{vehicles.length} {vehicles.length === 1 ? "vehicle" : "vehicles"} in the current fleet view</p>
          </div>
          {loading && <span role="status" className="text-xs text-[#626e66]">Updating…</span>}
        </div>
        <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-[#f8f9f6]">
            <tr className="border-b border-[#edf0eb] text-xs text-[#6e7a72]">
              <th scope="col" className="whitespace-nowrap px-5 py-3 font-medium">Vehicle</th>
              <th scope="col" className="whitespace-nowrap px-4 py-3 font-medium">Type</th>
              <th scope="col" className="whitespace-nowrap px-4 py-3 font-medium">Status</th>
              <th scope="col" className="whitespace-nowrap px-4 py-3 font-medium">Position</th>
              <th scope="col" className="whitespace-nowrap px-4 py-3 font-medium">ETA</th>
              <th scope="col" className="whitespace-nowrap px-4 py-3 font-medium">Driver</th>
              <th scope="col" className="whitespace-nowrap px-4 py-3 font-medium">Fuel</th>
            </tr>
          </thead>
          <tbody>
            {vehicles.map((v) => (
              <tr key={v.id} className="border-b border-[#edf0eb] text-sm last:border-0 hover:bg-[#fafbf9]">
                <td className="whitespace-nowrap px-5 py-3.5">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-[#668b6f]" />
                    <span className="font-medium">{v.license_plate}</span>
                  </div>
                </td>
                <td className="whitespace-nowrap px-4 py-3.5 text-[#68756e]">{v.vehicle_type}</td>
                <td className="whitespace-nowrap px-4 py-3.5"><span className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${statusColor(v.status)}`}>{v.status.replaceAll("_", " ")}</span></td>
                <td className="whitespace-nowrap px-4 py-3.5 text-[#68756e]">{v.lat.toFixed(4)}, {v.lng.toFixed(4)}</td>
                <td className="whitespace-nowrap px-4 py-3.5 text-[#68756e]">{v.eta ? new Date(v.eta).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "—"}</td>
                <td className="whitespace-nowrap px-4 py-3.5 text-[#68756e]">{v.driver_name || "—"}</td>
                <td className="min-w-32 px-4 py-3.5">
                  <div className="flex items-center gap-2">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#edf0eb]">
                      <div className="h-full rounded-full bg-[#668b6f]" style={{ width: `${Math.min(100, Math.max(0, v.fuel_level))}%` }} />
                    </div>
                    <span className="w-9 text-right text-xs text-[#68756e]">{v.fuel_level.toFixed(0)}%</span>
                  </div>
                </td>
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
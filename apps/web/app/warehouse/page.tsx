"use client";

import { useCallback, useEffect, useState } from "react";
import { Warehouse, Package, RefreshCw } from "lucide-react";
import { fetchJson } from "@/lib/api";
import { SectionHeader } from "@/components/layout/section-header";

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
  warehouse_id: string;
  dock_number: number;
  status: string;
}

export default function WarehousePage() {
  const [warehouses, setWarehouses] = useState<WarehouseData[]>([]);
  const [docks, setDocks] = useState<Dock[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadWarehouse = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [wh, dk] = await Promise.all([
        fetchJson<WarehouseData[]>("/api/v1/warehouse"),
        fetchJson<Dock[]>("/api/v1/warehouse/docks"),
      ]);
      setWarehouses(wh);
      setDocks(dk);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Warehouse data could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void loadWarehouse(); }, [loadWarehouse]);

  const whStatusColor = (status: string) => {
    switch (status) {
      case "normal": return "bg-[#edf3ee] text-[#436750]";
      case "congested": return "bg-[#fff0ec] text-[#8b4932]";
      default: return "bg-[#fff5e5] text-[#8a642c]";
    }
  };

  const dockStatusColor = (status: string) => {
    switch (status) {
      case "available": return "bg-[#edf3ee] text-[#436750]";
      case "occupied": return "bg-[#fff0ec] text-[#8b4932]";
      case "reserved": return "bg-[#fff5e5] text-[#8a642c]";
      default: return "bg-[#f1f3f0] text-[#59675e]";
    }
  };

  return (
    <div>
      <SectionHeader
        eyebrow="Operations · Intralogistics"
        title="Warehouse operations"
        description="Review site capacity and dock availability to keep inbound and outbound work moving."
        action={
          <button onClick={() => void loadWarehouse()} disabled={loading} className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-[#dfe4dd] bg-white px-3 text-sm font-medium text-[#43554a] hover:bg-[#f8faf7] disabled:cursor-wait disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c96f4a]">
            <RefreshCw aria-hidden="true" className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} /> Refresh
          </button>
        }
      />
      {error && (
        <div role="alert" className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#edc8ba] bg-[#fff7f3] px-4 py-3 text-sm text-[#8b4932]">
          <span>Warehouse data is unavailable: {error}</span>
          <button onClick={() => void loadWarehouse()} className="min-h-9 rounded-lg px-3 font-medium hover:bg-[#f9e8e0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c96f4a]">Try again</button>
        </div>
      )}
      {loading && warehouses.length === 0 ? (
        <div role="status" className="rounded-xl border border-[#e5e8e2] bg-white p-8 text-sm text-[#68756e]">Loading warehouse data…</div>
      ) : warehouses.length === 0 && !error ? (
        <div className="rounded-xl border border-dashed border-[#d6ddd5] bg-white p-10 text-center">
          <Warehouse aria-hidden="true" className="mx-auto h-8 w-8 text-[#829187]" />
          <h2 className="mt-3 font-semibold text-[#33463a]">No warehouse sites to display</h2>
          <p className="mt-1 text-sm text-[#626e66]">Real mode needs connected warehouse records. Switch to simulation mode to load sample sites and docks.</p>
          <a href="/simulation" className="mt-4 inline-flex min-h-10 items-center rounded-lg bg-[#294337] px-4 text-sm font-medium text-white hover:bg-[#20372b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c96f4a] focus-visible:ring-offset-2">Open simulation settings</a>
        </div>
      ) : warehouses.length > 0 && (
      <>
      <div className="mb-7 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {warehouses.map((wh) => {
          const utilization = wh.capacity > 0
            ? Math.min(100, Math.max(0, (wh.current_utilization / wh.capacity) * 100))
            : 0;
          return (
          <article key={wh.id} className="rounded-xl border border-[#e5e8e2] bg-white p-5 shadow-[0_1px_3px_rgba(27,39,32,0.04)]">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Warehouse aria-hidden="true" className="h-5 w-5 text-[#53785d]" />
                <h2 className="font-semibold text-[#2c3d33]">{wh.name}</h2>
              </div>
              <span className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${whStatusColor(wh.status)}`}>
                {wh.status.replace("_", " ")}
              </span>
            </div>
            <p className="mb-5 text-sm text-[#626e66]">{wh.location}</p>
            <div className="space-y-4">
              <div className="flex justify-between text-sm">
                <span className="text-[#626e66]">Current utilization</span>
                <span className="font-semibold text-[#3d5144]">{utilization.toFixed(0)}%</span>
              </div>
              <div role="progressbar" aria-label={`${wh.name} utilization`} aria-valuenow={utilization} aria-valuemin={0} aria-valuemax={100} className="h-2 overflow-hidden rounded-full bg-[#edf0eb]">
                <div className="h-full rounded-full bg-[#668b6f]" style={{ width: `${utilization}%` }} />
              </div>
              <div className="flex justify-between border-t border-[#edf0eb] pt-3 text-xs">
                <span className="text-[#626e66]">Site capacity</span>
                <span className="font-medium text-[#53645a]">{wh.capacity.toLocaleString()}</span>
              </div>
            </div>
          </article>
          );
        })}
      </div>

      <section className="overflow-hidden rounded-xl border border-[#e5e8e2] bg-white shadow-[0_1px_3px_rgba(27,39,32,0.04)]">
        <div className="flex items-center justify-between border-b border-[#edf0eb] px-5 py-4">
          <div>
            <h2 className="flex items-center gap-2 text-sm font-semibold text-[#2c3d33]"><Package aria-hidden="true" className="h-4 w-4 text-[#53785d]" /> Dock doors</h2>
            <p className="mt-0.5 text-xs text-[#626e66]">{docks.length} dock positions across the listed sites</p>
          </div>
          {loading && <span role="status" className="text-xs text-[#626e66]">Updating…</span>}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-[#f8f9f6]">
              <tr className="border-b border-[#edf0eb] text-xs text-[#6e7a72]">
                <th scope="col" className="px-5 py-3 font-medium">Warehouse</th>
                <th scope="col" className="px-4 py-3 font-medium">Dock #</th>
                <th scope="col" className="px-4 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {docks.map((d) => {
                const wh = warehouses.find((w) => w.id === d.warehouse_id);
                return (
                  <tr key={d.id} className="border-b border-[#edf0eb] text-sm last:border-0">
                    <td className="px-5 py-3.5 text-[#68756e]">{wh ? wh.name : "Unassigned site"}</td>
                    <td className="px-4 py-3.5 font-medium text-[#33463a]">#{d.dock_number}</td>
                    <td className="px-4 py-3.5"><span className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${dockStatusColor(d.status)}`}>{d.status.replace("_", " ")}</span></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {docks.length === 0 && <p className="px-5 py-6 text-sm text-[#626e66]">No dock doors are registered for these sites.</p>}
      </section>
      </>
      )}
    </div>
  );
}
"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, DoorClosed, DoorOpen, FastForward, RotateCcw } from "lucide-react";
import { fetchJson, postJson } from "@/lib/api";
import { SectionHeader } from "@/components/layout/section-header";

interface Zone {
  id: string;
  name: string;
  temperature_c: number;
  humidity_pct: number;
  min_temp_c: number;
  max_temp_c: number;
  status: "normal" | "warning" | "critical";
  dock_door: string | null;
  door_open: boolean;
}

interface Snapshot {
  warehouse: string;
  minute: number;
  step_minutes: number;
  door_open: boolean;
  door_open_minutes: number;
  excursion_minutes: number;
  zones: Zone[];
  alerts: { severity: "warning" | "critical"; message: string }[];
  batches: { batch_number: string; product: string; zone: string; units: number; expiry: string; status: string }[];
  history: { minute: number; temperature_c: number; door_open: boolean }[];
}

const zoneStyles = {
  normal: "border-[#dfe4dd] bg-white",
  warning: "border-[#e2b45f] bg-[#fdf6e7]",
  critical: "border-[#c65a46] bg-[#fbebe7]",
};

const batchLabels: Record<string, { label: string; className: string }> = {
  ok: { label: "OK", className: "bg-[#edf3ed] text-[#3c6649]" },
  watch: { label: "Watch", className: "bg-[#fdf0d5] text-[#85590f]" },
  at_risk: { label: "At risk", className: "bg-[#f8ddd6] text-[#9a3322]" },
  quality_review: { label: "Hold for quality review", className: "bg-[#fdf0d5] text-[#85590f]" },
};

const buttonClass =
  "inline-flex min-h-10 items-center gap-2 rounded-lg border border-[#dfe4dd] bg-white px-3 text-sm font-medium text-[#3c6649] hover:bg-[#f1f5f0] disabled:cursor-wait disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c96f4a]";

function TemperatureChart({ history, limit }: { history: Snapshot["history"]; limit: number }) {
  const width = 600;
  const height = 160;
  const low = 2;
  const high = Math.max(12, ...history.map((point) => point.temperature_c));
  const x = (index: number) => (history.length < 2 ? 0 : (index / (history.length - 1)) * width);
  const y = (value: number) => height - ((value - low) / (high - low)) * height;

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="h-40 w-full" role="img" aria-label="Cold chain temperature over time">
      <line x1="0" x2={width} y1={y(limit)} y2={y(limit)} stroke="#c65a46" strokeDasharray="6 5" />
      <text x="4" y={y(limit) - 6} fontSize="12" fill="#9a3322">{limit} °C limit</text>
      <polyline
        points={history.map((point, index) => `${x(index)},${y(point.temperature_c)}`).join(" ")}
        fill="none"
        stroke="#294337"
        strokeWidth="2.5"
      />
    </svg>
  );
}

export default function EnvironmentPage() {
  const [data, setData] = useState<Snapshot | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetchJson<Snapshot>("/api/v1/environment")
      .then((snapshot) => active && setData(snapshot))
      .catch((loadError: unknown) => {
        if (active) setError(loadError instanceof Error ? loadError.message : "Sensor data could not be loaded.");
      });
    return () => { active = false; };
  }, []);

  const act = async (path: string, body: unknown = {}) => {
    setBusy(true);
    setError(null);
    try {
      setData(await postJson<Snapshot>(path, body));
    } catch (actionError) {
      setError(actionError instanceof Error ? actionError.message : "The scenario could not be updated.");
    } finally {
      setBusy(false);
    }
  };

  const coldZone = data?.zones[0];

  return (
    <div>
      <SectionHeader
        eyebrow="Operations · Controlled environments"
        title="Warehouse environment"
        description="Simulated temperature, humidity and dock door sensors. Leave a door open, watch the zone warm and see which batches are affected."
      />

      {error && (
        <p role="alert" className="mb-5 rounded-lg border border-[#c65a46] bg-[#fbebe7] p-3 text-sm text-[#9a3322]">{error}</p>
      )}

      {!data ? (
        !error && <p className="text-sm text-[#626e66]">Loading sensor data…</p>
      ) : (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" className={buttonClass} disabled={busy} onClick={() => act("/api/v1/environment/door", { open: !data.door_open })}>
              {data.door_open ? <DoorClosed aria-hidden="true" className="h-4 w-4" /> : <DoorOpen aria-hidden="true" className="h-4 w-4" />}
              {data.door_open ? "Close door D3" : "Open door D3"}
            </button>
            <button type="button" className={buttonClass} disabled={busy} onClick={() => act("/api/v1/environment/advance")}>
              <FastForward aria-hidden="true" className="h-4 w-4" /> Advance {data.step_minutes} minutes
            </button>
            <button type="button" className={buttonClass} disabled={busy} onClick={() => act("/api/v1/environment/reset")}>
              <RotateCcw aria-hidden="true" className="h-4 w-4" /> Reset
            </button>
            <span className="text-sm text-[#626e66]">
              {data.warehouse} · minute {data.minute} · door D3 {data.door_open ? `open for ${data.door_open_minutes} min` : "closed"}
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            {data.zones.map((zone) => (
              <section key={zone.id} className={`rounded-xl border p-5 ${zoneStyles[zone.status]}`}>
                <h2 className="text-sm font-semibold text-[#24352e]">{zone.name}</h2>
                <p className="mt-2 text-3xl font-semibold text-[#24352e]">{zone.temperature_c.toFixed(1)} °C</p>
                <p className="mt-1 text-xs text-[#626e66]">
                  Range {zone.min_temp_c} to {zone.max_temp_c} °C · humidity {Math.round(zone.humidity_pct)}%
                </p>
                <p className="mt-2 text-xs font-medium capitalize text-[#33463a]">{zone.status}</p>
              </section>
            ))}
          </div>

          <section aria-live="polite" className="rounded-xl border border-[#dfe4dd] bg-white p-5">
            <h2 className="mb-3 text-sm font-semibold text-[#24352e]">Alerts</h2>
            {data.alerts.length === 0 ? (
              <p className="flex items-center gap-2 text-sm text-[#3c6649]"><CheckCircle2 aria-hidden="true" className="h-4 w-4" /> No active alerts</p>
            ) : (
              <ul className="space-y-2">
                {data.alerts.map((alert) => (
                  <li key={alert.message} className={`flex items-start gap-2 text-sm ${alert.severity === "critical" ? "text-[#9a3322]" : "text-[#85590f]"}`}>
                    <AlertTriangle aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
                    <span><span className="font-semibold capitalize">{alert.severity}:</span> {alert.message}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {coldZone && (
            <section className="rounded-xl border border-[#dfe4dd] bg-white p-5">
              <h2 className="mb-3 text-sm font-semibold text-[#24352e]">Cold chain temperature</h2>
              <TemperatureChart history={data.history} limit={coldZone.max_temp_c} />
            </section>
          )}

          <section className="overflow-x-auto rounded-xl border border-[#dfe4dd] bg-white p-5">
            <h2 className="mb-3 text-sm font-semibold text-[#24352e]">Batches in this warehouse</h2>
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead className="text-xs text-[#626e66]">
                <tr>{["Batch", "Product", "Zone", "Units", "Expiry", "Status"].map((heading) => <th key={heading} className="py-2 pr-4 font-medium">{heading}</th>)}</tr>
              </thead>
              <tbody>
                {data.batches.map((batch) => (
                  <tr key={batch.batch_number} className="border-t border-[#eef0ec]">
                    <td className="py-2 pr-4 font-medium">{batch.batch_number}</td>
                    <td className="py-2 pr-4">{batch.product}</td>
                    <td className="py-2 pr-4">{batch.zone}</td>
                    <td className="py-2 pr-4">{batch.units}</td>
                    <td className="py-2 pr-4">{batch.expiry}</td>
                    <td className="py-2 pr-4">
                      <span className={`rounded-full px-2 py-1 text-xs font-medium ${batchLabels[batch.status]?.className ?? ""}`}>
                        {batchLabels[batch.status]?.label ?? batch.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </div>
      )}
    </div>
  );
}

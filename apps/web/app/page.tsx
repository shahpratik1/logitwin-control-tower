"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Clock, AlertTriangle, ShieldAlert, ShieldCheck, Truck, Warehouse,
  ArrowRight, Bot as BotIcon, Package,
  CheckCircle, Boxes,
} from "lucide-react";
import { GlassCard, GlassCardHeader } from "@/components/ui/glass-card";
import { GradientKPI } from "@/components/ui/gradient-kpi";
import { Navbar } from "@/components/nav/navbar";
import { fetchJson, postJson } from "@/lib/api";

interface Kpis {
  on_time_rate: number;
  capacity_utilization: number;
  active_vehicles: number;
  pending_orders: number;
  delay_alerts: number;
  warehouse_efficiency: number;
  mode: string;
}

export default function Dashboard() {
  const [kpis, setKpis] = useState<Kpis | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [mode, setMode] = useState("real");
  const [connected, setConnected] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [modeError, setModeError] = useState<string | null>(null);
  const [modeUpdating, setModeUpdating] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await fetchJson<Kpis>("/api/v1/kpis");
        setKpis(data);
        setMode(data.mode);
        setConnected(true);
        setLoadError(null);
      } catch (err) {
        setConnected(false);
        setLoadError(err instanceof Error ? err.message : "The operations overview could not be loaded.");
      } finally {
        setIsLoading(false);
      }
    };

    void load();
    const interval = setInterval(load, 10000);
    return () => clearInterval(interval);
  }, []);

  const toggleMode = async () => {
    const newMode = mode === "real" ? "simulation" : "real";
    setModeUpdating(true);
    setModeError(null);
    try {
      const response = await postJson<{ mode: string }>("/api/v1/simulation/mode", { mode: newMode });
      setMode(response.mode);
    } catch (err) {
      setModeError(err instanceof Error ? err.message : "The operating mode could not be changed.");
    } finally {
      setModeUpdating(false);
    }
  };

  return (
    <div
      className="min-h-screen bg-[#f5f6f3]"
    >
      <Navbar />

      <main style={{ maxWidth: "1440px", marginLeft: "auto", marginRight: "auto" }} className="md:ml-64 px-4 py-7 sm:px-6 lg:px-9 relative z-10">
        <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#9b4e30]">Operations · Network overview</p>
            <h1 className="text-3xl font-semibold tracking-[-0.035em] text-[#24352e]">Your network, at a glance</h1>
            <p className="mt-1 text-sm text-[#626e66]">Service, capacity and day-to-day logistics signals in one place.</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#dfe4dd] bg-white px-3 py-2 text-xs font-medium text-[#53665a]">
              <span className={`h-2 w-2 rounded-full ${isLoading ? "bg-[#d6a165]" : connected ? "bg-[#668b6f]" : "bg-[#bd7457]"}`} />
              {isLoading ? "Connecting to operations API" : connected ? "Connected to operations API" : "API connection unavailable"}
            </span>
            <button
              onClick={() => void toggleMode()}
              disabled={modeUpdating}
              aria-busy={modeUpdating}
              className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-[#dfe4dd] bg-white px-3 text-sm font-medium text-[#3c6649] hover:bg-[#f1f5f0] disabled:cursor-wait disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c96f4a]"
            >
              <BotIcon aria-hidden="true" className="h-4 w-4" />
              {mode === "simulation" ? "Switch to live mode" : "Enable digital twin"}
            </button>
          </div>
        </div>
        {(loadError || modeError) && (
          <div role="alert" className="mb-5 rounded-xl border border-[#edc8ba] bg-[#fff7f3] px-4 py-3 text-sm text-[#8b4932]">
            {loadError && <p>Operations metrics are unavailable: {loadError}</p>}
            {modeError && <p>Mode change failed: {modeError}</p>}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <AnimatePresence>
          {kpis ? (
            <>
              <motion.div key="kpi1" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                <GradientKPI
                  title="On-time delivery"
                  value={`${kpis.on_time_rate}%`}
                  icon={<Clock className="w-5 h-5" />}
                  gradient=""
                  subtitle="Delivery performance"
                />
              </motion.div>
              <motion.div key="kpi2" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ animationDelay: "100ms" }}>
                <GradientKPI
                  title="Capacity utilization"
                  value={`${kpis.capacity_utilization}%`}
                  icon={<Warehouse className="w-5 h-5" />}
                  gradient=""
                  subtitle={`Warehouse efficiency ${kpis.warehouse_efficiency}%`}
                />
              </motion.div>
              <motion.div key="kpi3" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ animationDelay: "200ms" }}>
                <GradientKPI
                  title="Active Vehicles"
                  value={kpis.active_vehicles}
                  icon={<Truck className="w-5 h-5" />}
                  gradient=""
                  subtitle="Fleet on the road"
                />
              </motion.div>
              <motion.div key="kpi4" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ animationDelay: "300ms" }}>
                <GradientKPI
                  title="Pending Orders"
                  value={kpis.pending_orders}
                  icon={<Package className="w-5 h-5" />}
                  gradient=""
                  subtitle="Awaiting dispatch"
                />
              </motion.div>
            </>
          ) : (
            <>
              {Array.from({ length: 4 }).map((_, i) => (
                <motion.div key={`skeleton-${i}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  <GlassCard padding="md" className="animate-pulse">
                    <div className="h-3 w-24 rounded-lg bg-slate-200 mb-4" />
                    <div className="h-8 w-32 rounded-lg bg-slate-200 mb-2" />
                    <div className="h-4 w-16 rounded-lg bg-slate-200" />
                  </GlassCard>
                </motion.div>
              ))}
            </>
          )}
        </AnimatePresence>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <GlassCard padding="md" className="lg:col-span-2 min-h-[440px] flex flex-col">
          <GlassCardHeader title="Fleet overview" subtitle="Current fleet volume from operations data" />
          <div className="relative flex flex-1 flex-col items-center justify-center overflow-hidden rounded-xl border border-[#e5e8e2] bg-[#f8f9f6] px-6 py-10 text-center">
            <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(rgba(41,67,55,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(41,67,55,0.04)_1px,transparent_1px)] bg-[size:32px_32px]" />
            <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-[#edf3ee] text-[#436750]">
              <Truck aria-hidden="true" className="h-7 w-7" />
            </div>
            <p className="relative mt-4 text-3xl font-semibold tracking-tight text-[#294337]">{kpis?.active_vehicles ?? "—"}</p>
            <p className="relative mt-1 text-sm text-[#626e66]">vehicles in the active fleet</p>
            <a href="/fleet" className="relative mt-5 inline-flex min-h-10 items-center gap-2 rounded-lg bg-[#294337] px-4 text-sm font-medium text-white hover:bg-[#20372b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c96f4a] focus-visible:ring-offset-2">
              View fleet <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </a>
          </div>
        </GlassCard>

        <GlassCard padding="md" className="min-h-[440px] flex flex-col">
          <GlassCardHeader title="Service at a glance" subtitle="Key network indicators" />
          <div className="flex-1 flex flex-col gap-4">
            <div className="flex items-center justify-between py-3 border-b border-white/30 pb-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-amber-100 flex items-center justify-center">
                  <Package className="w-4 h-4 text-amber-600" />
                </div>
                <div className="text-left">
                  <div className="text-lg font-bold text-slate-900">{kpis?.pending_orders || 0}</div>
                  <div className="text-xs text-slate-500 uppercase tracking-wider">Pending dispatch</div>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-between py-3 border-b border-white/30 pb-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-blue-100 flex items-center justify-center">
                  <Truck className="w-4 h-4 text-blue-600" />
                </div>
                <div className="text-left">
                  <div className="text-lg font-bold text-slate-900">{kpis?.active_vehicles}</div>
                  <div className="text-xs text-slate-500 uppercase tracking-wider">Active vehicles</div>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-between py-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-emerald-100 flex items-center justify-center">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                </div>
                <div className="text-left">
                  <div className="text-lg font-bold text-slate-900">{kpis?.on_time_rate}%</div>
                  <div className="text-xs text-slate-500 uppercase tracking-wider">On-time delivery</div>
                </div>
              </div>
            </div>
            <a href="/orders" className="mt-auto inline-flex min-h-10 items-center gap-2 rounded-lg px-3 text-sm font-medium text-[#3c6649] hover:bg-[#f1f5f0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c96f4a]">
              View orders <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </a>
          </div>
        </GlassCard>

      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <GlassCard padding="md" className="min-h-[320px] flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Warehouse className="w-5 h-5 text-[#53785d]" />
              <span className="font-bold text-[#24352e]">Warehouse capacity</span>
            </div>
            <a href="/warehouse" className="inline-flex min-h-9 items-center gap-1 rounded-lg px-2 text-xs font-medium text-[#3c6649] hover:bg-[#f1f5f0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c96f4a]">All sites <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" /></a>
          </div>
          <div className="flex flex-1 flex-col justify-center">
            {isLoading ? (
              <div role="status" className="rounded-lg bg-[#f6f7f4] p-4 text-sm text-[#626e66]">Loading capacity snapshot…</div>
            ) : kpis ? (
              <>
                <div className="mb-2 flex items-center justify-between gap-3">
                  <span className="text-sm font-medium text-[#53665a]">Network utilization</span>
                  <span className="text-sm font-semibold text-[#436750]">{kpis.capacity_utilization}%</span>
                </div>
                <div role="progressbar" aria-label="Network capacity utilization" aria-valuenow={Math.min(100, Math.max(0, kpis.capacity_utilization))} aria-valuemin={0} aria-valuemax={100} className="h-2.5 overflow-hidden rounded-full bg-[#edf0eb]">
                  <div className="h-full rounded-full bg-[#668b6f] transition-[width] duration-500" style={{ width: `${Math.min(100, Math.max(0, kpis.capacity_utilization))}%` }} />
                </div>
                <p className="mt-3 text-xs leading-5 text-[#626e66]">Network-level snapshot from the operations KPI service. View individual site capacity in Warehouse.</p>
              </>
            ) : (
              <p className="rounded-lg border border-[#edc8ba] bg-[#fff7f3] p-4 text-sm text-[#8b4932]">Capacity data is unavailable.</p>
            )}
          </div>
        </GlassCard>

        <GlassCard padding="md" className="min-h-[320px] flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-amber-600" />
              <span className="font-bold text-[#24352e]">Active alerts</span>
            </div>
            <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${kpis?.delay_alerts ? "bg-[#fff0ec] text-[#8b4932]" : "bg-[#edf3ee] text-[#436750]"}`}>
              {kpis?.delay_alerts ?? "—"} active
            </span>
          </div>
          {isLoading ? (
            <div role="status" className="flex-1 rounded-lg bg-[#f6f7f4] p-4 text-sm text-[#626e66]">Loading alert summary…</div>
          ) : loadError ? (
            <p className="rounded-lg border border-[#edc8ba] bg-[#fff7f3] p-4 text-sm text-[#8b4932]">Alert summary is unavailable until the operations API reconnects.</p>
          ) : kpis?.delay_alerts ? (
            <div className="flex flex-1 flex-col items-start justify-center rounded-lg border border-[#f1ddd5] bg-[#fff9f6] p-5">
              <AlertTriangle aria-hidden="true" className="h-6 w-6 text-[#a35435]" />
              <p className="mt-3 text-sm font-semibold text-[#713f2c]">{kpis.delay_alerts} delayed {kpis.delay_alerts === 1 ? "order" : "orders"}</p>
              <p className="mt-1 text-sm leading-5 text-[#626e66]">Review delayed shipments and their delivery schedules.</p>
              <a href="/orders" className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-lg px-3 text-sm font-medium text-[#8f482b] hover:bg-[#f8ece6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c96f4a]">
                Review orders <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </a>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center">
              <CheckCircle aria-hidden="true" className="w-8 h-8 text-[#668b6f] mb-3" />
              <p className="text-sm font-medium text-[#33463a]">No delayed orders</p>
              <p className="text-xs text-[#626e66]">The current KPI snapshot reports no delays.</p>
            </div>
          )}
        </GlassCard>
      </div>

      <section aria-labelledby="innovation-prompt-title" className="mt-6 flex flex-col gap-4 rounded-xl border border-[#dce5dc] bg-[#edf3ee] p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-[#436750]">
            <Boxes aria-hidden="true" className="h-[18px] w-[18px]" />
          </div>
          <div>
            <h2 id="innovation-prompt-title" className="text-sm font-semibold text-[#294337]">Connect emerging technology to real operations.</h2>
            <p className="mt-1 text-sm leading-5 text-[#607266]">Explore considered robotics and additive-manufacturing workflows alongside data, AI and process automation.</p>
          </div>
        </div>
        <a href="/innovation" className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-lg bg-[#294337] px-4 text-sm font-medium text-white hover:bg-[#20372b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c96f4a] focus-visible:ring-offset-2">
          Explore innovation <ArrowRight aria-hidden="true" className="h-4 w-4" />
        </a>
      </section>
      </main>

      <div className="md:ml-64 flex flex-col gap-2 border-t border-[#e5e8e2] px-4 py-6 text-xs text-[#626e66] sm:flex-row sm:items-center sm:justify-between">
        <span>LogiTwin · Connected logistics operations</span>
        <div className="flex flex-wrap items-center gap-4">
          <span>API: {isLoading ? "Connecting" : connected ? "Connected" : "Unavailable"}</span>
          <span>Mode: <span className="font-medium capitalize text-[#33463a]">{isLoading ? "—" : mode}</span></span>
        </div>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Clock, AlertTriangle, ShieldAlert, Truck, Warehouse,
  ArrowRight, Bot as BotIcon, Menu, X, MapPin, Package,
  LayoutDashboard, BarChart3, Activity, ShieldCheck,
} from "lucide-react";
import { GlassCard, GlassCardHeader } from "@/components/ui/glass-card";
import { GradientKPI } from "@/components/ui/gradient-kpi";
import { cn } from "@/lib/utils";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

interface Kpis {
  on_time_rate: number;
  capacity_utilization: number;
  active_vehicles: number;
  pending_orders: number;
  delay_alerts: number;
  warehouse_efficiency: number;
  mode: string;
}

interface Incident {
  type: string;
  severity?: string;
}

const navItems = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Fleet", href: "/fleet", icon: MapPin },
  { name: "Orders", href: "/orders", icon: Package },
  { name: "Warehouse", href: "/warehouse", icon: Warehouse },
  { name: "Simulation", href: "/simulation", icon: BotIcon },
];

export default function Dashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [kpis, setKpis] = useState<Kpis | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [mode, setMode] = useState("real");
  const [connected, setConnected] = useState(false);
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const pathname = usePathname();

  useEffect(() => {
    const load = async () => {
      try {
        const kpiRes = await fetch(`${API_BASE}/api/v1/kpis`);
        const data: Kpis = await kpiRes.json();
        setKpis(data);
        setMode(data.mode);
        const incRes = await fetch(`${API_BASE}/api/v1/incidents`).catch(() => null);
        const inc: Incident[] = incRes ? await incRes.json().catch(() => []) : [];
        setIncidents(Array.isArray(inc) ? inc : []);
        setConnected(true);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };

    load();
    const interval = setInterval(load, 10000);
    return () => clearInterval(interval);
  }, []);

  const toggleMode = async () => {
    const newMode = mode === "real" ? "simulation" : "real";
    await fetch(`${API_BASE}/api/v1/simulation/mode`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mode: newMode }),
    });
    setMode(newMode);
  };

  return (
    <div className="min-h-screen bg-gradient-mesh">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="fixed inset-0 z-0 pointer-events-none opacity-20"
      >
        <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full bg-indigo-200 blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] rounded-full bg-blue-100 blur-[120px]" />
        <div className="absolute top-[40%] left-[60%] w-[400px] h-[400px] rounded-full bg-purple-100 blur-[100px]" />
      </motion.div>

      <nav className="fixed top-0 left-0 right-0 z-40 glass-panel">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white shadow-xl flex items-center justify-center">
              <Truck className="w-5 h-5 text-indigo-600" />
            </div>
            <span className="font-bold text-xl tracking-tight text-slate-900">LogiTwin</span>
          </div>

          <div className="hidden md:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <a
                  key={item.name}
                  href={item.href}
                  className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-all ${
                    pathname === item.href
                      ? "bg-indigo-600 text-white shadow-lg"
                      : "text-slate-600 hover:bg-white hover:text-indigo-600"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.name}
                </a>
              );
            })}
          </div>

          <div className="flex items-center gap-3">
            <button
              className={`flex items-center gap-2 px-4 py-2 rounded-xl border text-sm font-medium transition-all ${
                mode === "simulation"
                  ? "bg-indigo-600 text-white border-indigo-600"
                  : "border-slate-200 bg-white/80 text-indigo-600 hover:bg-indigo-600 hover:text-white"
              }`}
              onClick={toggleMode}
            >
              <BotIcon className="w-4 h-4" />
              <span className="hidden sm:inline">
                {mode === "simulation" ? "Switch to Real" : "Enable Digital Twin"}
              </span>
            </button>
            <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-semibold text-xs shadow-lg shadow-indigo-200/40">
              JT
            </div>
          </div>

          <button className="md:hidden p-2 text-slate-600 hover:text-indigo-600" onClick={() => setSidebarOpen(true)}>
            <Menu className="w-5 h-5" />
          </button>
        </div>
      </nav>

      <main className="pt-16 pb-8 px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 mb-1">Control Tower</h1>
            <p className="text-slate-500 text-sm">Real-time logistics overview</p>
          </div>
          <div className="flex items-center gap-3">
            <div className={`w-2 h-2 rounded-full ${mode === "real" ? "bg-green-500" : "bg-indigo-500"}`} />
            <span className="text-sm font-medium text-slate-600">
              Mode: <span className="font-semibold text-slate-900 capitalize">{mode}</span>
            </span>
            <button
              onClick={toggleMode}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl border text-sm font-medium transition-all ${
                mode === "simulation"
                  ? "bg-indigo-600 text-white border-indigo-600"
                  : "border-slate-200 bg-white/80 text-indigo-600 hover:bg-indigo-600 hover:text-white"
              }`}
            >
              {mode === "simulation" ? (
                <>
                  <span>Real Mode</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              ) : (
                <>
                  <BotIcon className="w-4 h-4" />
                  <span>Digital Twin</span>
                </>
              )}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        <AnimatePresence>
          {kpis ? (
            <>
              <motion.div key="kpi1" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                <GradientKPI
                  title="On-Time Rate"
                  value={`${kpis.on_time_rate}%`}
                  trend={kpis.on_time_rate >= 90 ? "+2.1%" : "-2.1%"}
                  icon={<Clock className="w-5 h-5" />}
                  gradient="bg-gradient-to-br from-emerald-500 to-teal-600"
                  subtitle="Delivery performance"
                />
              </motion.div>
              <motion.div key="kpi2" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ animationDelay: "100ms" }}>
                <GradientKPI
                  title="Capacity Util."
                  value={`${kpis.capacity_utilization}%`}
                  trend="-1.2%"
                  icon={<Warehouse className="w-5 h-5" />}
                  gradient="bg-gradient-to-br from-indigo-500 to-purple-600"
                  subtitle="Warehouse efficiency"
                />
              </motion.div>
              <motion.div key="kpi3" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ animationDelay: "200ms" }}>
                <GradientKPI
                  title="Active Vehicles"
                  value={kpis.active_vehicles}
                  trend="+3"
                  icon={<Truck className="w-5 h-5" />}
                  gradient="bg-gradient-to-br from-blue-500 to-cyan-600"
                  subtitle="Fleet on the road"
                />
              </motion.div>
              <motion.div key="kpi4" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ animationDelay: "300ms" }}>
                <GradientKPI
                  title="Pending Orders"
                  value={kpis.pending_orders}
                  trend="-4"
                  icon={<Truck className="w-5 h-5" />}
                  gradient="bg-gradient-to-br from-amber-500 to-orange-600"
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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <GlassCard padding="md" className="h-[400px]">
          <GlassCardHeader title="Order Flow" subtitle="Pending → In Transit → Delivered" />
          <div className="flex items-center justify-between py-4">
            <div className="text-center flex-1">
              <div className="text-2xl font-bold text-slate-900">{kpis?.pending_orders || 0}</div>
              <div className="text-xs text-slate-500 uppercase tracking-wider">Pending</div>
            </div>
            <div className="flex items-center gap-1 px-2">
              <ArrowRight className="w-4 h-4 text-slate-300" />
              <ArrowRight className="w-4 h-4 text-slate-300" />
            </div>
            <div className="text-center flex-1">
              <div className="text-2xl font-bold text-slate-900">{kpis?.active_vehicles}</div>
              <div className="text-xs text-slate-500 uppercase tracking-wider">In Transit</div>
            </div>
          </div>
          <div className="h-1 bg-slate-100 rounded-full mx-4 my-4">
            <div className="h-full bg-gradient-to-r from-indigo-500 to-teal-500 rounded-full w-[75%]" />
          </div>
          <div className="flex items-center justify-between py-4">
            <div className="text-center flex-1">
              <div className="text-2xl font-bold text-emerald-600">{kpis?.on_time_rate}%</div>
              <div className="text-xs text-slate-500 uppercase tracking-wider">Delivered On-Time</div>
            </div>
          </div>
        </GlassCard>

        <GlassCard padding="md" className="h-[400px]">
          <GlassCardHeader title="Fleet Activity" subtitle="Last 7 days" />
          <div className="h-[300px] flex items-end gap-2 px-2">
            {[30, 45, 35, 50, 40, 55, 60].map((h, i) => (
              <div key={i} className="flex-1 flex flex-col items-center justify-end gap-1">
                <div className="w-full bg-indigo-200 rounded-t-sm transition-all duration-1000" style={{ height: `${h}%` }} />
                <span className="text-[10px] text-slate-400">{h}%</span>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <GlassCard padding="md" className="h-[320px]">
          <GlassCardHeader title="Warehouse Capacity" subtitle="UlM • Bremen • Hamburg" />
          <div className="space-y-4">
            <div>
              <div className="flex justify-between mb-1">
                <span className="text-sm font-medium text-slate-700">Warehouse Ulm</span>
                <span className="text-sm font-semibold text-slate-900">64%</span>
              </div>
              <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-indigo-500 rounded-full w-[64%]" />
              </div>
            </div>
            <div>
              <div className="flex justify-between mb-1">
                <span className="text-sm font-medium text-slate-700">Warehouse Bremen</span>
                <span className="text-sm font-semibold text-slate-900">45%</span>
              </div>
              <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-blue-500 rounded-full w-[45%]" />
              </div>
            </div>
            <div>
              <div className="flex justify-between mb-1">
                <span className="text-sm font-medium text-slate-700">Warehouse Hamburg</span>
                <span className="text-sm font-semibold text-slate-900">72%</span>
              </div>
              <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-purple-500 rounded-full w-[72%]" />
              </div>
            </div>
          </div>
        </GlassCard>

        <GlassCard padding="md" className="h-[320px]">
          <GlassCardHeader title="Alerts" subtitle="Incidents & warnings" />
          {incidents.length > 0 ? (
            <div className="space-y-3">
              {incidents.slice(0, 5).map((inc, i) => (
                <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-red-50 border border-red-100">
                  <AlertTriangle className="w-4 h-4 text-red-500 mt-0.5 shrink-0" />
                  <div className="flex-1">
                    <p className="text-sm text-slate-800">{inc.type}</p>
                    <p className="text-xs text-red-600">{inc.severity || "warning"}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <ShieldCheck className="w-10 h-10 text-green-500 mb-3" />
              <p className="text-sm text-slate-500">No active alerts</p>
              <p className="text-xs text-slate-400">All systems operating normally</p>
            </div>
          )}
        </GlassCard>
      </div>
      </main>

      <div className="flex items-center justify-between px-4 py-6 border-t border-white/40">
        <span className="text-xs text-slate-400">LogiTwin Control Tower</span>
        <div className="flex items-center gap-4 text-xs text-slate-400">
          <span>API: Connected</span>
          <span>DB: SQLite</span>
          <span>Mode: <span className={`font-medium capitalize ${mode}`}>{mode}</span></span>
        </div>
      </div>
    </div>
  );
}

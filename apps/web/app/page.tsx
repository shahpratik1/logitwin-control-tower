"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Clock, AlertTriangle, ShieldAlert, ShieldCheck, Truck, Warehouse,
  ArrowRight, Bot as BotIcon, Menu, X, MapPin, Package,
  LayoutDashboard, Search, Circle, CheckCircle, Map as MapIcon, ChevronRight,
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
  const [searchQuery, setSearchQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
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
    <div
      className="min-h-screen bg-gradient-mesh"
      style={{
        background: "linear-gradient(135deg, #f8fafc 0%, #f1f5f9 50%, #e2e8f0 100%)",
      }}
    >
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="fixed inset-0 z-0 pointer-events-none"
      >
        <div className="absolute top-[-10%] left-[-10%] w-[600px] h-[600px] rounded-full bg-indigo-500/30 blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] rounded-full bg-blue-500/30 blur-[120px]" />
        <div className="absolute top-[40%] left-[60%] w-[500px] h-[500px] rounded-full bg-purple-500/30 blur-[100px]" />
        <div className="absolute top-[20%] left-[20%] w-[400px] h-[400px] rounded-full bg-pink-500/20 blur-[80px]" />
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

          <div className="hidden sm:flex items-center gap-4 max-w-md w-full">
            <div className="flex-1 relative group">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search vehicles, orders, warehouses…"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchOpen(e.target.value.length > 0);
                }}
                onFocus={() => setSearchOpen(searchQuery.length > 0)}
                onBlur={() => setTimeout(() => setSearchOpen(false), 200)}
                className="w-full pl-10 pr-4 py-2 rounded-xl bg-white/60 backdrop-blur border border-white/30 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
              />
              {searchOpen && searchQuery.length > 0 && (
                <div className="absolute z-50 mt-1 w-full rounded-xl bg-white shadow-xl border border-white/50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
                  <div className="px-3 py-2 text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-white/30">
                    Results for "{searchQuery}"
                  </div>
                  <div className="py-1">
                    <a
                      href="/fleet"
                      className="flex items-center gap-3 px-3 py-2 text-sm text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 transition-colors border-b border-white/20 last:border-0"
                    >
                      <Truck className="w-4 h-4 text-slate-400" />
                      <span>Vehicle V-{searchQuery.padStart(3, "0")}</span>
                      <ChevronRight className="w-3 h-3 text-slate-400 ml-auto" />
                    </a>
                    <a
                      href="/orders"
                      className="flex items-center gap-3 px-3 py-2 text-sm text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 transition-colors border-b border-white/20 last:border-0"
                    >
                      <Package className="w-4 h-4 text-slate-400" />
                      <span>Order ORD-{searchQuery.padStart(4, "0")}</span>
                      <ChevronRight className="w-3 h-3 text-slate-400 ml-auto" />
                    </a>
                    <a
                      href="/warehouse"
                      className="flex items-center gap-3 px-3 py-2 text-sm text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 transition-colors"
                    >
                      <Warehouse className="w-4 h-4 text-slate-400" />
                      <span>Warehouse {searchQuery.toUpperCase()}</span>
                      <ChevronRight className="w-3 h-3 text-slate-400 ml-auto" />
                    </a>
                  </div>
                </div>
              )}
            </div>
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

      <main style={{ maxWidth: "1280px", marginLeft: "auto", marginRight: "auto" }} className="pt-16 pb-8 px-4 sm:px-6 lg:px-8 relative z-10">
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

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <GlassCard padding="md" className="lg:col-span-2 h-[520px] flex flex-col">
          <GlassCardHeader title="Live Fleet Map" subtitle="Real-time vehicle tracking across Europe" />
          <div className="flex-1 relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm shadow-slate-200/50">
            <div className="absolute top-4 left-4 z-10 flex items-center gap-2 bg-black/40 backdrop-blur px-3 py-1.5 rounded-full border border-white/20">
              <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              <span className="text-xs font-medium text-white tracking-tighter">LIVE</span>
              <span className="text-xs font-medium text-indigo-200">• {kpis?.active_vehicles || 0} vehicles</span>
            </div>
            <div className="absolute inset-0 opacity-10" style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)", backgroundSize: "40px 40px" }} />
            <div className="absolute top-1/4 left-1/4 transform -translate-x-1/2 -translate-y-1/2 group cursor-pointer hover:scale-110 transition-transform duration-300">
              <div className="w-10 h-10 bg-indigo-500 rounded-full shadow-lg shadow-indigo-500/50 flex items-center justify-center ring-4 ring-white ring-offset-2 ring-offset-indigo-900">
                <MapPin className="w-5 h-5 text-white" />
              </div>
              <div className="absolute -top-4 -left-1/2 w-px h-3 bg-red-500 animate-ping shadow-red-500/50" />
              <div className="absolute top-full left-1/2 -translate-x-1/2 mt-1 px-2 py-1 bg-white text-indigo-900 text-xs rounded shadow-lg whitespace-nowrap">V-012</div>
            </div>
            <div className="absolute top-1/3 left-2/3 transform -translate-x-1/2 -translate-y-1/2 group cursor-pointer hover:scale-110 transition-transform duration-300">
              <div className="w-10 h-10 bg-blue-500 rounded-full shadow-lg shadow-blue-500/50 flex items-center justify-center ring-4 ring-white ring-offset-2 ring-offset-indigo-900">
                <MapPin className="w-5 h-5 text-white" />
              </div>
              <div className="absolute -top-4 -left-1/2 w-px h-3 bg-amber-500 animate-ping shadow-amber-500/50" />
              <div className="absolute top-full left-1/2 -translate-x-1/2 mt-1 px-2 py-1 bg-white text-indigo-900 text-xs rounded shadow-lg whitespace-nowrap">V-045</div>
            </div>
            <div className="absolute bottom-1/4 left-1/3 transform -translate-x-1/2 -translate-y-1/2 group cursor-pointer hover:scale-110 transition-transform duration-300">
              <div className="w-10 h-10 bg-emerald-500 rounded-full shadow-lg shadow-emerald-500/50 flex items-center justify-center ring-4 ring-white ring-offset-2 ring-offset-indigo-900">
                <Package className="w-5 h-5 text-white" />
              </div>
              <div className="absolute -top-4 -left-1/2 w-px h-3 bg-green-500 animate-ping shadow-green-500/50" />
              <div className="absolute top-full left-1/2 -translate-x-1/2 mt-1 px-2 py-1 bg-white text-indigo-900 text-xs rounded shadow-lg whitespace-nowrap">WH-ULM</div>
            </div>
            <div className="absolute bottom-1/3 left-3/4 transform -translate-x-1/2 -translate-y-1/2 group cursor-pointer hover:scale-110 transition-transform duration-300">
              <div className="w-10 h-10 bg-purple-500 rounded-full shadow-lg shadow-purple-500/50 flex items-center justify-center ring-4 ring-white ring-offset-2 ring-offset-indigo-900">
                <MapPin className="w-5 h-5 text-white" />
              </div>
              <div className="absolute -top-4 -left-1/2 w-px h-3 bg-pink-500 animate-ping shadow-pink-500/50" />
              <div className="absolute top-full left-1/2 -translate-x-1/2 mt-1 px-2 py-1 bg-white text-indigo-900 text-xs rounded shadow-lg whitespace-nowrap">V-089</div>
            </div>
            <div className="absolute bottom-4 left-4 z-10 flex flex-col gap-1">
              <div className="flex items-center gap-2 px-2 py-1 rounded-lg bg-white/20 backdrop-blur-sm border border-white/10">
                <div className="w-2 h-2 rounded-full bg-indigo-400" />
                <span className="text-xs font-medium text-indigo-100">Active fleet</span>
              </div>
              <div className="flex items-center gap-2 px-2 py-1 rounded-lg bg-white/20 backdrop-blur-sm border border-white/10">
                <div className="w-2 h-2 rounded-full bg-green-400" />
                <span className="text-xs font-medium text-emerald-100">Operating normally</span>
              </div>
              <div className="flex items-center gap-2 px-2 py-1 rounded-lg bg-white/20 backdrop-blur-sm border border-white/10">
                <div className="w-2 h-2 rounded-full bg-amber-500" />
                <span className="text-xs font-medium text-amber-100">1 delayed</span>
              </div>
            </div>
          </div>
        </GlassCard>

        <GlassCard padding="md" className="h-[520px] flex flex-col">
          <GlassCardHeader title="Order Flow" subtitle="Pending → In Transit → Delivered" />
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
                <div className="text-right">
                  <div className="text-xl font-bold text-amber-600">12h</div>
                  <div className="text-xs text-amber-500">Avg wait</div>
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
                  <div className="text-xs text-slate-500 uppercase tracking-wider">In transit</div>
                </div>
                <div className="text-right">
                  <div className="text-xl font-bold text-blue-600">8</div>
                  <div className="text-xs text-blue-500">ETAs today</div>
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
                <div className="text-right">
                  <div className="text-xl font-bold text-emerald-600">▲2.1%</div>
                  <div className="text-xs text-emerald-500">vs last week</div>
                </div>
              </div>
            </div>
            <div className="mt-4 h-1 bg-slate-700/30 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-indigo-500 to-teal-500 rounded-full w-[75%] transition-all duration-1000" />
            </div>
          </div>
        </GlassCard>

      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <GlassCard padding="md" className="h-[320px] flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Warehouse className="w-5 h-5 text-indigo-600" />
              <span className="font-bold text-slate-900">Warehouse Capacity</span>
            </div>
            <span className="text-xs font-medium text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">Europe Network</span>
          </div>
          <div className="space-y-3">
            <div>
              <div className="flex justify-between mb-1">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-indigo-500" />
                  <span className="text-sm font-medium text-slate-700">Warehouse Ulm</span>
                </div>
                <span className="text-sm font-bold text-indigo-600">64%</span>
              </div>
              <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full w-[64%] transition-all duration-1000" />
              </div>
            </div>
            <div>
              <div className="flex justify-between mb-1">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-blue-500" />
                  <span className="text-sm font-medium text-slate-700">Warehouse Bremen</span>
                </div>
                <span className="text-sm font-bold text-blue-600">45%</span>
              </div>
              <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-blue-500 to-cyan-600 rounded-full w-[45%] transition-all duration-1000" />
              </div>
            </div>
            <div>
              <div className="flex justify-between mb-1">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-purple-500" />
                  <span className="text-sm font-medium text-slate-700">Warehouse Hamburg</span>
                </div>
                <span className="text-sm font-bold text-purple-600">72%</span>
              </div>
              <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-purple-500 to-pink-600 rounded-full w-[72%] transition-all duration-1000" />
              </div>
            </div>
            <div className="pt-2 border-t border-white/20">
              <div className="flex justify-between mb-1">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-emerald-500" />
                  <span className="text-sm font-medium text-slate-700">Network Average</span>
                </div>
                <span className="text-sm font-bold text-emerald-600">60.3%</span>
              </div>
              <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-emerald-500 to-teal-600 rounded-full w-[60.3%] transition-all duration-1000" />
              </div>
            </div>
          </div>
        </GlassCard>

        <GlassCard padding="md" className="h-[320px] flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-amber-600" />
              <span className="font-bold text-slate-900">Active Alerts</span>
            </div>
            <span className="text-xs font-medium {incidents.length > 0 ? 'text-red-600 bg-red-50' : 'text-emerald-600 bg-emerald-50'} px-2 py-0.5 rounded">
              {incidents.length} active
            </span>
          </div>
          {incidents.length > 0 ? (
            <div className="flex-1 overflow-y-auto space-y-2 pr-1">
              {incidents.slice(0, 5).map((inc, i) => (
                <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-red-50 border border-red-100 animate-in fade-in slide-in-from-left-2 duration-300">
                  <AlertTriangle className="w-4 h-4 text-red-500 mt-0.5 shrink-0" />
                  <div className="flex-1">
                    <p className="text-sm text-slate-800 font-medium">{inc.type}</p>
                    <p className="text-xs text-red-600">{inc.severity || "warning"}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center">
              <Circle className="w-12 h-12 text-green-500/20 mb-3" />
              <CheckCircle className="w-8 h-8 text-green-500 mb-3" />
              <p className="text-sm font-medium text-slate-900">All systems normal</p>
              <p className="text-xs text-slate-500">No incidents detected in the last 24h</p>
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

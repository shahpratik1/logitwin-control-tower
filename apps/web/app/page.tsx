"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Clock, AlertTriangle, ShieldAlert, Truck, Warehouse,
  ArrowRight, Bot as BotIcon, Menu, X, MapPin, Package,
  LayoutDashboard,
} from "lucide-react";
import { GlassCard, GlassCardHeader } from "@/components/ui/glass-card";
import { GradientKPI } from "@/components/ui/gradient-kpi";
import { SearchBar } from "@/components/ui/search-bar";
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

const searchResults = [
  {
    id: "ord-001",
    type: "order" as const,
    title: "ORD-2024-0847",
    subtitle: "Customer: Acme Corp • In Transit",
    href: "/orders",
    icon: <Truck className="w-4 h-4" />,
  },
  {
    id: "veh-012",
    type: "vehicle" as const,
    title: "Vehicle V-012",
    subtitle: "Route: A42 • On Time",
    href: "/fleet",
    icon: <Truck className="w-4 h-4" />,
  },
  {
    id: "wh-03",
    type: "warehouse" as const,
    title: "Warehouse Ulm",
    subtitle: "Capacity: 64% • 8 Docks",
    href: "/warehouse",
    icon: <Warehouse className="w-4 h-4" />,
  },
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
    <div className="min-h-screen bg-slate-50">
      {/* Desktop Header */}
      <nav className="fixed top-0 left-0 right-0 z-40 bg-white/70 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-500 to-blue-600 flex items-center justify-center shadow-lg shadow-indigo-200/50">
              <Truck className="w-5 h-5 text-white" />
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
                      ? "bg-indigo-600 text-white shadow-lg shadow-indigo-200/30"
                      : "text-slate-600 hover:bg-slate-100 hover:text-indigo-600"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.name}
                </a>
              );
            })}
          </div>

          <div className="flex items-center gap-3">
            <button className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 bg-white/80 backdrop-blur-sm text-sm font-medium text-indigo-600 hover:bg-indigo-600 hover:text-white transition-all">
              <BotIcon className="w-4 h-4" />
              Digital Twin
            </button>
            <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-semibold text-xs">
              JT
            </div>
          </div>

          <button
            className="md:hidden p-2 text-slate-600 hover:text-indigo-600"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>
      </nav>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/95 backdrop-blur-sm flex flex-col">
          <div className="px-6 py-4 flex items-center justify-between border-b border-white/10">
            <span className="text-xl font-bold text-white">LogiTwin</span>
            <button
              onClick={() => setSidebarOpen(false)}
              className="text-slate-300 hover:text-white"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
          <div className="px-6 py-6 space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <a
                  key={item.name}
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                    pathname === item.href
                      ? "bg-indigo-600/20 text-indigo-400"
                      : "text-slate-400 hover:bg-slate-800/50 hover:text-white"
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  {item.name}
                </a>
              );
            })}
          </div>
          <div className="mt-auto px-6 py-6">
            <button
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl border border-white/10 bg-white/5 text-indigo-400 hover:bg-white/10 transition-all"
              onClick={() => setSidebarOpen(false)}
            >
              <BotIcon className="w-5 h-5" />
              Digital Twin
            </button>
          </div>
        </div>
      )}

      <main className="pt-16 pb-8 px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <SearchBar results={searchResults} />
        </div>

        {incidents.length > 0 ? (
          <GlassCard padding="md" className="mb-6 border-l-4 border-red-500 bg-red-50/50 animate-in fade-in slide-in-from-top-2 duration-300">
            <GlassCardHeader title="Active Incidents" subtitle="Requires immediate attention" />
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-5 h-5 text-red-600" />
              <span className="text-sm text-slate-800">{incidents.length} vehicle(s) delayed or disrupted</span>
              <button className="ml-auto text-xs font-medium text-indigo-600 hover:text-indigo-800 underline underline-offset-4">
                View Details
              </button>
            </div>
          </GlassCard>
        ) : (
          <GlassCard padding="md" className="mb-6 border-l-4 border-green-500 bg-green-50/50 animate-in fade-in slide-in-from-top-2 duration-300">
            <GlassCardHeader title="All Systems Normal" subtitle="No active incidents" />
            <div className="flex items-center gap-3">
              <ShieldAlert className="w-5 h-5 text-green-600" />
              <span className="text-sm text-slate-800">All fleets operating within normal parameters</span>
            </div>
          </GlassCard>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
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
              <motion.div key="kpi2" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="transition-delay-75">
                <GradientKPI
                  title="Capacity Util."
                  value={`${kpis.capacity_utilization}%`}
                  trend="-1.2%"
                  icon={<Warehouse className="w-5 h-5" />}
                  gradient="bg-gradient-to-br from-indigo-500 to-purple-600"
                  subtitle="Warehouse efficiency"
                />
              </motion.div>
              <motion.div key="kpi3" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="transition-delay-150">
                <GradientKPI
                  title="Active Vehicles"
                  value={kpis.active_vehicles}
                  trend="+3"
                  icon={<Truck className="w-5 h-5" />}
                  gradient="bg-gradient-to-br from-blue-500 to-cyan-600"
                  subtitle="Fleet on the road"
                />
              </motion.div>
              <motion.div key="kpi4" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="transition-delay-225">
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

      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${mode === "real" ? "bg-green-500" : "bg-indigo-500"}`} />
          <span className="text-sm font-medium text-slate-600">
            Mode: <span className="font-semibold text-slate-900 capitalize">{mode}</span>
          </span>
        </div>
        <button
          onClick={toggleMode}
          className="flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 bg-white/80 backdrop-blur-sm text-sm font-medium text-indigo-600 hover:bg-indigo-600 hover:text-white transition-all"
        >
          {mode === "simulation" ? (
            <>
              <span>Switch to Real Mode</span>
              <ArrowRight className="w-4 h-4" />
            </>
          ) : (
            <>
              <BotIcon className="w-4 h-4" />
              <span>Enable Digital Twin</span>
            </>
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <QuickActionCard
          icon={<Truck className="w-5 h-5 text-indigo-600" />}
          title="Fleet Management"
          subtitle="20 vehicles • 18 operational"
          gradient="bg-gradient-to-br from-indigo-100 to-blue-100"
          textColor="text-indigo-600"
          href="/fleet"
        />
        <QuickActionCard
          icon={<Truck className="w-5 h-5 text-orange-600" />}
          title="Order Control"
          subtitle={`${kpis?.pending_orders || 0} pending`}
          gradient="bg-gradient-to-br from-orange-100 to-amber-100"
          textColor="text-orange-600"
          href="/orders"
        />
        <QuickActionCard
          icon={<Warehouse className="w-5 h-5 text-purple-600" />}
          title="Warehouse Ops"
          subtitle={`${kpis?.capacity_utilization || 0}% capacity`}
          gradient="bg-gradient-to-br from-purple-100 to-pink-100"
          textColor="text-purple-600"
          href="/warehouse"
        />
        <QuickActionCard
          icon={<Truck className="w-5 h-5 text-emerald-600" />}
          title="Digital Twin"
          subtitle={mode === "simulation" ? "Active" : "Standby"}
          gradient="bg-gradient-to-br from-emerald-100 to-teal-100"
          textColor="text-emerald-600"
          href="/simulation"
        />
      </div>
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/80 backdrop-blur-md border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 h-20 flex items-center justify-between">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <a
                key={item.name}
                href={item.href}
                className={`flex flex-col items-center gap-1 px-3 py-2 text-xs font-medium transition-all ${
                  pathname === item.href
                    ? "text-indigo-600"
                    : "text-slate-400 hover:text-indigo-600"
                }`}
              >
                <Icon className="w-5 h-5" />
                {item.name.length > 8 ? item.name.slice(0, 7) + "…" : item.name}
              </a>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

function QuickActionCard({ icon, title, subtitle, gradient, textColor, href }: { icon: React.ReactNode; title: string; subtitle: string; gradient: string; textColor: string; href: string }) {
  return (
    <a
      href={href}
      className={cn(
        "relative rounded-2xl p-6 overflow-hidden group hover:shadow-xl transition-all duration-300 border border-white/50 bg-white/80 backdrop-blur-sm"
      )}
    >
      <div className="absolute top-0 right-0 w-20 h-20 rounded-full {gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-2xl" />
      <div className="relative z-10 flex flex-col">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-white/80 backdrop-blur-sm mb-4 shadow-sm">
          {icon}
        </div>
        <h4 className="font-semibold text-slate-900 mb-1">{title}</h4>
        <p className="text-xs text-slate-500">{subtitle}</p>
        <div className="mt-6 flex items-center gap-1 text-sm font-medium {textColor}">
          Open <ArrowRight className="w-3 h-3" />
        </div>
      </div>
    </a>
  );
}

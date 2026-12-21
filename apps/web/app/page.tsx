"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  Truck, Clock, Package, Warehouse, AlertCircle,
  Activity, Monitor, ToggleLeft, ToggleRight, Bot, Link, LayoutDashboard,
} from "lucide-react";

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

export default function Dashboard() {
  const [kpis, setKpis] = useState<Kpis | null>(null);
  const [mode, setMode] = useState<string>("real");
  const [isSimulation, setIsSimulation] = useState(false);
  const [connected, setConnected] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    fetch(`${API_BASE}/kpis`)
      .then((r) => r.json())
      .then((data: Kpis) => {
        setKpis(data);
        setMode(data.mode);
        setIsSimulation(data.mode === "simulation");
      })
      .catch(console.error);
  }, []);

  const toggleMode = async () => {
    const newMode = isSimulation ? "real" : "simulation";
    await fetch(`${API_BASE}/simulation/mode`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mode: newMode }),
    });
    setIsSimulation(!isSimulation);
    setMode(newMode);
    setKpis((prev) => (prev ? { ...prev, mode: newMode } : null));
  };

  const tickSimulation = async () => {
    if (!isSimulation) return;
    await fetch(`${API_BASE}/simulation/tick`, { method: "POST" });
    fetch(`${API_BASE}/kpis`)
      .then((r) => r.json())
      .then((data: Kpis) => setKpis(data));
  };

  const navItems = [
    { name: "Dashboard", href: "/", icon: LayoutDashboard },
    { name: "Fleet", href: "/fleet", icon: Truck },
    { name: "Orders", href: "/orders", icon: Package },
    { name: "Warehouse", href: "/warehouse", icon: Warehouse },
    { name: "Simulation", href: "/simulation", icon: Bot },
  ];

  return (
    <div className="min-h-screen bg-background">
      <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur border-b">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-logistics-600 rounded-lg flex items-center justify-center">
                <Truck className="w-5 h-5 text-white" />
              </div>
              <span className="font-bold text-xl tracking-tight">LogiTwin</span>
            </div>
            <div className="hidden md:flex items-center gap-6 font-medium text-sm">
              {navItems.map((item) => (
                <a key={item.name} href={item.href}
                  className={`hover:text-logistics-600 transition-colors ${pathname === item.href ? "text-logistics-600 font-semibold" : "text-muted-foreground"}`}>
                  {item.name}
                </a>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-3 py-2 rounded-full border text-xs font-medium">
              <span className={`w-2 h-2 rounded-full ${connected ? "bg-green-500" : "bg-yellow-500 animate-pulse"}`}></span>
              <span>{connected ? "Live" : "Connecting"}</span>
            </div>
            <button onClick={toggleMode}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all ${isSimulation ? "bg-logistics-600 text-white shadow-lg" : "bg-secondary text-secondary-foreground"}`}>
              {isSimulation ? (
                <> <ToggleRight className="w-4 h-4" /> <span>Real Mode</span> </>
              ) : (
                <> <ToggleLeft className="w-4 h-4" /> <span>Digital Twin</span> </>
              )}
            </button>
          </div>
        </div>
      </nav>

      <main className="pt-20 px-4 pb-8">
        <div className="max-w-7xl mx-auto">
          <div className={`rounded-xl p-6 mb-8 ${isSimulation ? "bg-amber-50 border border-amber-200" : "bg-blue-50 border border-blue-200"}`}>
            <div className="flex items-center gap-3">
              {isSimulation ? (
                <div className="w-8 h-8 bg-amber-500 rounded-full flex items-center justify-center">
                  <Bot className="w-5 h-5 text-white" />
                </div>
              ) : (
                <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                  <Link className="w-5 h-5 text-white" />
                </div>
              )}
              <div>
                <h3 className="font-semibold text-logistics-900">
                  {isSimulation ? "🧬 Digital Twin Mode" : "🔴 Live API Mode"}
                </h3>
                <p className="text-sm text-logistics-600">
                  {isSimulation
                    ? "Running simulated logistics data."
                    : "Connected to live logistics API."}
                </p>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {isSimulation && (
                <button
                  onClick={tickSimulation}
                  className="px-4 py-2 bg-amber-600 text-white rounded-lg text-sm font-medium hover:bg-amber-700 transition-colors flex items-center gap-2"
                >
                  <Activity className="w-4 h-4" /> ⚡ Tick Simulation
                </button>
              )}
              <button onClick={() => router.push("/simulation")}
                className="px-4 py-2 border rounded-lg text-sm font-medium hover:bg-muted transition-colors">
                <Monitor className="w-4 h-4 mr-2" /> Advanced Controls
              </button>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
            {kpis && [
              { label: "On-Time Rate", value: `${kpis.on_time_rate}%`, icon: Clock, color: "text-green-600" },
              { label: "Capacity Util.", value: `${kpis.capacity_utilization}%`, icon: Warehouse, color: "text-blue-600" },
              { label: "Active Vehicles", value: kpis.active_vehicles, icon: Truck, color: "text-indigo-600" },
              { label: "Pending Orders", value: kpis.pending_orders, icon: Package, color: "text-orange-600" },
              { label: "Delay Alerts", value: kpis.delay_alerts, icon: AlertCircle, color: "text-red-600" },
              { label: "WH Efficiency", value: `${kpis.warehouse_efficiency}%`, icon: Activity, color: "text-purple-600" },
            ].map((item) => (
              <div key={item.label} className="bg-card p-5 rounded-xl border shadow-sm">
                <div className="flex items-center justify-between mb-2">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${item.color} bg-[${item.color}]/10`}>
                    <item.icon className="w-5 h-5" />
                  </div>
                  <span className="text-muted-foreground text-xs font-medium">MODE: {mode.toUpperCase()}</span>
                </div>
                <div className="flex items-baseline gap-1">
                  <span className="text-2xl font-bold">{item.value}</span>
                </div>
                <p className="text-xs text-muted-foreground mt-1">{item.label}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-8">
            <a href="/fleet" className="bg-card p-6 rounded-xl border hover:border-primary/50 transition-colors cursor-pointer group">
              <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600 group-hover:bg-blue-100 transition-colors mb-4">
                <Truck className="w-5 h-5" />
              </div>
              <h4 className="font-semibold mb-2">Fleet Management</h4>
              <p className="text-sm text-muted-foreground">Track vehicles, ETAs, and status</p>
            </a>
            <a href="/orders" className="bg-card p-6 rounded-xl border hover:border-primary/50 transition-colors cursor-pointer group">
              <div className="w-10 h-10 rounded-lg bg-orange-50 flex items-center justify-center text-orange-600 group-hover:bg-orange-100 transition-colors mb-4">
                <Package className="w-5 h-5" />
              </div>
              <h4 className="font-semibold mb-2">Order Control</h4>
              <p className="text-sm text-muted-foreground">Manage inbound/outbound orders</p>
            </a>
            <a href="/warehouse" className="bg-card p-6 rounded-xl border hover:border-primary/50 transition-colors cursor-pointer group">
              <div className="w-10 h-10 rounded-lg bg-purple-50 flex items-center justify-center text-purple-600 group-hover:bg-purple-100 transition-colors mb-4">
                <Warehouse className="w-5 h-5" />
              </div>
              <h4 className="font-semibold mb-2">Warehouse Ops</h4>
              <p className="text-sm text-muted-foreground">Dock doors and capacity</p>
            </a>
            <a href="/simulation" className="bg-card p-6 rounded-xl border hover:border-primary/50 transition-colors cursor-pointer group">
              <div className="w-10 h-10 rounded-lg bg-amber-50 flex items-center justify-center text-amber-600 group-hover:bg-amber-100 transition-colors mb-4">
                <Bot className="w-5 h-5" />
              </div>
              <h4 className="font-semibold mb-2">Digital Twin</h4>
              <p className="text-sm text-muted-foreground">Simulate and test scenarios</p>
            </a>
          </div>
        </div>
      </main>
    </div>
  );
}

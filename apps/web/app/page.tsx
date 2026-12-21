"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import {
  Truck, Clock, Package, Warehouse, AlertCircle,
  Activity, ToggleLeft, ToggleRight, Bot, LayoutDashboard,
  AlertTriangle, ShieldAlert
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

interface Incident {
  type: string;
}

export default function Dashboard() {
  const [kpis, setKpis] = useState<Kpis | null>(null);
  const [isSimulation, setIsSimulation] = useState(false);
  const [mode, setMode] = useState("real");
  const [connected, setConnected] = useState(false);
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const pathname = usePathname();

  useEffect(() => {
    let interval: NodeJS.Timeout;

    const load = async () => {
      try {
        const [kpiRes, incRes] = await Promise.all([
          fetch(`${API_BASE}/kpis`),
          fetch(`${API_BASE}/incidents`).catch(() => ({ json: () => [] }))
        ]);

        const data: Kpis = await kpiRes.json();
        setKpis(data);
        setMode(data.mode);
        setIsSimulation(data.mode === "simulation");

        const inc: Incident[] = await incRes.json().catch(() => []);
        setIncidents(Array.isArray(inc) ? inc : []);
        setConnected(true);
      } catch (err) {
        setConnected(false);
        console.error(err);
      }
    };

    load();
    interval = setInterval(load, 10000);
    return () => clearInterval(interval);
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
  };

  const tickSimulation = async () => {
    if (!isSimulation) return;
    await fetch(`${API_BASE}/simulation/tick`, { method: "POST" });
  };

  const navItems = [
    { name: "Dashboard", href: "/", icon: LayoutDashboard },
    { name: "Fleet", href: "/fleet", icon: Truck },
    { name: "Orders", href: "/orders", icon: Package },
    { name: "Warehouse", href: "/warehouse", icon: Warehouse },
    { name: "Simulation", href: "/simulation", icon: Bot },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="fixed top-0 left-0 right-0 z-40 bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-200">
                <Truck className="w-5 h-5 text-white" />
              </div>
              <span className="font-bold text-xl tracking-tight text-gray-900">LogiTwin</span>
            </div>
            <div className="hidden md:flex items-center gap-6 text-sm font-medium text-gray-600">
              {navItems.map((item) => (
                <a key={item.name} href={item.href}
                  className={`hover:text-blue-600 transition-colors ${
                    pathname === item.href ? "text-blue-600 font-semibold" : ""
                  }`}>
                  {item.name}
                </a>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-3 py-2 rounded-full border border-gray-200 bg-white shadow-sm">
              <span className={`w-2 h-2 rounded-full ${connected ? "bg-green-500" : "bg-yellow-400 animate-pulse"}`}></span>
              <span className={connected ? "text-green-600" : "text-yellow-600"} className="text-xs font-medium">
                {connected ? "Live" : "Connecting"}
              </span>
            </div>
            <button onClick={toggleMode}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium shadow-sm transition-all ${
                isSimulation
                  ? "bg-blue-600 text-white shadow-lg shadow-blue-200"
                  : "bg-gray-100 text-gray-600 border border-gray-200"
              }`}>
              {isSimulation ? (
                <> <ToggleRight className="w-4 h-4" /> <span>Real Mode</span> </>
              ) : (
                <> <ToggleLeft className="w-4 h-4" /> <span>Digital Twin</span> </>
              )}
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 pt-20">

        {incidents.length > 0 ? (
          <div className="bg-red-50 border border-red-100 rounded-xl p-4 mb-6 flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-red-600" />
            <div className="flex-1">
              <p className="text-sm font-medium text-red-800">{incidents.length} Active Incident(s)</p>
              <p className="text-xs text-red-600">{incidents.map(i => i.type).join(", ")}</p>
            </div>
            <button onClick={tickSimulation} className="text-xs bg-red-100 text-red-600 px-3 py-1 rounded hover:bg-red-200">
              Resolve
            </button>
          </div>
        ) : (
          <div className="bg-green-50 border border-green-100 rounded-xl p-4 mb-6 flex items-center gap-3">
            <ShieldAlert className="w-5 h-5 text-green-600" />
            <div className="flex-1">
              <p className="text-sm font-medium text-green-800">All Systems Normal</p>
              <p className="text-xs text-green-600">No active incidents</p>
            </div>
          </div>
        )}
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
            {kpis && [
              { label: "On-Time Rate", value: `${kpis.on_time_rate}%`, icon: Clock, color: "text-green-600" },
              { label: "Capacity Util.", value: `${kpis.capacity_utilization}%`, icon: Warehouse, color: "text-blue-600" },
              { label: "Active Vehicles", value: kpis.active_vehicles, icon: Truck, color: "text-indigo-600" },
              { label: "Pending Orders", value: kpis.pending_orders, icon: Package, color: "text-orange-600" },
              { label: "Delay Alerts", value: kpis.delay_alerts, icon: AlertCircle, color: "text-red-600" },
              { label: "WH Efficiency", value: `${kpis.warehouse_efficiency}%`, icon: Activity, color: "text-purple-600" },
            ].map((item) => (
              <div key={item.label} className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
                <div className="flex items-center justify-between mb-2">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${item.color} bg-[${item.color}]/10`}>
                    <item.icon className="w-5 h-5" />
                  </div>
                  <span className="text-gray-500 text-xs font-medium">MODE: {mode.toUpperCase()}</span>
                </div>
                <div className="flex items-baseline gap-1">
                  <span className="text-2xl font-bold text-gray-900">{item.value}</span>
                </div>
                <p className="text-xs text-gray-500 mt-1">{item.label}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-8">
            <a href="/fleet" className="bg-white p-6 rounded-xl border border-gray-200 hover:border-blue-200 hover:bg-blue-50 transition-colors">
              <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600 mb-4">
                <Truck className="w-5 h-5" />
              </div>
              <h4 className="font-semibold text-gray-900 mb-2">Fleet Management</h4>
              <p className="text-sm text-gray-500">Track vehicles, ETAs, and status</p>
            </a>
            <a href="/orders" className="bg-white p-6 rounded-xl border border-gray-200 hover:border-orange-200 hover:bg-orange-50 transition-colors">
              <div className="w-10 h-10 rounded-lg bg-orange-50 flex items-center justify-center text-orange-600 mb-4">
                <Package className="w-5 h-5" />
              </div>
              <h4 className="font-semibold text-gray-900 mb-2">Order Control</h4>
              <p className="text-sm text-gray-500">Manage inbound/outbound orders</p>
            </a>
            <a href="/warehouse" className="bg-white p-6 rounded-xl border border-gray-200 hover:border-purple-200 hover:bg-purple-50 transition-colors">
              <div className="w-10 h-10 rounded-lg bg-purple-50 flex items-center justify-center text-purple-600 mb-4">
                <Warehouse className="w-5 h-5" />
              </div>
              <h4 className="font-semibold text-gray-900 mb-2">Warehouse Ops</h4>
              <p className="text-sm text-gray-500">Dock doors and capacity</p>
            </a>
            <a href="/simulation" className="bg-white p-6 rounded-xl border border-gray-200 hover:border-amber-200 hover:bg-amber-50 transition-colors">
              <div className="w-10 h-10 rounded-lg bg-amber-50 flex items-center justify-center text-amber-600 mb-4">
                <Bot className="w-5 h-5" />
              </div>
              <h4 className="font-semibold text-gray-900 mb-2">Digital Twin</h4>
              <p className="text-sm text-gray-500">Simulate and test scenarios</p>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

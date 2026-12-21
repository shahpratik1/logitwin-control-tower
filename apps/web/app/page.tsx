"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import {
  Truck, Clock, Package, Warehouse, AlertCircle,
  Activity, Bot, LayoutDashboard,
  AlertTriangle, ShieldAlert, User, MapPin,
  BarChart3, TrendingUp, TrendingDown, ChevronRight,
} from "lucide-react";

import {
  Button, Card, CardContent, CardDescription, CardFooter,
  CardHeader, CardTitle, Badge, Separator, Skeleton, Alert,
} from "@/components/ui";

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

const kpiData = [
  { label: "On-Time Rate", value: "--%", icon: Clock, color: "text-green-600", bg: "bg-green-50", trend: "+2%" },
  { label: "Capacity Util.", value: "--%", icon: Warehouse, color: "text-blue-600", bg: "bg-blue-50", trend: "-1%" },
  { label: "Active Vehicles", value: "--", icon: Truck, color: "text-indigo-600", bg: "bg-indigo-50", trend: "+3" },
  { label: "Pending Orders", value: "--", icon: Package, color: "text-orange-600", bg: "bg-orange-50", trend: "-4" },
  { label: "Delay Alerts", value: "--", icon: AlertCircle, color: "text-red-600", bg: "bg-red-50", trend: "+2" },
  { label: "WH Efficiency", value: "--%", icon: Activity, color: "text-purple-600", bg: "bg-purple-50", trend: "+5%" },
];

export default function Dashboard() {
  const [kpis, setKpis] = useState<Kpis | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [mode, setMode] = useState("real");
  const [connected, setConnected] = useState(false);
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const pathname = usePathname();


  useEffect(() => {
    let interval: NodeJS.Timeout;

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
      }
    };

    load();
    interval = setInterval(load, 10000);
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

  const tickSimulation = async () => {
    await fetch(`${API_BASE}/api/v1/simulation/tick`, { method: "POST" });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="fixed top-0 left-0 right-0 z-40 bg-white/80 backdrop-blur border-b border-border">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-primary rounded-2xl flex items-center justify-center shadow-lg shadow-primary/20">
                <Truck className="w-5 h-5 text-white" />
              </div>
              <span className="font-bold text-xl tracking-tight text-foreground">LogiTwin</span>
            </div>
            <div className="hidden md:flex items-center gap-1 text-sm font-medium text-muted-foreground">
              <a href="/" className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors ${pathname === "/" ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-accent hover:text-primary"}`}>
                <LayoutDashboard className="w-4 h-4" />
                Dashboard
              </a>
              <a href="/fleet" className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors ${pathname === "/fleet" ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-accent hover:text-primary"}`}>
                <MapPin className="w-4 h-4" />
                Fleet
              </a>
              <a href="/orders" className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors ${pathname === "/orders" ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-accent hover:text-primary"}`}>
                <Package className="w-4 h-4" />
                Orders
              </a>
              <a href="/warehouse" className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors ${pathname === "/warehouse" ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-accent hover:text-primary"}`}>
                <BarChart3 className="w-4 h-4" />
                Warehouse
              </a>
              <a href="/simulation" className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors ${pathname === "/simulation" ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-accent hover:text-primary"}`}>
                <Bot className="w-4 h-4" />
                Simulation
              </a>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-2 rounded-full border border-border bg-background shadow-sm">
              <span className={`w-2 h-2 rounded-full ${connected ? "bg-green-500" : "bg-amber-500 animate-pulse"}`}></span>
              <span className={`${connected ? "text-green-600" : "text-amber-600"} text-xs font-medium`}>{connected ? "Live" : "Connecting"}</span>
            </div>
            <Button onClick={toggleMode} variant={mode === "simulation" ? "default" : "outline"} size="sm" className="hidden md:flex items-center gap-2">
              {mode === "simulation" ? (<><ChevronRight className="w-4 h-4" /><span>Real Mode</span></>) : (<><Bot className="w-4 h-4" /><span>Digital Twin</span></>)}
            </Button>
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary">
              <User className="w-4 h-4" />
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 pt-24 pb-8">
        {incidents.length > 0 ? (
          <Alert variant="destructive" className="mb-6 animate-in fade-in slide-in-from-top-4 duration-300">
            <AlertTriangle className="w-4 h-4" />
              <div className="flex-1">
                {incidents.length} Active Incident(s)&nbsp;
                <span className="ml-2 text-xs font-medium bg-destructive/20 px-2 py-0.5 rounded-full text-destructive">Requires Attention</span>
              </div>
            <Button variant="destructive" size="icon" onClick={tickSimulation} className="-mr-2 ml-2">
              <AlertTriangle className="w-4 h-4" />
            </Button>
          </Alert>
        ) : (
          <Alert variant="success" className="mb-6 animate-in fade-in slide-in-from-top-4 duration-300">
            <ShieldAlert className="w-4 h-4" />
              <div className="flex-1">All Systems Normal&nbsp;
                <span className="ml-2 text-xs font-medium bg-green-100 px-2 py-0.5 rounded-full text-green-700">No Active Incidents</span>
              </div>
          </Alert>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
          {kpis && (
            <>
              <KpiCard data={kpiData[0]} value={`${kpis.on_time_rate}%`} trend={kpis.on_time_rate >= 90 ? "+2%" : "-2%"} />
              <KpiCard data={kpiData[1]} value={`${kpis.capacity_utilization}%`} trend="-1%" />
              <KpiCard data={kpiData[2]} value={kpis.active_vehicles.toString()} trend="+3" />
              <KpiCard data={kpiData[3]} value={kpis.pending_orders.toString()} trend="-4" />
              <KpiCard data={kpiData[4]} value={kpis.delay_alerts.toString()} trend="+2" />
              <KpiCard data={kpiData[5]} value={`${kpis.warehouse_efficiency}%`} trend="+5%" />
            </>
          )}
          {!isLoading && !kpis && (
            <>
              {Array.from({ length: 6 }).map((_, i) => (<SkeletonCard key={i} />))}
            </>
          )}
        </div>

        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-primary" />
            <span className="text-sm font-medium text-muted-foreground">
              Mode: <span className="font-semibold text-foreground capitalize">{mode}</span>
            </span>
          </div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <Card className="overflow-hidden">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm">Live Fleet Map</CardTitle>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary" className="px-2 py-1"><MapPin className="w-3 h-3" /> 20 Vehicles</Badge>
                  <Badge variant="outline" className="px-2 py-1">All Operational</Badge>
                </div>
              </CardHeader>
              <CardContent className="h-96">
                <div className="w-full h-full bg-gray-100 rounded-xl flex items-center justify-center">
                  <div className="text-center opacity-50">
                    <MapPin className="w-12 h-12 mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">Fleet map visualization</p>
                    <p className="text-xs text-muted-foreground">Live vehicle positions</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-1">
            <div className="space-y-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm">Order Flow</CardTitle>
                  <Badge variant="outline" className="px-2 py-1">{kpis?.pending_orders || 0} Pending</Badge>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between p-3 rounded-lg bg-accent/50 border border-border/50">
                    <div className="flex items-center gap-3">
                      <Package className="w-5 h-5 text-blue-600" />
                      <div>
                        <p className="text-sm font-medium text-foreground">Inbound</p>
                        <p className="text-xs text-muted-foreground">24 hours</p>
                      </div>
                    </div>
                    <span className="text-xl font-bold text-foreground">{kpis?.pending_orders || 0}</span>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-lg bg-green-50 border border-green-100/50">
                    <div className="flex items-center gap-3">
                      <Truck className="w-5 h-5 text-green-600" />
                      <div>
                        <p className="text-sm font-medium text-foreground">Outbound</p>
                        <p className="text-xs text-muted-foreground">Delivered today</p>
                      </div>
                    </div>
                    <span className="text-xl font-bold text-foreground">{Math.max(0, (kpis?.active_vehicles || 0) - 5)}</span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm">Active Alerts</CardTitle>
                  <Button variant="ghost" size="icon" className="h-8 w-8 p-0"><ChevronRight className="w-4 h-4" /></Button>
                </CardHeader>
                <CardContent className="space-y-3">
                  {incidents.length > 0 ? (
                    incidents.map((inc, i) => (
                      <div key={i} className="flex items-start gap-3 p-3 rounded-lg bg-red-50 border border-red-100">
                        <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
                        <div className="flex-1">
                          <p className="text-sm font-medium text-red-900">{inc.type}</p>
                          <p className="text-xs text-red-600">Severity: {inc.severity || "Medium"}</p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="flex flex-col items-center justify-center py-8 text-center opacity-60">
                      <ShieldAlert className="w-8 h-8 text-green-400 mb-2" />
                      <p className="text-sm text-muted-foreground">No active alerts</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <QuickActionCard icon={Truck} title="Fleet Management" subtitle="Track vehicles & ETAs" color="bg-blue-50 text-blue-600 border-blue-200" href="/fleet" />
          <QuickActionCard icon={Package} title="Order Control" subtitle="Inbound / Outbound" color="bg-orange-50 text-orange-600 border-orange-200" href="/orders" />
          <QuickActionCard icon={Warehouse} title="Warehouse Ops" subtitle="Dock doors & capacity" color="bg-purple-50 text-purple-600 border-purple-200" href="/warehouse" />
          <QuickActionCard icon={Bot} title="Digital Twin" subtitle="Simulate scenarios" color="bg-amber-50 text-amber-600 border-amber-200" href="/simulation" />
        </div>
      </div>
    </div>
  );
}

function KpiCard({ data, value, trend }: { data: any; value: string; trend: string }) {
  const isPositive = !trend.startsWith("-");
  return (
    <Card className="relative overflow-hidden group">
      <CardContent className="pt-6 pb-4">
        <div className="flex items-center justify-between">
          <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${data.bg} ${data.color}`}>
            <data.icon className="w-5 h-5" />
          </div>
          <span className="text-xs font-medium text-muted-foreground">MODE: REAL</span>
        </div>
        <div className="mt-4 flex items-baseline gap-1">
          <span className="text-3xl font-bold text-foreground">{value}</span>
          <span className="ml-1 text-xs font-medium">
            {isPositive ? <TrendingUp className="w-3 h-3 text-green-600" /> : <TrendingDown className="w-3 h-3 text-red-600" />}
            {trend}
          </span>
        </div>
        <p className="text-xs text-muted-foreground mt-1">{data.label}</p>
        <div className="mt-3 h-1 w-full bg-muted rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-r from-primary to-primary/40 w-3/4" />
        </div>
      </CardContent>
    </Card>
  );
}

function SkeletonCard() {
  return (
    <Card className="animate-pulse">
      <CardContent className="pt-6 pb-4">
        <div className="h-9 w-9 rounded-xl bg-muted mb-4" />
        <div className="h-8 w-24 rounded bg-muted mb-1" />
        <div className="h-4 w-16 rounded bg-muted mt-1" />
        <div className="h-1 w-full rounded-full bg-muted mt-4" />
      </CardContent>
    </Card>
  );
}

function QuickActionCard({ icon: Icon, title, subtitle, color, href }: { icon: any; title: string; subtitle: string; color: string; href: string }) {
  return (
    <a href={href} className={`${color} p-6 rounded-xl border hover:border-primary/50 hover:bg-primary/5 transition-colors flex flex-col gap-3`}>
      <div className="w-10 h-10 rounded-xl bg-white/50 flex items-center justify-center shadow-sm">
        <Icon className="w-5 h-5" />
      </div>
      <h4 className="font-semibold text-foreground">{title}</h4>
      <p className="text-xs text-muted-foreground">{subtitle}</p>
      <div className="mt-auto flex items-center gap-1 text-primary text-sm font-medium">
        Open <ChevronRight className="w-3 h-3" />
      </div>
    </a>
  );
}


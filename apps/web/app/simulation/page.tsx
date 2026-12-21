"use client";

import { useEffect, useState } from "react";
import { Bot, Play, RefreshCw, AlertTriangle, Settings } from "lucide-react";
import { fetchJson, postJson } from "@/lib/api";

export default function SimulationPage() {
  const [mode, setMode] = useState<string>("real");
  const [tickResult, setTickResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchJson<{ mode: string }>("/api/v1/simulation/mode")
      .then((d) => setMode(d.mode))
      .catch(console.error);
  }, []);

  const setSimMode = async (newMode: string) => {
    setLoading(true);
    await postJson("/api/v1/simulation/mode", { mode: newMode });
    setMode(newMode);
    setLoading(false);
  };

  const runTick = async () => {
    setLoading(true);
    const result = await postJson("/api/v1/simulation/tick", {});
    setTickResult(result);
    setLoading(false);
  };

  const injectIncident = async (type: string) => {
    setLoading(true);
    await postJson("/api/v1/simulation/incident", {
      incident_type: type,
      target_id: null,
      severity: "high",
    });
    setLoading(false);
  };

  const resetSim = async () => {
    setLoading(true);
    await postJson("/api/v1/simulation/reset", {});
    setTickResult(null);
    setLoading(false);
  };

  return (
    <div className="max-w-7xl mx-auto py-10 px-4">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold">Digital Twin & Simulation</h1>
          <p className="text-muted-foreground">
            Test scenarios, inject incidents, and validate the control tower
            without touching live data.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className={`px-3 py-1 rounded-full text-xs font-medium ${mode === "simulation" ? "bg-amber-100 text-amber-700" : "bg-blue-100 text-blue-700"}`}>
            {mode === "simulation" ? "🧬 Simulation Active" : "🔴 Live Mode"}
          </span>
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="bg-card border rounded-xl p-6 shadow-sm">
          <h3 className="font-semibold mb-4 flex items-center gap-2">
            <Settings className="w-4 h-4" /> Mode Control
          </h3>
          <div className="space-y-3">
            <button
              onClick={() => setSimMode("real")}
              className={`w-full py-3 px-4 rounded-lg text-left font-medium transition-all ${mode === "real" ? "bg-logistics-600 text-white shadow" : "border hover:bg-muted"}`}
            >
              <span className="w-4 h-4 mr-2" /> Live API Mode
            </button>
            <button
              onClick={() => setSimMode("simulation")}
              className={`w-full py-3 px-4 rounded-lg text-left font-medium transition-all ${mode === "simulation" ? "bg-logistics-600 text-white shadow" : "border hover:bg-muted"}`}
            >
              <span className="w-4 h-4 mr-2" /> Digital Twin
            </button>
          </div>
        </div>

        <div className="bg-card border rounded-xl p-6 shadow-sm">
          <h3 className="font-semibold mb-4 flex items-center gap-2">
            <Play className="w-4 h-4" /> Simulation Tick
          </h3>
          <p className="text-sm text-muted-foreground mb-4">
            Advance the simulation by one tick to generate new logistics events.
          </p>
          <button
            onClick={runTick}
            disabled={mode !== "simulation" || loading}
            className={`w-full py-3 px-4 rounded-lg font-medium transition-all disabled:opacity-50 ${mode === "simulation" ? "bg-amber-600 text-white hover:bg-amber-700" : "bg-muted text-muted-foreground"}`}
          >
            {loading ? "Ticking..." : "⚡ Run Simulation Tick"}
          </button>
        </div>

        <div className="bg-card border rounded-xl p-6 shadow-sm">
          <h3 className="font-semibold mb-4 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4" /> Incident Injection
          </h3>
          <p className="text-sm text-muted-foreground mb-4">
            Inject realistic disruptions to test alerting and routing.
          </p>
          <div className="space-y-2">
            <button
              onClick={() => injectIncident("traffic_delay")}
              className="w-full py-2 px-3 rounded-lg text-left text-sm border hover:bg-muted"
            >
              🚦 Traffic Delay
            </button>
            <button
              onClick={() => injectIncident("vehicle_breakdown")}
              className="w-full py-2 px-3 rounded-lg text-left text-sm border hover:bg-muted"
            >
              🔧 Vehicle Breakdown
            </button>
            <button
              onClick={() => injectIncident("weather_disruption")}
              className="w-full py-2 px-3 rounded-lg text-left text-sm border hover:bg-muted"
            >
              🌧️ Weather Disruption
            </button>
            <button
              onClick={() => injectIncident("port_congestion")}
              className="w-full py-2 px-3 rounded-lg text-left text-sm border hover:bg-muted"
            >
              🚢 Port Congestion
            </button>
          </div>
        </div>
      </div>
      {tickResult && (
        <div className="bg-card border rounded-xl p-6 shadow-sm mb-8">
          <h3 className="font-semibold mb-3 flex items-center gap-2">
            <RefreshCw className="w-4 h-4" /> Tick Result
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-muted p-4 rounded-lg">
              <div className="text-xs text-muted-foreground">Tick ID</div>
              <div className="font-mono font-bold">{tickResult.tick_id}</div>
            </div>
            <div className="bg-muted p-4 rounded-lg">
              <div className="text-xs text-muted-foreground">Events Generated</div>
              <div className="font-mono font-bold">{tickResult.events_generated}</div>
            </div>
            <div className="bg-muted p-4 rounded-lg">
              <div className="text-xs text-muted-foreground">Mode</div>
              <div className="font-mono font-bold">{tickResult.mode}</div>
            </div>
          </div>
          <div className="mt-4">
            <div className="text-xs text-muted-foreground mb-1">Events:</div>
            <div className="flex gap-2">
              {tickResult.events.map((e: string, i: number) => (
                <span key={i} className="px-2 py-1 bg-blue-50 text-blue-700 rounded text-xs border">
                  {e}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="bg-amber-50 border border-amber-200 rounded-xl p-6">
        <h3 className="font-semibold mb-2">Why a Digital Twin?</h3>
        <p className="text-sm text-amber-800 mb-3">
          The digital twin lets you test the control tower with synthetic data
          that mirrors real-world logistics patterns. You can:
        </p>
        <ul className="text-sm text-amber-700 space-y-1 list-disc pl-5">
          <li>Validate routing algorithms without affecting live shipments</li>
          <li>Test incident response and alerting under stress</li>
          <li>
            Demo the system to stakeholders with consistent, reproducible data
          </li>
          <li>Switch seamlessly between real and simulated data with one toggle</li>
        </ul>
      </div>
    </div>
  );
}
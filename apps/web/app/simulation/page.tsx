"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, Bot, Play, RotateCcw, Settings } from "lucide-react";
import { fetchJson, postJson } from "@/lib/api";
import { SectionHeader } from "@/components/layout/section-header";

interface SimulationTickResult {
  tick_id: number;
  events_generated: number;
  events: string[];
  mode: string;
  timestamp: string;
}

interface SimulationEvent {
  id: string;
  tick_id: number | null;
  event_type: string;
  message: string;
  entity_type: string | null;
  entity_id: string | null;
  details: string | null;
  created_at: string;
}

export default function SimulationPage() {
  const [mode, setMode] = useState<string>("real");
  const [tickResult, setTickResult] = useState<SimulationTickResult | null>(null);
  const [events, setEvents] = useState<SimulationEvent[]>([]);
  const [loading, setLoading] = useState(false);
  const [modeLoading, setModeLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetchJson<{ mode: string }>("/api/v1/simulation/mode"),
      fetchJson<SimulationEvent[]>("/api/v1/simulation/events"),
    ])
      .then(([modeData, eventData]) => {
        if (active) {
          setMode(modeData.mode);
          setEvents(eventData);
        }
      })
      .catch((loadError: unknown) => {
        if (active) setError(loadError instanceof Error ? loadError.message : "Simulation mode could not be loaded.");
      })
      .finally(() => {
        if (active) setModeLoading(false);
      });
    return () => { active = false; };
  }, []);

  const setSimMode = async (newMode: string) => {
    setLoading(true);
    setError(null);
    setNotice(null);
    try {
      const result = await postJson<{ mode: string }>("/api/v1/simulation/mode", { mode: newMode });
      setMode(result.mode);
      setNotice(result.mode === "simulation" ? "Digital twin mode is active." : "Live API mode is active.");
    } catch (actionError) {
      setError(actionError instanceof Error ? actionError.message : "The operating mode could not be changed.");
    } finally {
      setLoading(false);
    }
  };

  const refreshEvents = async () => {
    try {
      setEvents(await fetchJson<SimulationEvent[]>("/api/v1/simulation/events"));
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? `Action completed, but scenario history could not be refreshed: ${loadError.message}`
          : "Action completed, but scenario history could not be refreshed.",
      );
    }
  };

  const runTick = async () => {
    setLoading(true);
    setError(null);
    setNotice(null);
    try {
      setTickResult(await postJson<SimulationTickResult>("/api/v1/simulation/tick", {}));
      setNotice("Simulation advanced by one tick.");
      await refreshEvents();
    } catch (actionError) {
      setError(actionError instanceof Error ? actionError.message : "The simulation could not be advanced.");
    } finally {
      setLoading(false);
    }
  };

  const injectIncident = async (type: string) => {
    setLoading(true);
    setError(null);
    setNotice(null);
    try {
      const result = await postJson<{ message: string }>("/api/v1/simulation/incident", {
        incident_type: type,
        target_id: null,
        severity: "high",
      });
      setNotice(result.message);
      await refreshEvents();
    } catch (actionError) {
      setError(actionError instanceof Error ? actionError.message : "The scenario could not be added.");
    } finally {
      setLoading(false);
    }
  };

  const resetSim = async () => {
    setLoading(true);
    setError(null);
    setNotice(null);
    try {
      const result = await postJson<{ message: string }>("/api/v1/simulation/reset", {});
      setTickResult(null);
      setEvents([]);
      setNotice(result.message);
    } catch (actionError) {
      setError(actionError instanceof Error ? actionError.message : "The digital twin could not be reset.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <SectionHeader
        eyebrow="Digital development · Validation"
        title="Digital twin & simulation"
        description="Explore operational scenarios and test responses in a simulated environment before changing live processes."
        action={
          <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-2 text-xs font-medium ${mode === "simulation" ? "border-[#ead1b7] bg-[#fff8ee] text-[#915f31]" : "border-[#dfe4dd] bg-white text-[#53665a]"}`}>
            <span className={`h-2 w-2 rounded-full ${mode === "simulation" ? "bg-[#c18a4d]" : "bg-[#668b6f]"}`} />
            {modeLoading ? "Checking mode…" : mode === "simulation" ? "Simulation active" : "Live API mode"}
          </span>
        }
      />
      {error && <div role="alert" className="mb-5 rounded-xl border border-[#edc8ba] bg-[#fff7f3] px-4 py-3 text-sm text-[#8b4932]">Action unavailable: {error}</div>}
      {notice && <div role="status" className="mb-5 rounded-xl border border-[#dce5dc] bg-[#edf3ee] px-4 py-3 text-sm text-[#42604a]">{notice}</div>}
      <div className="mb-7 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <section className="rounded-xl border border-[#e5e8e2] bg-white p-5 shadow-[0_1px_3px_rgba(27,39,32,0.04)]">
          <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold text-[#2c3d33]">
            <Settings aria-hidden="true" className="h-4 w-4 text-[#53785d]" /> Mode control
          </h2>
          <div className="space-y-2">
            <button
              onClick={() => void setSimMode("real")}
              disabled={loading || modeLoading || mode === "real"}
              className={`min-h-11 w-full rounded-lg px-4 text-left text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c96f4a] ${mode === "real" ? "bg-[#294337] text-white" : "border border-[#e5e8e2] text-[#43554a] hover:bg-[#f8faf7]"}`}
            >
              Live API mode
            </button>
            <button
              onClick={() => void setSimMode("simulation")}
              disabled={loading || modeLoading || mode === "simulation"}
              className={`min-h-11 w-full rounded-lg px-4 text-left text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c96f4a] ${mode === "simulation" ? "bg-[#294337] text-white" : "border border-[#e5e8e2] text-[#43554a] hover:bg-[#f8faf7]"}`}
            >
              Digital twin
            </button>
          </div>
        </section>

        <section className="rounded-xl border border-[#e5e8e2] bg-white p-5 shadow-[0_1px_3px_rgba(27,39,32,0.04)]">
          <h2 className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#2c3d33]">
            <Play aria-hidden="true" className="h-4 w-4 text-[#53785d]" /> Advance scenario
          </h2>
          <p className="mb-5 text-sm leading-6 text-[#68756e]">
            Move one vehicle through its next status and position step. Changes are isolated to the simulation overlay; reset restores the source fleet data.
          </p>
          <button
            onClick={() => void runTick()}
            disabled={mode !== "simulation" || loading || modeLoading}
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#294337] px-4 text-sm font-medium text-white hover:bg-[#20372b] disabled:cursor-not-allowed disabled:bg-[#dfe4dd] disabled:text-[#626e66] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c96f4a] focus-visible:ring-offset-2"
          >
            <Play aria-hidden="true" className="h-4 w-4" />
            {loading ? "Working…" : "Run simulation tick"}
          </button>
        </section>

        <section className="rounded-xl border border-[#e5e8e2] bg-white p-5 shadow-[0_1px_3px_rgba(27,39,32,0.04)]">
          <h2 className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#2c3d33]">
            <AlertTriangle aria-hidden="true" className="h-4 w-4 text-[#9b4e30]" /> Scenario injection
          </h2>
          <p className="mb-4 text-sm leading-6 text-[#68756e]">
            Add a simulated disruption to explore operational responses. Available only in digital twin mode.
          </p>
          <div className="space-y-2">
            <button
              onClick={() => void injectIncident("traffic_delay")}
              disabled={mode !== "simulation" || loading || modeLoading}
              className="min-h-10 w-full rounded-lg border border-[#e5e8e2] px-3 text-left text-sm text-[#43554a] hover:bg-[#f8faf7] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c96f4a]"
            >
              Traffic delay
            </button>
            <button
              onClick={() => void injectIncident("vehicle_breakdown")}
              disabled={mode !== "simulation" || loading || modeLoading}
              className="min-h-10 w-full rounded-lg border border-[#e5e8e2] px-3 text-left text-sm text-[#43554a] hover:bg-[#f8faf7] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c96f4a]"
            >
              Vehicle breakdown
            </button>
            <button
              onClick={() => void injectIncident("weather_disruption")}
              disabled={mode !== "simulation" || loading || modeLoading}
              className="min-h-10 w-full rounded-lg border border-[#e5e8e2] px-3 text-left text-sm text-[#43554a] hover:bg-[#f8faf7] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c96f4a]"
            >
              Weather disruption
            </button>
            <button
              onClick={() => void injectIncident("port_congestion")}
              disabled={mode !== "simulation" || loading || modeLoading}
              className="min-h-10 w-full rounded-lg border border-[#e5e8e2] px-3 text-left text-sm text-[#43554a] hover:bg-[#f8faf7] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c96f4a]"
            >
              Port congestion
            </button>
          </div>
          <button
            type="button"
            disabled={mode !== "simulation" || loading || modeLoading}
            onClick={() => {
              if (window.confirm("Reset simulated vehicle state to the operational records and clear the scenario history?")) void resetSim();
            }}
            className="mt-4 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg px-3 text-sm font-medium text-[#68756e] hover:bg-[#f5f6f3] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c96f4a]"
          >
            <RotateCcw aria-hidden="true" className="h-4 w-4" /> Reset scenario
          </button>
        </section>
      </div>
      {tickResult && (
        <section className="mb-7 rounded-xl border border-[#e5e8e2] bg-white p-5 shadow-[0_1px_3px_rgba(27,39,32,0.04)]">
          <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold text-[#2c3d33]">
            <Bot aria-hidden="true" className="h-4 w-4 text-[#53785d]" /> Latest simulation result
          </h2>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-lg bg-[#f6f7f4] p-4"><div className="text-xs text-[#626e66]">Tick ID</div><div className="mt-1 font-mono font-semibold text-[#33463a]">{tickResult.tick_id}</div></div>
            <div className="rounded-lg bg-[#f6f7f4] p-4"><div className="text-xs text-[#626e66]">Events generated</div><div className="mt-1 font-mono font-semibold text-[#33463a]">{tickResult.events_generated}</div></div>
            <div className="rounded-lg bg-[#f6f7f4] p-4"><div className="text-xs text-[#626e66]">Mode</div><div className="mt-1 font-mono font-semibold capitalize text-[#33463a]">{tickResult.mode}</div></div>
          </div>
          <p className="mt-3 text-xs text-[#626e66]">Generated at {new Date(tickResult.timestamp).toLocaleString()}</p>
          {tickResult.events.length > 0 && (
            <ul aria-label="Generated events" className="mt-3 flex flex-wrap gap-2">
              {tickResult.events.map((event, index) => (
                <li key={`${event}-${index}`} className="rounded-full border border-[#dfe8df] bg-[#f7faf6] px-3 py-1 text-xs text-[#53665a]">{event}</li>
              ))}
            </ul>
          )}

          <section aria-labelledby="scenario-history-title" className="mb-7 overflow-hidden rounded-xl border border-[#e5e8e2] bg-white shadow-[0_1px_3px_rgba(27,39,32,0.04)]">
            <div className="flex items-center justify-between border-b border-[#edf0eb] px-5 py-4">
              <div>
                <h2 id="scenario-history-title" className="text-sm font-semibold text-[#2c3d33]">Scenario event history</h2>
                <p className="mt-0.5 text-xs text-[#626e66]">Persisted events from the digital twin service</p>
              </div>
              <span className="rounded-full bg-[#f2f4ef] px-2.5 py-1 text-xs font-medium text-[#53665a]">{events.length} events</span>
            </div>
            {modeLoading ? (
              <p role="status" className="px-5 py-8 text-center text-sm text-[#68756e]">Loading scenario history…</p>
            ) : events.length === 0 ? (
              <p className="px-5 py-8 text-center text-sm text-[#68756e]">No scenario events yet. Run a tick or inject a scenario to begin.</p>
            ) : (
              <ol className="divide-y divide-[#edf0eb]">
                {events.map((event) => (
                  <li key={event.id} className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-sm font-medium text-[#33463a]">{event.message}</p>
                      <p className="mt-1 text-[10px] font-semibold uppercase tracking-wide text-[#7b877f]">
                        {event.tick_id ? `Tick ${event.tick_id} · ` : ""}{event.event_type.replaceAll("_", " ")}
                      </p>
                    </div>
                    <time className="shrink-0 text-xs text-[#7b877f]" dateTime={event.created_at}>{new Date(event.created_at).toLocaleString()}</time>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </section>
      )}

      <section className="rounded-xl border border-[#dce5dc] bg-[#edf3ee] p-5">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-[#436750]"><Bot aria-hidden="true" className="h-[18px] w-[18px]" /></div>
          <div>
            <h2 className="text-sm font-semibold text-[#294337]">A safe space to validate change</h2>
            <p className="mt-1 max-w-3xl text-sm leading-6 text-[#607266]">
              Simulated incidents help teams rehearse exception handling and compare process choices without intentionally changing live shipment data. Mode and scenario actions are sent to the simulation service and errors are reported above.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
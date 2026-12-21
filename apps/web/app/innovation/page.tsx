"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import {
  Bot,
  Boxes,
  CheckCircle2,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { fetchJson, patchJson, postJson } from "@/lib/api";
import { SectionHeader } from "@/components/layout/section-header";

type Initiative = "robotics" | "additive_manufacturing";

interface Site {
  id: string;
  name: string;
  location: string;
  capacity: number;
  current_utilization: number;
  utilization_percent: number;
  available_docks: number;
}

interface Assessment {
  id: string;
  initiative: Initiative;
  warehouse_id: string;
  warehouse_name: string | null;
  details: string;
  status: string;
  created_at: string;
  updated_at: string;
}

interface InnovationData {
  sites: Site[];
  assessments: Assessment[];
}

export default function InnovationPage() {
  const [data, setData] = useState<InnovationData>({ sites: [], assessments: [] });
  const [roboticsSiteId, setRoboticsSiteId] = useState("");
  const [roboticsFocus, setRoboticsFocus] = useState("Internal transport");
  const [additiveSiteId, setAdditiveSiteId] = useState("");
  const [partDescription, setPartDescription] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState<Initiative | null>(null);
  const [updatingAssessmentId, setUpdatingAssessmentId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setError(null);
    try {
      const result = await fetchJson<InnovationData>("/api/v1/innovation");
      setData(result);
      setRoboticsSiteId((current) => current || result.sites[0]?.id || "");
      setAdditiveSiteId((current) => current || result.sites[0]?.id || "");
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Innovation data could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const createAssessment = async (
    event: FormEvent<HTMLFormElement>,
    initiative: Initiative,
    warehouseId: string,
    details: string,
  ) => {
    event.preventDefault();
    setSubmitting(initiative);
    setError(null);
    setNotice(null);
    try {
      await postJson("/api/v1/innovation/assessments", {
        initiative,
        warehouse_id: warehouseId,
        details,
      });
      setNotice("Assessment request saved and queued for screening.");
      if (initiative === "additive_manufacturing") setPartDescription("");
      await loadData();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "The assessment request could not be saved.");
    } finally {
      setSubmitting(null);
    }
  };

  const updateAssessmentStatus = async (id: string, status: string) => {
    setUpdatingAssessmentId(id);
    setError(null);
    setNotice(null);
    try {
      const result = await patchJson<{ status: string; updated_at: string }>(
        `/api/v1/innovation/assessments/${id}`,
        { status },
      );
      setData((current) => ({
        ...current,
        assessments: current.assessments.map((assessment) =>
          assessment.id === id
            ? { ...assessment, status: result.status, updated_at: result.updated_at }
            : assessment,
        ),
      }));
      setNotice(`Assessment status updated to ${result.status}.`);
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : "The assessment status could not be updated.");
    } finally {
      setUpdatingAssessmentId(null);
    }
  };

  const siteById = (id: string) => data.sites.find((site) => site.id === id);

  return (
    <div>
      <SectionHeader
        eyebrow="Digital development · Workbench"
        title="Innovation assessments"
        description="Turn robotics and additive-manufacturing ideas into tracked, site-specific assessment requests using current warehouse data."
        action={
          <button
            type="button"
            onClick={() => void loadData()}
            disabled={loading}
            className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-[#dfe4dd] bg-white px-3 text-sm font-medium text-[#43554a] hover:bg-[#f8faf7] disabled:cursor-wait disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c96f4a]"
          >
            <RefreshCw aria-hidden="true" className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
        }
      />

      {error && (
        <div role="alert" className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#edc8ba] bg-[#fff7f3] px-4 py-3 text-sm text-[#8b4932]">
          <span>Innovation workbench unavailable: {error}</span>
          <button type="button" onClick={() => void loadData()} className="min-h-9 rounded-lg px-3 font-medium hover:bg-[#f9e8e0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c96f4a]">Try again</button>
        </div>
      )}
      {notice && <p role="status" className="mb-5 rounded-xl border border-[#dce5dc] bg-[#edf3ee] px-4 py-3 text-sm text-[#42604a]">{notice}</p>}

      {loading && data.sites.length === 0 ? (
        <div role="status" className="rounded-xl border border-[#e5e8e2] bg-white p-8 text-sm text-[#68756e]">Loading site data and assessment requests…</div>
      ) : data.sites.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#d6ddd5] bg-white p-10 text-center">
          <h2 className="font-semibold text-[#33463a]">No operating sites available</h2>
          <p className="mt-1 text-sm text-[#626e66]">Add warehouse records before requesting a robotics or part-screening assessment.</p>
        </div>
      ) : (
        <>
          <section aria-label="Assessment overview" className="mb-6 grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-[#e5e8e2] bg-white p-4">
              <p className="text-xs font-medium text-[#68756e]">Operating sites</p>
              <p className="mt-1 text-2xl font-semibold text-[#294337]">{data.sites.length}</p>
            </div>
            <div className="rounded-xl border border-[#e5e8e2] bg-white p-4">
              <p className="text-xs font-medium text-[#68756e]">Requests in screening</p>
              <p className="mt-1 text-2xl font-semibold text-[#294337]">{data.assessments.filter((item) => item.status === "screening").length}</p>
            </div>
            <div className="rounded-xl border border-[#e5e8e2] bg-white p-4">
              <p className="text-xs font-medium text-[#68756e]">Available dock positions</p>
              <p className="mt-1 text-2xl font-semibold text-[#294337]">{data.sites.reduce((sum, site) => sum + site.available_docks, 0)}</p>
            </div>
          </section>

          <section aria-labelledby="assessment-forms-title" className="mb-8">
            <div className="mb-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#9b4e30]">Create a work item</p>
              <h2 id="assessment-forms-title" className="mt-1 text-lg font-semibold tracking-tight text-[#24352e]">Request an operational assessment</h2>
            </div>
            <div className="grid gap-4 lg:grid-cols-2">
              <article className="overflow-hidden rounded-2xl border border-[#e5e8e2] bg-white shadow-[0_1px_3px_rgba(27,39,32,0.04)]">
                <div className="flex items-start gap-3 border-b border-[#edf0eb] p-5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#edf3ee] text-[#436750]"><Bot aria-hidden="true" className="h-5 w-5" /></div>
                  <div>
                    <h3 className="text-sm font-semibold text-[#2c3d33]">Robotics pilot screening</h3>
                    <p className="mt-1 text-xs leading-5 text-[#68756e]">Use site utilization and dock availability to scope a safe, measurable workflow pilot.</p>
                  </div>
                </div>
                <form
                  className="space-y-4 p-5"
                  onSubmit={(event) => {
                    const site = siteById(roboticsSiteId);
                    const details = `Workflow focus: ${roboticsFocus}. Current site utilization: ${site?.utilization_percent ?? 0}%; available docks: ${site?.available_docks ?? 0}.`;
                    void createAssessment(event, "robotics", roboticsSiteId, details);
                  }}
                >
                  <label className="block text-xs font-medium text-[#53665a]">
                    Warehouse site
                    <select
                      required
                      value={roboticsSiteId}
                      onChange={(event) => setRoboticsSiteId(event.target.value)}
                      className="mt-1.5 min-h-11 w-full rounded-lg border border-[#dfe4dd] bg-white px-3 text-sm text-[#2c3d33] focus:outline-none focus:ring-2 focus:ring-[#c96f4a]"
                    >
                      {data.sites.map((site) => <option key={site.id} value={site.id}>{site.name} · {site.utilization_percent}% utilized · {site.available_docks} docks free</option>)}
                    </select>
                  </label>
                  <label className="block text-xs font-medium text-[#53665a]">
                    Pilot workflow
                    <select
                      value={roboticsFocus}
                      onChange={(event) => setRoboticsFocus(event.target.value)}
                      className="mt-1.5 min-h-11 w-full rounded-lg border border-[#dfe4dd] bg-white px-3 text-sm text-[#2c3d33] focus:outline-none focus:ring-2 focus:ring-[#c96f4a]"
                    >
                      <option>Internal transport</option>
                      <option>Replenishment</option>
                      <option>Dock hand-off</option>
                    </select>
                  </label>
                  <div className="flex items-center justify-between gap-3 border-t border-[#edf0eb] pt-4">
                    <span className="text-xs text-[#68756e]">Creates a site-linked screening request.</span>
                    <button disabled={submitting !== null} className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-[#294337] px-4 text-sm font-medium text-white hover:bg-[#20372b] disabled:cursor-wait disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c96f4a]">
                      {submitting === "robotics" && <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />}
                      Request screening
                    </button>
                  </div>
                </form>
              </article>

              <article className="overflow-hidden rounded-2xl border border-[#e5e8e2] bg-white shadow-[0_1px_3px_rgba(27,39,32,0.04)]">
                <div className="flex items-start gap-3 border-b border-[#edf0eb] p-5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#fbf0e9] text-[#a75d3b]"><Boxes aria-hidden="true" className="h-5 w-5" /></div>
                  <div>
                    <h3 className="text-sm font-semibold text-[#2c3d33]">Additive-manufacturing part screening</h3>
                    <p className="mt-1 text-xs leading-5 text-[#68756e]">Log a component for eligibility, approved-file, material and quality review before any print decision.</p>
                  </div>
                </div>
                <form
                  className="space-y-4 p-5"
                  onSubmit={(event) => {
                    void createAssessment(event, "additive_manufacturing", additiveSiteId, partDescription.trim());
                  }}
                >
                  <label className="block text-xs font-medium text-[#53665a]">
                    Maintenance site
                    <select
                      required
                      value={additiveSiteId}
                      onChange={(event) => setAdditiveSiteId(event.target.value)}
                      className="mt-1.5 min-h-11 w-full rounded-lg border border-[#dfe4dd] bg-white px-3 text-sm text-[#2c3d33] focus:outline-none focus:ring-2 focus:ring-[#c96f4a]"
                    >
                      {data.sites.map((site) => <option key={site.id} value={site.id}>{site.name} · {site.location}</option>)}
                    </select>
                  </label>
                  <label className="block text-xs font-medium text-[#53665a]">
                    Part or component to screen
                    <input
                      required
                      minLength={4}
                      maxLength={200}
                      value={partDescription}
                      onChange={(event) => setPartDescription(event.target.value)}
                      placeholder="e.g. non-safety-critical protective bracket"
                      className="mt-1.5 min-h-11 w-full rounded-lg border border-[#dfe4dd] bg-white px-3 text-sm text-[#2c3d33] placeholder:text-[#9aa49c] focus:outline-none focus:ring-2 focus:ring-[#c96f4a]"
                    />
                  </label>
                  <div className="flex items-center justify-between gap-3 border-t border-[#edf0eb] pt-4">
                    <span className="text-xs text-[#68756e]">No printer or production system is connected.</span>
                    <button disabled={submitting !== null} className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-[#294337] px-4 text-sm font-medium text-white hover:bg-[#20372b] disabled:cursor-wait disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c96f4a]">
                      {submitting === "additive_manufacturing" && <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />}
                      Submit part
                    </button>
                  </div>
                </form>
              </article>
            </div>
          </section>

          <section aria-labelledby="requests-title" className="overflow-hidden rounded-xl border border-[#e5e8e2] bg-white shadow-[0_1px_3px_rgba(27,39,32,0.04)]">
            <div className="flex items-center justify-between border-b border-[#edf0eb] px-5 py-4">
              <div>
                <h2 id="requests-title" className="text-sm font-semibold text-[#2c3d33]">Assessment queue</h2>
                <p className="mt-0.5 text-xs text-[#626e66]">Persisted screening requests from the operations API</p>
              </div>
              <span className="rounded-full bg-[#f2f4ef] px-2.5 py-1 text-xs font-medium text-[#53665a]">{data.assessments.length} requests</span>
            </div>
            {data.assessments.length === 0 ? (
              <div className="px-5 py-10 text-center">
                <CheckCircle2 aria-hidden="true" className="mx-auto h-7 w-7 text-[#78927c]" />
                <p className="mt-3 text-sm font-medium text-[#33463a]">No assessments requested yet</p>
                <p className="mt-1 text-xs text-[#68756e]">Submit a site assessment above to add the first tracked work item.</p>
              </div>
            ) : (
              <ul className="divide-y divide-[#edf0eb]">
                {data.assessments.map((assessment) => (
                  <li key={assessment.id} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-medium text-[#2c3d33]">
                          {assessment.initiative === "robotics" ? "Robotics pilot" : "Additive manufacturing"}
                        </span>
                        <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${assessment.status === "approved" ? "bg-[#edf3ee] text-[#436750]" : assessment.status === "declined" ? "bg-[#f1f3f0] text-[#68756e]" : "bg-[#fff5e5] text-[#8a642c]"}`}>{assessment.status}</span>
                      </div>
                      <p className="mt-1 text-xs text-[#626e66]">{assessment.warehouse_name ?? "Unknown site"} · {assessment.details}</p>
                    </div>
                    <div className="flex shrink-0 flex-wrap items-center gap-3">
                      <time className="text-xs text-[#7b877f]" dateTime={assessment.updated_at}>
                        Updated {new Date(assessment.updated_at).toLocaleString()}
                      </time>
                      <label className="sr-only" htmlFor={`assessment-status-${assessment.id}`}>Assessment status</label>
                      <select
                        id={`assessment-status-${assessment.id}`}
                        value={assessment.status}
                        disabled={updatingAssessmentId !== null}
                        onChange={(event) => void updateAssessmentStatus(assessment.id, event.target.value)}
                        className="min-h-9 rounded-lg border border-[#dfe4dd] bg-white px-2 text-xs text-[#43554a] disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-[#c96f4a]"
                      >
                        <option value="screening">Screening</option>
                        <option value="approved">Approved</option>
                        <option value="declined">Declined</option>
                      </select>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <p className="mt-4 text-xs leading-5 text-[#7b877f]">
            These requests create auditable assessment work items only. They do not control robots, approve safety-critical parts, or launch manufacturing jobs.
          </p>
        </>
      )}
    </div>
  );
}

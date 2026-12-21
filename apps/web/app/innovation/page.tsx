import Link from "next/link";
import {
  ArrowDownRight,
  ArrowRight,
  Bot,
  Boxes,
  BrainCircuit,
  Check,
  CircleDot,
  Cpu,
  Factory,
  GitBranch,
  Workflow,
} from "lucide-react";
import { SectionHeader } from "@/components/layout/section-header";

const capabilityAreas = [
  {
    title: "Data & AI",
    description: "Turn operational signals into forecasts, recommendations and clearer decisions.",
    icon: BrainCircuit,
  },
  {
    title: "Business intelligence",
    description: "Give teams a shared view of service, capacity and process performance.",
    icon: CircleDot,
  },
  {
    title: "Process automation",
    description: "Connect low-code workflows to the decisions and handoffs teams already make.",
    icon: Workflow,
  },
];

const steps = ["Detect a need", "Validate the use case", "Execute in operations", "Measure the outcome"];

export default function InnovationPage() {
  return (
    <div>
      <SectionHeader
        eyebrow="Digital development"
        title="Make innovation operational"
        description="A practical view of how data, automation and emerging technologies can strengthen logistics workflows—from the first signal through to measurable operational impact."
        action={
          <span className="inline-flex items-center gap-2 rounded-full border border-[#e6d8cf] bg-[#fff9f5] px-3 py-2 text-xs font-medium text-[#99583c]">
            <span className="h-2 w-2 rounded-full bg-[#d88b64]" />
            Operating concepts · not live deployments
          </span>
        }
      />

      <section aria-labelledby="operating-model-title" className="mb-8 rounded-2xl bg-[#172722] p-5 text-white sm:p-7">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-md">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#f0a27d]">One connected operating model</p>
            <h2 id="operating-model-title" className="mt-2 text-xl font-semibold tracking-tight sm:text-2xl">
              Useful technology starts with a real operational need.
            </h2>
          </div>
          <ol className="grid flex-1 gap-2 sm:grid-cols-2 lg:max-w-[660px] lg:grid-cols-4">
            {steps.map((step, index) => (
              <li key={step} className="flex min-h-[76px] items-center gap-3 rounded-xl border border-white/10 bg-white/[0.05] px-3 py-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#e88f67] text-xs font-semibold text-[#172722]">
                  {index + 1}
                </span>
                <span className="text-xs font-medium leading-5 text-slate-100">{step}</span>
                {index < steps.length - 1 && <ArrowRight aria-hidden="true" className="ml-auto hidden h-4 w-4 text-slate-500 2xl:block" />}
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="capabilities-title" className="mb-9">
        <div className="mb-4 flex items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#9b4e30]">Foundation</p>
            <h2 id="capabilities-title" className="mt-1 text-lg font-semibold tracking-tight text-[#24352e]">Build on connected capabilities</h2>
          </div>
          <span className="hidden text-xs text-[#626e66] sm:block">Shared data · accountable processes · measurable outcomes</span>
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          {capabilityAreas.map(({ title, description, icon: Icon }) => (
            <article key={title} className="rounded-xl border border-[#e5e8e2] bg-white p-5 shadow-[0_1px_2px_rgba(27,39,32,0.03)]">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#edf3ee] text-[#436750]">
                <Icon aria-hidden="true" className="h-[18px] w-[18px]" />
              </div>
              <h3 className="mt-4 text-sm font-semibold text-[#263830]">{title}</h3>
              <p className="mt-1.5 text-sm leading-6 text-[#68756e]">{description}</p>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="use-cases-title">
        <div className="mb-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#9b4e30]">Applied innovation</p>
          <h2 id="use-cases-title" className="mt-1 text-lg font-semibold tracking-tight text-[#24352e]">Connect emerging technology to the work</h2>
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <article id="robotics" className="scroll-mt-24 overflow-hidden rounded-2xl border border-[#e5e8e2] bg-white shadow-[0_2px_8px_rgba(27,39,32,0.04)]">
            <div className="flex items-start justify-between gap-4 border-b border-[#edf0eb] p-5 sm:p-6">
              <div className="flex gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#edf3ee] text-[#436750]">
                  <Bot aria-hidden="true" className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#626e66]">Warehouse & intralogistics</p>
                  <h3 className="mt-1 text-lg font-semibold tracking-tight text-[#24352e]">Robotics that fits the flow</h3>
                </div>
              </div>
              <span className="shrink-0 rounded-full bg-[#f2f4ef] px-2.5 py-1 text-[10px] font-medium text-[#68756e]">Use-case design</span>
            </div>
            <div className="p-5 sm:p-6">
              <p className="max-w-xl text-sm leading-6 text-[#68756e]">
                Coordinate autonomous mobile robots with warehouse tasks, safe pedestrian zones and dock schedules. Start with a constrained process—such as replenishment or repetitive internal transport—then scale against service, safety and utilization measures.
              </p>
              <div className="mt-5 grid gap-2 sm:grid-cols-3">
                {["Task released", "Route coordinated", "Handoff confirmed"].map((item, index) => (
                  <div key={item} className="flex items-center gap-2 rounded-lg bg-[#f6f7f4] px-3 py-2.5 text-xs font-medium text-[#4c5d53]">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full border border-[#dbe4dc] bg-white text-[10px] text-[#557460]">{index + 1}</span>
                    {item}
                  </div>
                ))}
              </div>
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#edf0eb] pt-4">
                <span className="inline-flex items-center gap-2 text-xs text-[#626e66]"><Factory aria-hidden="true" className="h-4 w-4" /> Connects to warehouse operations</span>
                <Link href="/warehouse" className="inline-flex min-h-10 items-center gap-2 rounded-lg px-3 text-sm font-medium text-[#3c6649] hover:bg-[#f1f5f0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c96f4a]">
                  Explore warehouse <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </article>

          <article id="additive" className="scroll-mt-24 overflow-hidden rounded-2xl border border-[#e5e8e2] bg-white shadow-[0_2px_8px_rgba(27,39,32,0.04)]">
            <div className="flex items-start justify-between gap-4 border-b border-[#edf0eb] p-5 sm:p-6">
              <div className="flex gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#fbf0e9] text-[#a75d3b]">
                  <Boxes aria-hidden="true" className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#626e66]">Maintenance & spare parts</p>
                  <h3 className="mt-1 text-lg font-semibold tracking-tight text-[#24352e]">Additive manufacturing, on demand</h3>
                </div>
              </div>
              <span className="shrink-0 rounded-full bg-[#f2f4ef] px-2.5 py-1 text-[10px] font-medium text-[#68756e]">Use-case design</span>
            </div>
            <div className="p-5 sm:p-6">
              <p className="max-w-xl text-sm leading-6 text-[#68756e]">
                Explore local 3D printing for suitable, validated spare parts when lead time matters. A governed workflow checks part eligibility, approved files, material and quality before a print request can support a maintenance decision.
              </p>
              <ol className="mt-5 space-y-0">
                {["Maintenance need identified", "Part and print file validated", "Local print quality checked", "Asset returned to service"].map((item, index) => (
                  <li key={item} className="flex items-center gap-3 py-2">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#fbf0e9] text-[10px] font-semibold text-[#a75d3b]">{index + 1}</span>
                    <span className="text-xs font-medium text-[#4c5d53]">{item}</span>
                    {index < 3 && <ArrowDownRight aria-hidden="true" className="ml-auto h-4 w-4 text-[#c2a08f]" />}
                    {index === 3 && <Check aria-hidden="true" className="ml-auto h-4 w-4 text-[#61836a]" />}
                  </li>
                ))}
              </ol>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[#edf0eb] pt-4">
                <span className="inline-flex items-center gap-2 text-xs text-[#626e66]"><GitBranch aria-hidden="true" className="h-4 w-4" /> Links maintenance signals to supply decisions</span>
                <Link href="/fleet" className="inline-flex min-h-10 items-center gap-2 rounded-lg px-3 text-sm font-medium text-[#3c6649] hover:bg-[#f1f5f0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c96f4a]">
                  Explore fleet <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </article>
        </div>
      </section>

      <section aria-label="Digital twin connection" className="mt-7 flex flex-col gap-4 rounded-xl border border-[#dce5dc] bg-[#edf3ee] p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-[#436750]">
            <Cpu aria-hidden="true" className="h-[18px] w-[18px]" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-[#294337]">Test the process before changing the operation.</h2>
            <p className="mt-1 text-sm leading-5 text-[#607266]">Use the digital twin to explore scenarios and operational responses without implying a live robotics or print integration.</p>
          </div>
        </div>
        <Link href="/simulation" className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-lg bg-[#294337] px-4 text-sm font-medium text-white hover:bg-[#20372b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c96f4a] focus-visible:ring-offset-2">
          Open digital twin <ArrowRight aria-hidden="true" className="h-4 w-4" />
        </Link>
      </section>
    </div>
  );
}

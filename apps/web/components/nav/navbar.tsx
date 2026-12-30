"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  Activity,
  Boxes,
  Cpu,
  LayoutDashboard,
  Menu,
  Package,
  Thermometer,
  Truck,
  Warehouse,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navigation = [
  {
    label: "Operations",
    items: [
      { name: "Overview", href: "/", icon: LayoutDashboard },
      { name: "Fleet", href: "/fleet", icon: Truck },
      { name: "Orders", href: "/orders", icon: Package },
      { name: "Warehouse", href: "/warehouse", icon: Warehouse },
      { name: "Environment", href: "/environment", icon: Thermometer },
    ],
  },
  {
    label: "Digital development",
    items: [
      { name: "Innovation", href: "/innovation", icon: Boxes },
      { name: "Digital twin", href: "/simulation", icon: Cpu },
    ],
  },
];

const pageNames: Record<string, string> = {
  "/": "Overview",
  "/fleet": "Fleet",
  "/orders": "Orders",
  "/warehouse": "Warehouse",
  "/environment": "Environment",
  "/innovation": "Innovation",
  "/simulation": "Digital twin",
};

function NavigationLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <nav aria-label="Main navigation" className="space-y-7">
      {navigation.map((group) => (
        <div key={group.label}>
          <p className="px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
            {group.label}
          </p>
          <div className="mt-2 space-y-1">
            {group.items.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#df845b] focus-visible:ring-offset-2 focus-visible:ring-offset-[#172722]",
                    active
                      ? "bg-white/10 text-white"
                      : "text-slate-300 hover:bg-white/[0.07] hover:text-white"
                  )}
                >
                  <Icon aria-hidden="true" className={cn("h-[18px] w-[18px]", active ? "text-[#f0a27d]" : "text-slate-400")} />
                  {item.name}
                  {active && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-[#f0a27d]" />}
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );
}

function Brand({ darkText = false }: { darkText?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-3 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#df845b]">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#e88f67] text-[#172722]">
        <Activity aria-hidden="true" className="h-5 w-5" />
      </span>
      <span>
        <span className={cn("block text-[15px] font-semibold tracking-tight", darkText ? "text-[#24352e]" : "text-white")}>LogiTwin</span>
        <span className={cn("block text-[10px] tracking-wide", darkText ? "text-[#626e66]" : "text-slate-400")}>CONTROL TOWER</span>
      </span>
    </Link>
  );
}

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col bg-[#172722] px-4 py-6 md:flex">
        <div className="px-3">
          <Brand />
        </div>
        <div className="mt-10 flex-1">
          <NavigationLinks />
        </div>
        <div className="rounded-xl border border-white/10 bg-white/[0.04] p-4">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-200">
            <span className="h-2 w-2 rounded-full bg-[#8dc3a0]" />
            Operations workspace
          </div>
          <p className="mt-2 text-xs leading-5 text-slate-400">
            One view across transport, warehouse and digital initiatives.
          </p>
        </div>
      </aside>

      <header className="sticky top-0 z-20 border-b border-[#e5e8e2] bg-[#f5f6f3]/95 backdrop-blur md:ml-64">
        <div className="flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
              aria-expanded={mobileOpen}
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#e1e5de] text-[#33423b] hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c96f4a] md:hidden"
            >
              <Menu aria-hidden="true" className="h-5 w-5" />
            </button>
            <div className="md:hidden">
              <Brand darkText />
            </div>
            <div className="hidden text-sm text-[#66736d] md:block">
              Workspace <span className="mx-2 text-[#b8c0b9]">/</span>
              <span className="font-medium text-[#24352e]">{pageNames[pathname] || "Operations"}</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden rounded-full border border-[#dce4dc] bg-white px-3 py-1.5 text-xs font-medium text-[#53665a] sm:inline-flex">
              Logistics intelligence
            </span>
            <span aria-label="Workspace profile" className="flex h-9 w-9 items-center justify-center rounded-full bg-[#dce8df] text-xs font-semibold text-[#294337]">
              LT
            </span>
          </div>
        </div>
      </header>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <button
            type="button"
            aria-label="Close navigation"
            className="absolute inset-0 bg-[#101b17]/55"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative flex h-full w-[min(19rem,85vw)] flex-col bg-[#172722] px-4 py-5 shadow-2xl">
            <div className="flex items-center justify-between px-3">
              <Brand />
              <button
                type="button"
                aria-label="Close navigation"
                onClick={() => setMobileOpen(false)}
                className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-300 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#df845b]"
              >
                <X aria-hidden="true" className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-9 flex-1">
              <NavigationLinks onNavigate={() => setMobileOpen(false)} />
            </div>
            <p className="px-3 text-xs text-slate-400">LogiTwin · Operations workspace</p>
          </aside>
        </div>
      )}
    </>
  );
}
"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { Navbar } from "@/components/nav/navbar";

export function PageShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  if (pathname === "/") {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen bg-[#f5f6f3] text-[#24352e]">
      <Navbar />
      <main className="min-h-[calc(100vh-4rem)] md:ml-64">
        <div className="mx-auto w-full max-w-[1440px] px-4 py-7 sm:px-6 sm:py-9 lg:px-9">
          {children}
        </div>
      </main>
      <footer className="border-t border-[#e5e8e2] bg-[#f5f6f3] md:ml-64">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-1 px-4 py-5 text-xs text-[#626e66] sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-9">
          <span>LogiTwin · Connected logistics operations</span>
          <span>Operational data and digital initiatives, in one workspace.</span>
        </div>
      </footer>
    </div>
  );
}
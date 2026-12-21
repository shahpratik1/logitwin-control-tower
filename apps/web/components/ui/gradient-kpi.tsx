"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface GradientKPIProps {
  title: string;
  value: string | number;
  trend?: string;
  icon: React.ReactNode;
  gradient: string;
  subtitle?: string;
}

export function GradientKPI({
  title,
  value,
  icon,
  gradient,
  subtitle,
}: GradientKPIProps) {
  return (
    <div
      className={cn(
        "relative flex h-full min-h-[148px] flex-col overflow-hidden rounded-xl border border-[#e5e8e2] bg-white p-5 shadow-[0_1px_3px_rgba(27,39,32,0.04)] transition-shadow hover:shadow-md",
        gradient && "bg-white"
      )}
    >
      <div className="flex flex-1 flex-col">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#edf3ee] text-[#436750]">
            {icon}
          </div>
        </div>
        <p className="text-xs font-medium text-[#626e66]">{title}</p>
        <h3 className="mt-1 text-[1.65rem] font-semibold tracking-tight text-[#24352e]">{value}</h3>
        {subtitle && <p className="mt-auto pt-2 text-xs text-[#626e66]">{subtitle}</p>}
      </div>
    </div>
  );
}

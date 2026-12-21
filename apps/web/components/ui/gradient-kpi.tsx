"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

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
  trend,
  icon,
  gradient,
  subtitle,
}: GradientKPIProps) {
  return (
    <motion.div
      whileHover={{ y: -4 }}
      className={cn(
        "relative rounded-2xl p-6 overflow-hidden group h-full",
        gradient,
        "border border-white/20 shadow-md"
      )}
    >
      {/* Gradient background blob */}

      <div className="relative z-10 flex flex-col h-full">
        <div className="flex items-center justify-between mb-2">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-white/20 backdrop-blur-sm">
            {icon}
          </div>
          {trend && (
            <span className={cn("text-xs font-medium", trend.startsWith("-") ? "text-red-100" : "text-green-100")}>
              {trend}
            </span>
          )}
        </div>
        <h3 className="text-2xl font-bold text-white mb-1">{value}</h3>
        <p className="text-xs text-slate-200/80">{title}</p>
        {subtitle && <p className="text-[10px] text-slate-300/60 mt-0.5">{subtitle}</p>}
      </div>

      {/* Decorative bottom-right corner */}
      <div className="absolute bottom-0 right-0 w-24 h-24 bg-white/10 rounded-full blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
    </motion.div>
  );
}

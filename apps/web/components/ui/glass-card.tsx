import * as React from "react";
import { cn } from "@/lib/utils";

interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode;
  padding?: "none" | "sm" | "md" | "lg";
  hover?: boolean;
}

export function GlassCard({
  children,
  className,
  padding = "md",
  hover = false,
  ...props
}: GlassCardProps) {
  const paddingClasses = {
    none: "p-0",
    sm: "p-3",
    md: "p-6",
    lg: "p-8",
  };

  return (
    <div
      {...props}
      className={cn(
        "relative rounded-2xl bg-white/30 backdrop-blur-md border border-white/30 shadow-sm",
        hover && "hover:shadow-xl hover:bg-white/90 transition-all duration-300",
        paddingClasses[padding],
        className
      )}
    >
      {children}
    </div>
  );
}

export interface GlassCardHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}

export function GlassCardHeader({
  title,
  subtitle,
  action,
  className,
  ...props
}: GlassCardHeaderProps) {
  return (
    <div
      {...props}
      className={cn("flex flex-row items-center justify-between mb-4", className)}
    >
      <div>
        <h3 className="text-sm font-semibold text-slate-900 tracking-tight">{title}</h3>
        {subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}
      </div>
      {action && <div className="ml-2">{action}</div>}
    </div>
  );
}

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
        "relative rounded-xl border border-[#e5e8e2] bg-white shadow-[0_1px_3px_rgba(27,39,32,0.04)]",
        hover && "transition-shadow duration-200 hover:shadow-md",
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
        <h3 className="text-sm font-semibold tracking-tight text-[#2c3d33]">{title}</h3>
        {subtitle && <p className="text-xs text-[#626e66]">{subtitle}</p>}
      </div>
      {action && <div className="ml-2">{action}</div>}
    </div>
  );
}

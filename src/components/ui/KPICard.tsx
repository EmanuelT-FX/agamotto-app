"use client";

import { TrendingUp, TrendingDown, Minus, LucideIcon, Maximize2 } from "lucide-react";

interface KPICardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: {
    value: number;
    label?: string;
  };
  variant?: "blue" | "emerald" | "amber" | "violet" | "cyan" | "rose";
  expandable?: boolean;
}

const VARIANT_STYLES: Record<string, string> = {
  blue: "text-[var(--accent-primary)]",
  emerald: "text-emerald-400",
  amber: "text-amber-400",
  violet: "text-violet-400",
  cyan: "text-cyan-400",
  rose: "text-rose-400",
};

export function KPICard({
  title,
  value,
  icon: Icon,
  trend,
  variant = "blue",
  expandable,
}: KPICardProps) {
  const color = VARIANT_STYLES[variant] ?? VARIANT_STYLES.blue;
  const trendUp = trend && trend.value > 0;
  const trendDown = trend && trend.value < 0;
  const trendFlat = trend && trend.value === 0;

  return (
    <div className="group rounded-xl border border-[var(--border-default)] bg-[var(--bg-elevated)] p-5 transition hover:border-[var(--border-muted)] hover:bg-[var(--bg-elevated)]/80 relative overflow-hidden">
      {/* Subtle gradient accent */}
      <div className={`absolute inset-0 opacity-5 bg-gradient-to-br ${variant === "blue" ? "from-[var(--accent-primary)]" : variant === "emerald" ? "from-emerald-500" : variant === "amber" ? "from-amber-500" : variant === "violet" ? "from-violet-500" : variant === "cyan" ? "from-cyan-500" : "from-rose-500"} to-transparent`} />
      <div className="relative">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2.5 text-[var(--text-muted)]">
            <div className={`p-1.5 rounded-lg bg-[var(--bg-muted)] ${color} opacity-90`}>
              <Icon className="h-4 w-4" />
            </div>
            <span className="text-sm font-medium">{title}</span>
          </div>
          {expandable && (
            <button className="opacity-0 group-hover:opacity-100 p-1 rounded text-slate-500 hover:text-slate-300 transition">
              <Maximize2 className="h-4 w-4" />
            </button>
          )}
        </div>
        <p className={`mt-3 text-2xl font-bold ${color}`}>{value}</p>
        {trend && (
          <div className="mt-2 flex items-center gap-1.5 text-xs">
            {trendUp && <TrendingUp className="h-3.5 w-3.5 text-emerald-400" />}
            {trendDown && <TrendingDown className="h-3.5 w-3.5 text-red-400" />}
            {trendFlat && <Minus className="h-3.5 w-3.5 text-slate-500" />}
            <span className={trendUp ? "text-emerald-400" : trendDown ? "text-red-400" : "text-slate-500"}>
              {trendUp ? "+" : ""}{trend.value}%
              {trend.label && <span className="text-slate-500 ml-1">{trend.label}</span>}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

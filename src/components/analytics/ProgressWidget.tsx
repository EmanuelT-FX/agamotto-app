"use client";

import { Target } from "lucide-react";

interface ProgressWidgetProps {
  title: string;
  current: number;
  goal: number;
  unit?: string;
  subtitle?: string;
}

export function ProgressWidget({ title, current, goal, unit = "", subtitle }: ProgressWidgetProps) {
  const pct = goal > 0 ? Math.min(100, Math.round((current / goal) * 100)) : 0;

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-medium text-slate-300">{title}</h3>
        <Target className="h-4 w-4 text-slate-500" />
      </div>
      <div className="flex items-end gap-4">
        <div className="relative w-24 h-24 shrink-0">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
            <path
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              fill="none"
              stroke="#334155"
              strokeWidth="2.5"
            />
            <path
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              fill="none"
              stroke="#3b82f6"
              strokeWidth="2.5"
              strokeDasharray={`${pct}, 100`}
              strokeLinecap="round"
              className="transition-all duration-500"
            />
          </svg>
          <span className="absolute inset-0 flex items-center justify-center text-lg font-bold text-white">
            {pct}%
          </span>
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-2xl font-bold text-white">
            {current.toLocaleString()}{unit} / {goal.toLocaleString()}{unit}
          </p>
          {subtitle && (
            <p className="text-xs text-slate-500 mt-1">{subtitle}</p>
          )}
        </div>
      </div>
    </div>
  );
}

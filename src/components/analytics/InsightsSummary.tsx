"use client";

import { Sparkles } from "lucide-react";

interface InsightsSummaryProps {
  /** Resumen de insights generados a partir de los datos */
  insights: string[];
  title?: string;
}

export function InsightsSummary({ insights, title = "Insights automáticos" }: InsightsSummaryProps) {
  if (insights.length === 0) return null;

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5">
      <div className="flex items-center gap-2 mb-3">
        <Sparkles className="h-4 w-4 text-amber-400" />
        <h3 className="text-sm font-medium text-slate-300">{title}</h3>
      </div>
      <ul className="space-y-2">
        {insights.map((insight, i) => (
          <li
            key={i}
            className="text-sm text-slate-300 leading-relaxed flex items-start gap-2"
          >
            <span className="text-blue-400 shrink-0">•</span>
            <span>{insight}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

"use client";

import type { TooltipProps } from "recharts";

interface DataPoint {
  day?: string;
  runs?: number;
  avg?: number;
  max?: number;
  _yesterdayRuns?: number;
  _yesterdayAvg?: number;
}

export function ChartTooltipVsYesterday({
  active,
  payload,
  label,
  yesterdayData,
}: TooltipProps<number, string> & {
  yesterdayData?: Record<string, { runs?: number; avg?: number }>;
}) {
  if (!active || !payload?.length) return null;
  const p = payload[0]?.payload as DataPoint;
  const yesterday = yesterdayData?.[label ?? ""];
  const diffRuns = p.runs != null && yesterday?.runs != null ? p.runs - yesterday.runs : null;
  const diffAvg = p.avg != null && yesterday?.avg != null ? p.avg - yesterday.avg : null;

  return (
    <div
      className="rounded-lg border px-3 py-2 text-sm shadow-lg"
      style={{
        backgroundColor: "var(--tooltip-bg)",
        borderColor: "var(--tooltip-border)",
      }}
    >
      <p className="font-medium text-[var(--text-primary)] mb-1">{label}</p>
      {payload.map((entry) => (
        <p key={entry.dataKey} className="text-[var(--text-muted)]">
          {entry.name}: <span className="text-[var(--text-primary)] font-medium">{entry.value}</span>
        </p>
      ))}
      {diffRuns != null && (
        <p className="text-xs mt-1 text-[var(--text-muted)]">
          vs ayer: <span className={diffRuns >= 0 ? "text-[var(--accent-emerald)]" : "text-[var(--accent-rose)]"}>
            {diffRuns >= 0 ? "+" : ""}{diffRuns} runs
          </span>
        </p>
      )}
      {diffAvg != null && diffRuns == null && (
        <p className="text-xs mt-1 text-[var(--text-muted)]">
          vs ayer: <span className={diffAvg >= 0 ? "text-[var(--accent-emerald)]" : "text-[var(--accent-rose)]"}>
            {diffAvg >= 0 ? "+" : ""}{diffAvg} avg
          </span>
        </p>
      )}
    </div>
  );
}

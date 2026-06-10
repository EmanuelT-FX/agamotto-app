"use client";

import { FileText } from "lucide-react";
import type { Run, KpiPoint } from "@/lib/api";

function formatDuration(sec?: number) {
  if (sec == null) return "—";
  const m = Math.floor(sec / 60);
  const s = Math.round(sec % 60);
  return m > 0 ? `${m}m ${s}s` : `${s}s`;
}

interface RunSummaryTextProps {
  run: Run;
  kpis: KpiPoint[];
  hasPredictions: boolean;
  alertsCount: number;
}

const CLASS_LABELS: Record<string, string> = {
  total: "total",
  person: "people",
  car: "vehicles (car)",
  motorcycle: "motorcycles",
  bus: "buses",
  truck: "trucks",
};

export function RunSummaryText({
  run,
  kpis,
  hasPredictions,
  alertsCount,
}: RunSummaryTextProps) {
  const source = run.site_name || run.camera_name || run.source?.split("/").pop() || "unknown source";
  const totalKpi = kpis.find((k) => k.class === "total");
  const dominantClass = kpis
    .filter((k) => k.class && k.class !== "total" && (k.max ?? 0) > 0)
    .sort((a, b) => (b.max ?? 0) - (a.max ?? 0))[0];
  const reliabilityPct =
    run.reliability_score != null ? Math.round(run.reliability_score * 100) : null;

  const parts: string[] = [];
  parts.push(
    `This run processed ${run.total_frames ?? "—"} frames in ${formatDuration(run.duration_sec)}, `
  );
  parts.push(
    `with an average congestion of ${run.avg_total_count?.toFixed(1) ?? "—"} objects and a peak of ${run.max_total_count ?? "—"}. `
  );
  if (dominantClass) {
    const label = CLASS_LABELS[dominantClass.class ?? ""] ?? dominantClass.class;
    parts.push(
      `The dominant class was "${label}" (average ${dominantClass.avg?.toFixed(1) ?? "—"}, max ${dominantClass.max ?? "—"}). `
    );
  }
  if (totalKpi?.p90 != null) {
    parts.push(`The 90th percentile (P90) was ${Math.round(totalKpi.p90)}. `);
  }
  if (reliabilityPct != null) {
    parts.push(`System reliability: ${reliabilityPct}%. `);
  }
  if (run.peak_interval_start_sec != null && run.peak_interval_end_sec != null) {
    parts.push(
      `The peak congestion interval occurred between ${run.peak_interval_start_sec.toFixed(1)}s and ${run.peak_interval_end_sec.toFixed(1)}s. `
    );
  }
  if (hasPredictions) {
    parts.push(
      "ML predictions were generated for this run; check the Actual vs Predicted chart to assess accuracy. "
    );
  }
  if (alertsCount > 0) {
    parts.push(`${alertsCount} alerts were detected during processing.`);
  } else {
    parts.push("No alerts were recorded.");
  }

  const summary = parts.join("").trim();

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5">
      <div className="flex items-center gap-2 mb-3">
        <FileText className="h-4 w-4 text-blue-400" />
        <h3 className="text-sm font-medium text-slate-300">Executive summary</h3>
      </div>
      <p className="text-sm text-slate-300 leading-relaxed">{summary}</p>
      <p className="mt-3 text-xs text-slate-500">
        Source: {source}
        {run.camera_name && ` · Camera: ${run.camera_name}`}
      </p>
    </div>
  );
}

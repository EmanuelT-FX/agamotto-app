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
  person: "personas",
  car: "vehículos (car)",
  motorcycle: "motos",
  bus: "autobuses",
  truck: "camiones",
};

export function RunSummaryText({
  run,
  kpis,
  hasPredictions,
  alertsCount,
}: RunSummaryTextProps) {
  const source = run.site_name || run.camera_name || run.source?.split("/").pop() || "fuente desconocida";
  const totalKpi = kpis.find((k) => k.class === "total");
  const dominantClass = kpis
    .filter((k) => k.class && k.class !== "total" && (k.max ?? 0) > 0)
    .sort((a, b) => (b.max ?? 0) - (a.max ?? 0))[0];
  const reliabilityPct =
    run.reliability_score != null ? Math.round(run.reliability_score * 100) : null;

  const parts: string[] = [];
  parts.push(
    `Este run procesó ${run.total_frames ?? "—"} frames en ${formatDuration(run.duration_sec)}, `
  );
  parts.push(
    `con una congestión media de ${run.avg_total_count?.toFixed(1) ?? "—"} objetos y un pico de ${run.max_total_count ?? "—"}. `
  );
  if (dominantClass) {
    const label = CLASS_LABELS[dominantClass.class ?? ""] ?? dominantClass.class;
    parts.push(
      `La clase dominante fue "${label}" (promedio ${dominantClass.avg?.toFixed(1) ?? "—"}, máx ${dominantClass.max ?? "—"}). `
    );
  }
  if (totalKpi?.p90 != null) {
    parts.push(`El percentil 90 (P90) fue de ${Math.round(totalKpi.p90)}. `);
  }
  if (reliabilityPct != null) {
    parts.push(`Fiabilidad del sistema: ${reliabilityPct}%. `);
  }
  if (run.peak_interval_start_sec != null && run.peak_interval_end_sec != null) {
    parts.push(
      `El intervalo de máxima congestión ocurrió entre ${run.peak_interval_start_sec.toFixed(1)}s y ${run.peak_interval_end_sec.toFixed(1)}s. `
    );
  }
  if (hasPredictions) {
    parts.push(
      "Se generaron predicciones ML para este run; revisa el gráfico Real vs Predicho para evaluar la precisión. "
    );
  }
  if (alertsCount > 0) {
    parts.push(`Se detectaron ${alertsCount} alertas durante el procesamiento.`);
  } else {
    parts.push("No se registraron alertas.");
  }

  const summary = parts.join("").trim();

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5">
      <div className="flex items-center gap-2 mb-3">
        <FileText className="h-4 w-4 text-blue-400" />
        <h3 className="text-sm font-medium text-slate-300">Resumen ejecutivo</h3>
      </div>
      <p className="text-sm text-slate-300 leading-relaxed">{summary}</p>
      <p className="mt-3 text-xs text-slate-500">
        Origen: {source}
        {run.camera_name && ` · Cámara: ${run.camera_name}`}
      </p>
    </div>
  );
}

/**
 * Utilidades de exportación: CSV y Excel (nivel Palantir).
 */

export function downloadCsv(filename: string, rows: Record<string, string | number | null | undefined>[]) {
  if (rows.length === 0) return;
  const headers = Object.keys(rows[0]!);
  const csvContent = [
    headers.join(","),
    ...rows.map((r) =>
      headers
        .map((h) => {
          const v = r[h];
          if (v == null) return "";
          const s = String(v);
          return s.includes(",") || s.includes('"') || s.includes("\n") ? `"${s.replace(/"/g, '""')}"` : s;
        })
        .join(",")
    ),
  ].join("\n");
  const blob = new Blob(["\uFEFF" + csvContent], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

/** Genera CSV de runs para Analytics/Overview */
export function exportRunsToCsv(
  runs: Array<{
    id?: string;
    source?: string;
    site_name?: string;
    camera_name?: string;
    avg_total_count?: number | null;
    max_total_count?: number | null;
    duration_sec?: number | null;
    created_at?: string | null;
  }>,
  filename = "runs.csv"
) {
  const rows = runs.map((r) => ({
    Run: r.id ?? "",
    Origen: (r.site_name || r.camera_name || r.source?.split("/").pop()) ?? "",
    Prom: r.avg_total_count ?? "",
    Max: r.max_total_count ?? "",
    Duracion_sec: r.duration_sec ?? "",
    Fecha: r.created_at ? new Date(r.created_at).toLocaleString("es") : "",
  }));
  downloadCsv(filename, rows);
}

/** Genera CSV de resumen diario */
export function exportDailyToCsv(
  daily: Array<{ day?: string; runs?: number; avg_total_count?: number; max_total_count?: number }>,
  filename = "actividad_diaria.csv"
) {
  const rows = daily.map((d) => ({
    Fecha: d.day ?? "",
    Runs: d.runs ?? "",
    Promedio_congestion: d.avg_total_count ?? "",
    Max_congestion: d.max_total_count ?? "",
  }));
  downloadCsv(filename, rows);
}

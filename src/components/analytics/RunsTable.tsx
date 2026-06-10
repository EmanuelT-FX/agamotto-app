"use client";

import Link from "next/link";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { ChevronRight, Truck, MapPin } from "lucide-react";
import type { Run } from "@/lib/api";

type StatusFilter = "all" | "high" | "medium" | "low";

interface RunsTableProps {
  runs: Run[];
  total: number;
  statusFilter: StatusFilter;
  onStatusFilterChange: (s: StatusFilter) => void;
  maxRows?: number;
}

const STATUS_TABS: { id: StatusFilter; label: string }[] = [
  { id: "all", label: "Todos" },
  { id: "high", label: "Alta congestión" },
  { id: "medium", label: "Media" },
  { id: "low", label: "Baja" },
];

function getCongestionLevel(max?: number | null): "high" | "medium" | "low" {
  if (max == null || max === 0) return "low";
  if (max >= 10) return "high";
  if (max >= 5) return "medium";
  return "low";
}

export function RunsTable({
  runs,
  total,
  statusFilter,
  onStatusFilterChange,
  maxRows = 10,
}: RunsTableProps) {
  const filtered = runs.filter((r) => {
    const level = getCongestionLevel(r.max_total_count);
    if (statusFilter === "all") return true;
    return level === statusFilter;
  });

  const displayRuns = filtered.slice(0, maxRows);

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/50 overflow-hidden">
      <div className="p-4 border-b border-slate-800 flex items-center justify-between flex-wrap gap-3">
        <h3 className="text-sm font-medium text-slate-300 flex items-center gap-2">
          <Truck className="h-4 w-4" />
          Runs recientes
        </h3>
        <div className="flex rounded-lg border border-slate-700 overflow-hidden">
          {STATUS_TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => onStatusFilterChange(t.id)}
              className={`px-3 py-1.5 text-xs font-medium transition ${
                statusFilter === t.id
                  ? "bg-blue-500/30 text-blue-300"
                  : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-800">
              <th className="text-left py-3 px-4 text-slate-500 font-medium">Run</th>
              <th className="text-left py-3 px-4 text-slate-500 font-medium">Origen</th>
              <th className="text-right py-3 px-4 text-slate-500 font-medium">Prom</th>
              <th className="text-right py-3 px-4 text-slate-500 font-medium">Máx</th>
              <th className="text-left py-3 px-4 text-slate-500 font-medium">Fecha</th>
              <th className="w-8" />
            </tr>
          </thead>
          <tbody>
            {displayRuns.map((r) => {
              const level = getCongestionLevel(r.max_total_count);
              const levelColor =
                level === "high" ? "text-amber-400" : level === "medium" ? "text-slate-300" : "text-slate-500";
              return (
                <tr
                  key={r.id}
                  className="border-b border-slate-800/50 hover:bg-slate-800/30 transition"
                >
                  <td className="py-3 px-4">
                    <Link
                      href={`/runs/${r.id}`}
                      className="text-blue-400 hover:text-blue-300 font-medium"
                    >
                      {r.id}
                    </Link>
                  </td>
                  <td className="py-3 px-4 text-slate-400 flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 shrink-0" />
                    {r.site_name || r.camera_name || r.source?.split("/").pop() || "—"}
                  </td>
                  <td className={`py-3 px-4 text-right ${levelColor}`}>
                    {r.avg_total_count != null ? r.avg_total_count.toFixed(1) : "—"}
                  </td>
                  <td className={`py-3 px-4 text-right font-medium ${levelColor}`}>
                    {r.max_total_count ?? "—"}
                  </td>
                  <td className="py-3 px-4 text-slate-500">
                    {r.created_at
                      ? format(new Date(r.created_at), "d MMM, HH:mm", { locale: es })
                      : "—"}
                  </td>
                  <td className="py-3 px-2">
                    <Link
                      href={`/runs/${r.id}`}
                      className="p-1 rounded text-slate-500 hover:text-blue-400 hover:bg-slate-800 transition"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {filtered.length === 0 && (
        <div className="py-12 text-center text-slate-500 text-sm">
          No hay runs que coincidan con el filtro
        </div>
      )}
      {total > maxRows && statusFilter === "all" && (
        <div className="p-3 border-t border-slate-800 text-center">
          <Link
            href="/runs"
            className="text-sm text-blue-400 hover:text-blue-300"
          >
            Ver todos los {total} runs →
          </Link>
        </div>
      )}
    </div>
  );
}

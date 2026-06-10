"use client";

import { useState } from "react";
import Link from "next/link";
import {
  useReactTable,
  getCoreRowModel,
  flexRender,
  createColumnHelper,
} from "@tanstack/react-table";
import { useQuery } from "@tanstack/react-query";
import { format, subDays } from "date-fns";
import { getRuns, type Run } from "@/lib/api";
import { Header } from "@/components/Header";
import { CompareRunsModal } from "@/components/run/CompareRunsModal";
import { DateRangeFilter, type DatePreset } from "@/components/ui/DateRangeFilter";
import { Video, ChevronRight, GitCompare } from "lucide-react";
import { SkeletonRunRow } from "@/components/Skeleton";

function formatDate(iso?: string) {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("es", { dateStyle: "short", timeStyle: "short" });
}

function formatDuration(sec?: number) {
  if (sec == null) return "—";
  const m = Math.floor(sec / 60);
  const s = Math.round(sec % 60);
  return m > 0 ? `${m}m ${s}s` : `${s}s`;
}

const columnHelper = createColumnHelper<Run>();

const columns = [
  columnHelper.accessor("id", {
    header: "Run",
    cell: (c) => (
      <Link href={`/runs/${c.row.original.id}`} className="font-medium text-[var(--accent-blue)] hover:text-[var(--accent-blue)]/80">
        {c.getValue() as string}
      </Link>
    ),
  }),
  columnHelper.accessor(
    (r) => r.site_name || r.camera_name || r.source?.split("/").pop() || "—",
    { id: "origin", header: "Origen" }
  ),
  columnHelper.accessor("avg_total_count", {
    header: "Prom",
    cell: (c) => (c.getValue() != null ? (c.getValue() as number).toFixed(1) : "—"),
  }),
  columnHelper.accessor("max_total_count", {
    header: "Máx",
    cell: (c) => (
      <span className="font-medium text-[var(--accent-amber)]">{c.getValue() ?? "—"}</span>
    ),
  }),
  columnHelper.accessor("created_at", {
    header: "Fecha",
    cell: (c) => formatDate(c.getValue() as string),
  }),
  columnHelper.display({
    id: "actions",
    cell: (c) => (
      <Link
        href={`/runs/${c.row.original.id}`}
        className="p-1 rounded text-[var(--text-tertiary)] hover:text-[var(--accent-blue)] hover:bg-[var(--bg-hover)] transition"
      >
        <ChevronRight className="h-4 w-4" />
      </Link>
    ),
  }),
];

export default function RunsListPage() {
  const [compareOpen, setCompareOpen] = useState(false);
  const [datePreset, setDatePreset] = useState<DatePreset>("30d");

  const days = datePreset === "7d" ? 7 : datePreset === "30d" ? 30 : 90;
  const dateTo = format(new Date(), "yyyy-MM-dd");
  const dateFrom = format(subDays(new Date(), days), "yyyy-MM-dd");

  const { data, isLoading } = useQuery({
    queryKey: ["runs", 100, dateFrom, dateTo],
    queryFn: () => getRuns({ limit: 100, date_from: dateFrom, date_to: dateTo }),
  });
  const runs = data?.runs ?? [];
  const total = data?.total ?? 0;

  const table = useReactTable({
    data: runs,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <>
      <Header
        title="Runs"
        subtitle={isLoading ? "Cargando..." : `${total} grabaciones`}
        breadcrumbs={[{ label: "Runs", href: "/runs" }]}
      />
      <div className="p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <DateRangeFilter preset={datePreset} onPresetChange={setDatePreset} />
          <button
            onClick={() => setCompareOpen(true)}
            disabled={runs.length < 2}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[var(--accent-primary-muted)] text-[var(--accent-primary)] hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition text-sm"
          >
            <GitCompare className="h-4 w-4" />
            Comparar runs (PDF)
          </button>
        </div>
        <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-elevated)] overflow-hidden">
          {isLoading ? (
            <>
              {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                <SkeletonRunRow key={i} />
              ))}
            </>
          ) : runs.length === 0 ? (
            <div className="py-16 text-center text-[var(--text-muted)]">No hay runs.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  {table.getHeaderGroups().map((hg) => (
                    <tr key={hg.id} className="border-b border-[var(--border-default)]">
                      {hg.headers.map((h) => (
                        <th
                          key={h.id}
                          className="text-left py-3 px-5 text-[var(--text-muted)] font-medium"
                        >
                          {flexRender(h.column.columnDef.header, h.getContext())}
                        </th>
                      ))}
                    </tr>
                  ))}
                </thead>
                <tbody>
                  {table.getRowModel().rows.map((row) => (
                    <tr
                      key={row.id}
                      className="border-b border-[var(--border-default)]/50 hover:bg-[var(--bg-hover)] transition"
                    >
                      {row.getVisibleCells().map((cell) => (
                        <td key={cell.id} className="py-3 px-5 text-[var(--text-secondary)]">
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
      {compareOpen && (
        <CompareRunsModal runs={runs} onClose={() => setCompareOpen(false)} />
      )}
    </>
  );
}

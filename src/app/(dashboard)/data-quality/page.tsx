"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import {
  getDataQuality,
  getDataQualityDaily,
  getDataQualityIncomplete,
  type DataQuality,
  type DataQualityDailyPoint,
  type DataQualityIncomplete,
  type RunIncomplete,
} from "@/lib/api";
import { Header } from "@/components/Header";
import { format } from "date-fns";
import { MapPin, Video, Crosshair, ShieldCheck, AlertCircle } from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

function QualityGauge({
  title,
  value,
  icon: Icon,
}: {
  title: string;
  value: number;
  icon: React.ElementType;
}) {
  const pct = Math.min(100, Math.max(0, value ?? 0));
  const color =
    pct >= 80 ? "var(--accent-primary)" : pct >= 50 ? "var(--accent-amber)" : "var(--accent-rose)";

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-elevated)] p-5">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2 text-[var(--text-muted)]">
          <Icon className="h-4 w-4" />
          <span className="text-sm font-medium">{title}</span>
        </div>
        <span className="text-xl font-bold" style={{ color }}>
          {typeof value === "number" ? value.toFixed(1) : "—"}%
        </span>
      </div>
      <div className="h-2 rounded-full bg-[var(--bg-muted)] overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${pct}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );
}

function IncompleteRunsList({
  title,
  runs,
  missingType,
}: {
  title: string;
  runs: RunIncomplete[];
  missingType: string;
}) {
  if (!runs?.length)
    return (
      <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-elevated)] p-5">
        <h3 className="text-sm font-medium text-[var(--text-muted)] mb-3">{title}</h3>
        <p className="text-sm text-[var(--text-tertiary)]">No hay runs con datos incompletos.</p>
      </div>
    );

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-elevated)] overflow-hidden">
      <h3 className="text-sm font-medium text-[var(--text-muted)] px-5 py-3 border-b border-[var(--border-default)]">
        {title} ({runs.length})
      </h3>
      <div className="max-h-48 overflow-y-auto">
        <table className="w-full text-sm">
          <thead className="sticky top-0 bg-[var(--bg-elevated)]">
            <tr className="text-left text-[var(--text-tertiary)]">
              <th className="px-5 py-2 font-medium">Run</th>
              <th className="px-5 py-2 font-medium">Sitio</th>
              <th className="px-5 py-2 font-medium">Cámara</th>
              <th className="px-5 py-2 font-medium">Fecha</th>
            </tr>
          </thead>
          <tbody>
            {runs.map((r) => (
              <tr key={r.id} className="border-t border-[var(--border-default)] hover:bg-[var(--bg-hover)]">
                <td className="px-5 py-2">
                  <Link
                    href={`/runs/${r.id}`}
                    className="text-[var(--accent-primary)] hover:underline font-mono text-xs"
                  >
                    {r.id.slice(0, 8)}…
                  </Link>
                </td>
                <td className="px-5 py-2 text-[var(--text-secondary)]">
                  {missingType === "site" ? "—" : r.site_name || r.site_id || "—"}
                </td>
                <td className="px-5 py-2 text-[var(--text-secondary)]">
                  {missingType === "camera" ? "—" : r.camera_name || r.camera_id || "—"}
                </td>
                <td className="px-5 py-2 text-[var(--text-tertiary)]">
                  {r.created_at ? format(new Date(r.created_at), "dd/MM/yyyy HH:mm") : "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function DataQualityPage() {
  const { data: quality, isLoading: loadingQuality } = useQuery({
    queryKey: ["dataQuality"],
    queryFn: () => getDataQuality(),
  });
  const { data: daily = [], isLoading: loadingDaily } = useQuery({
    queryKey: ["dataQualityDaily"],
    queryFn: () => getDataQualityDaily(30),
  });
  const { data: incomplete = {}, isLoading: loadingIncomplete } = useQuery({
    queryKey: ["dataQualityIncomplete"],
    queryFn: () => getDataQualityIncomplete(),
  });

  const q = quality as DataQuality | undefined;
  const inc = incomplete as DataQualityIncomplete;
  const dailyData = (daily as DataQualityDailyPoint[]).map((d) => ({
    ...d,
    day: d.day ? format(new Date(d.day), "dd/MM") : "",
  })).reverse();

  const compositeScore =
    q && typeof q.pct_with_site === "number" && typeof q.pct_with_camera === "number" && typeof q.pct_with_coords === "number"
      ? (q.pct_with_site + q.pct_with_camera + q.pct_with_coords) / 3
      : null;
  const pctReliability =
    q?.total_runs && q?.runs_high_reliability != null
      ? (q.runs_high_reliability / q.total_runs) * 100
      : q?.pct_high_reliability ?? null;

  return (
    <div className="min-h-screen">
      <Header
        title="Calidad de datos"
        subtitle="Completitud de site, cámara, coordenadas y confiabilidad"
        breadcrumbs={[{ label: "Dashboard", href: "/" }, { label: "Calidad de datos", href: "/data-quality" }]}
      />
      <main className="p-6 space-y-6">
        {loadingQuality ? (
          <div className="text-[var(--text-muted)]">Cargando métricas…</div>
        ) : (
          <>
            <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-elevated)] p-5 flex flex-col items-center justify-center">
                <p className="text-sm text-[var(--text-muted)] mb-1">Puntuación global</p>
                <p
                  className="text-4xl font-bold"
                  style={{
                    color:
                      compositeScore == null
                        ? "var(--text-muted)"
                        : compositeScore >= 80
                          ? "var(--accent-primary)"
                          : compositeScore >= 50
                            ? "var(--accent-amber)"
                            : "var(--accent-rose)",
                  }}
                >
                  {compositeScore != null ? compositeScore.toFixed(1) : "—"}%
                </p>
                <p className="text-xs text-[var(--text-tertiary)] mt-1">
                  Promedio: site, cámara, coords
                </p>
              </div>
              <QualityGauge
                title="Con sitio"
                value={q?.pct_with_site ?? 0}
                icon={MapPin}
              />
              <QualityGauge
                title="Con cámara"
                value={q?.pct_with_camera ?? 0}
                icon={Video}
              />
              <QualityGauge
                title="Con coordenadas"
                value={q?.pct_with_coords ?? 0}
                icon={Crosshair}
              />
              <QualityGauge
                title="Alta confiabilidad"
                value={pctReliability ?? 0}
                icon={ShieldCheck}
              />
            </section>

            {!loadingDaily && dailyData.length > 0 && (
              <section className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-elevated)] p-5">
                <h2 className="text-sm font-medium text-[var(--text-muted)] mb-4">
                  Evolución de la calidad (últimos 30 días)
                </h2>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={dailyData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" />
                      <XAxis dataKey="day" stroke="var(--text-tertiary)" fontSize={11} />
                      <YAxis stroke="var(--text-tertiary)" fontSize={11} domain={[0, 100]} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "var(--tooltip-bg)",
                          border: "1px solid var(--tooltip-border)",
                          borderRadius: "8px",
                        }}
                        formatter={(value: number) => [`${value.toFixed(1)}%`, ""]}
                        labelFormatter={(label) => `Día: ${label}`}
                      />
                      <Legend />
                      <Area
                        type="monotone"
                        dataKey="pct_with_site"
                        name="Con sitio"
                        stroke="var(--accent-primary)"
                        fill="var(--accent-primary-muted)"
                        strokeWidth={2}
                      />
                      <Area
                        type="monotone"
                        dataKey="pct_with_camera"
                        name="Con cámara"
                        stroke="var(--accent-violet)"
                        fill="rgba(139, 92, 246, 0.2)"
                        strokeWidth={2}
                      />
                      <Area
                        type="monotone"
                        dataKey="pct_with_coords"
                        name="Con coords"
                        stroke="var(--accent-cyan)"
                        fill="rgba(6, 182, 212, 0.2)"
                        strokeWidth={2}
                      />
                      <Area
                        type="monotone"
                        dataKey="pct_high_reliability"
                        name="Alta confiabilidad"
                        stroke="var(--accent-emerald)"
                        fill="var(--accent-emerald-muted)"
                        strokeWidth={2}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </section>
            )}

            <section>
              <h2 className="text-base font-medium text-[var(--text-primary)] mb-4 flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-[var(--accent-amber)]" />
                Datos incompletos
              </h2>
              {loadingIncomplete ? (
                <div className="text-[var(--text-muted)]">Cargando…</div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <IncompleteRunsList
                    title="Runs sin sitio"
                    runs={inc.runs_missing_site ?? []}
                    missingType="site"
                  />
                  <IncompleteRunsList
                    title="Runs sin cámara"
                    runs={inc.runs_missing_camera ?? []}
                    missingType="camera"
                  />
                  <IncompleteRunsList
                    title="Runs sin coordenadas"
                    runs={inc.runs_missing_coords ?? []}
                    missingType="coords"
                  />
                </div>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  );
}

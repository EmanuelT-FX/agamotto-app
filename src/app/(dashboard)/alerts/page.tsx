"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  getAlertsDashboard,
  getStatsBySite,
  getStatsByCamera,
  type AlertWithRun,
  type StatsBySite,
  type StatsByCamera,
} from "@/lib/api";
import { Header } from "@/components/Header";
import { AlertTriangle, Filter, ChevronRight } from "lucide-react";
import { format, subDays } from "date-fns";
import { DateRangeFilter, type DatePreset } from "@/components/ui/DateRangeFilter";

function formatDuration(sec?: number) {
  if (sec == null) return "—";
  const m = Math.floor(sec / 60);
  const s = Math.round(sec % 60);
  return m > 0 ? `${m}m ${s}s` : `${s}s`;
}

export default function AlertsPage() {
  const [alerts, setAlerts] = useState<AlertWithRun[]>([]);
  const [sites, setSites] = useState<StatsBySite[]>([]);
  const [cameras, setCameras] = useState<StatsByCamera[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [datePreset, setDatePreset] = useState<DatePreset>("30d");
  const [siteFilter, setSiteFilter] = useState<string>("");
  const [cameraFilter, setCameraFilter] = useState<string>("");
  const [typeFilter, setTypeFilter] = useState<string>("");

  const days = datePreset === "7d" ? 7 : datePreset === "30d" ? 30 : 90;
  const dateTo = format(new Date(), "yyyy-MM-dd");
  const dateFrom = format(subDays(new Date(), days), "yyyy-MM-dd");

  useEffect(() => {
    Promise.all([
      getAlertsDashboard({
        limit: 200,
        date_from: dateFrom,
        date_to: dateTo,
        site_id: siteFilter || undefined,
        camera_id: cameraFilter || undefined,
        type: typeFilter || undefined,
      }),
      getStatsBySite(),
      getStatsByCamera(),
    ])
      .then(([a, s, c]) => {
        setAlerts(a);
        setSites(s);
        setCameras(c);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [dateFrom, dateTo, siteFilter, cameraFilter, typeFilter]);

  const uniqueTypes = Array.from(new Set(alerts.map((a) => a.type).filter(Boolean))) as string[];

  if (loading) {
    return (
      <>
        <Header title="Alertas" subtitle="Dashboard de alertas con filtros" />
        <div className="p-6">
          <div className="h-64 rounded-xl bg-slate-800/50 animate-pulse" />
        </div>
      </>
    );
  }

  if (error) {
    return (
      <>
        <Header title="Alertas" subtitle="Error" />
        <div className="p-6">
          <div className="rounded-xl border border-red-500/30 bg-red-950/20 p-6 text-red-400">
            {error}
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Header
        title="Alertas"
        subtitle="Dashboard de alertas · Filtros por sitio, cámara, tipo y fecha"
      />
      <div className="p-6 space-y-6">
        <div className="flex flex-wrap items-center gap-4">
          <DateRangeFilter preset={datePreset} onPresetChange={setDatePreset} />
          <div className="flex items-center gap-2 flex-wrap">
            <Filter className="h-4 w-4 text-slate-500" />
            <select
              value={siteFilter}
              onChange={(e) => setSiteFilter(e.target.value)}
              className="h-9 rounded-lg border border-slate-700 bg-slate-800/50 px-3 text-sm text-slate-200 focus:border-blue-500/50"
            >
              <option value="">Todos los sitios</option>
              {sites.map((s) => (
                <option key={s.site_id} value={s.site_id}>
                  {s.site_name}
                </option>
              ))}
            </select>
            <select
              value={cameraFilter}
              onChange={(e) => setCameraFilter(e.target.value)}
              className="h-9 rounded-lg border border-slate-700 bg-slate-800/50 px-3 text-sm text-slate-200 focus:border-blue-500/50"
            >
              <option value="">Todas las cámaras</option>
              {cameras.map((c) => (
                <option key={c.camera_id} value={c.camera_id}>
                  {c.camera_name}
                </option>
              ))}
            </select>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="h-9 rounded-lg border border-slate-700 bg-slate-800/50 px-3 text-sm text-slate-200 focus:border-blue-500/50"
            >
              <option value="">Todos los tipos</option>
              {uniqueTypes.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/50 overflow-hidden">
          <div className="p-4 border-b border-slate-800 flex items-center justify-between">
            <h3 className="text-sm font-medium text-slate-300 flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-400" />
              {alerts.length} alertas
            </h3>
          </div>
          {alerts.length === 0 ? (
            <div className="py-16 text-center text-slate-500">
              No hay alertas en el período seleccionado.
            </div>
          ) : (
            <div className="divide-y divide-slate-800 max-h-[70vh] overflow-y-auto">
              {alerts.map((a, i) => (
                <Link
                  key={`${a.run_id}-${a.start_sec}-${i}`}
                  href={`/runs/${a.run_id}`}
                  className="flex items-center gap-4 px-5 py-4 hover:bg-slate-800/30 transition group"
                >
                  <span className="text-xs font-medium px-2 py-1 rounded bg-amber-500/20 text-amber-400 shrink-0">
                    {a.type || "alerta"}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-slate-200 truncate">{a.run_id}</p>
                    <p className="text-sm text-slate-500 truncate">
                      {a.site_name || a.camera_name || "—"} · {a.rule || a.zone || a.class || "—"}
                    </p>
                  </div>
                  <div className="text-sm text-slate-400 shrink-0">
                    {formatDuration(a.duration_sec)}
                  </div>
                  <div className="text-xs text-slate-500 shrink-0">
                    {a.created_at ? format(new Date(a.created_at), "dd/MM HH:mm") : "—"}
                  </div>
                  <ChevronRight className="h-5 w-5 text-slate-500 group-hover:text-blue-400 shrink-0" />
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}

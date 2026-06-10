"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  getAnalyticsOverview,
  getStatsBySite,
  getStatsByCamera,
  getHeatmapTemporal,
  getClassTrends,
  getAnomalyRuns,
  getTopZones,
  getDailySummary,
  getRuns,
  getPredictionsByCamera,
  getPredictionsBySite,
  getKpisByHourSlot,
  getCongestionVsCamera,
  getDataQuality,
  type AnalyticsOverview,
  type StatsBySite,
  type StatsByCamera,
  type HeatmapCell,
  type ClassTrendPoint,
  type TopZonePoint,
  type DailySummaryPoint,
  type Run,
  type PredictionsByCamera,
  type PredictionsBySite,
  type KpisByHourSlot,
  type DataQuality,
} from "@/lib/api";
import { Header } from "@/components/Header";
import { format, subDays } from "date-fns";
import {
  Activity,
  AlertTriangle,
  MapPin,
  Video,
  Layers,
  Clock,
  TrendingUp,
} from "lucide-react";
import { KPICard } from "@/components/ui/KPICard";
import { DateRangeFilter, type DatePreset } from "@/components/ui/DateRangeFilter";
import { ProgressWidget } from "@/components/analytics/ProgressWidget";
import { DistributionDonut } from "@/components/analytics/DistributionDonut";
import { FleetDistribution } from "@/components/analytics/FleetDistribution";
import { RunsTable } from "@/components/analytics/RunsTable";
import { AlertBanner } from "@/components/analytics/AlertBanner";
import { PredictionsAggregated } from "@/components/analytics/PredictionsAggregated";
import { KPIsByHourSlotChart } from "@/components/analytics/KPIsByHourSlot";
import { RunsTimelineByCamera } from "@/components/analytics/RunsTimelineByCamera";
import { InsightsWithAI } from "@/components/analytics/InsightsWithAI";
import { exportRunsToCsv, exportDailyToCsv } from "@/lib/exportUtils";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  Cell,
} from "recharts";
import { ResponsiveHeatMap } from "@nivo/heatmap";

const CLASS_COLORS: Record<string, string> = {
  person: "#8b5cf6",
  car: "#f59e0b",
  motorcycle: "#ef4444",
  bus: "#10b981",
  truck: "#6366f1",
};

const DOW_LABELS = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];

function formatDuration(sec: number) {
  if (sec < 60) return `${Math.round(sec)}s`;
  if (sec < 3600) return `${Math.floor(sec / 60)}m`;
  return `${(sec / 3600).toFixed(1)}h`;
}

export default function AnalyticsPage() {
  const [overview, setOverview] = useState<AnalyticsOverview | null>(null);
  const [bySite, setBySite] = useState<StatsBySite[]>([]);
  const [byCamera, setByCamera] = useState<StatsByCamera[]>([]);
  const [heatmap, setHeatmap] = useState<HeatmapCell[]>([]);
  const [classTrends, setClassTrends] = useState<ClassTrendPoint[]>([]);
  const [anomalies, setAnomalies] = useState<Array<{ id?: string; max_total_count?: number }>>([]);
  const [topZones, setTopZones] = useState<TopZonePoint[]>([]);
  const [daily, setDaily] = useState<DailySummaryPoint[]>([]);
  const [runs, setRuns] = useState<Run[]>([]);
  const [totalRuns, setTotalRuns] = useState(0);
  const [datePreset, setDatePreset] = useState<DatePreset>("30d");
  const [runsFilter, setRunsFilter] = useState<"all" | "high" | "medium" | "low">("all");
  const [predictionsByCamera, setPredictionsByCamera] = useState<PredictionsByCamera[]>([]);
  const [predictionsBySite, setPredictionsBySite] = useState<PredictionsBySite[]>([]);
  const [drillDownSiteId, setDrillDownSiteId] = useState<string | null>(null);
  const [drillDownCameraId, setDrillDownCameraId] = useState<string | null>(null);
  const [kpisByHourSlot, setKpisByHourSlot] = useState<KpisByHourSlot[]>([]);
  const [congestionVsCamera, setCongestionVsCamera] = useState<Array<{ pct_vs_camera_avg?: number }>>([]);
  const [dataQuality, setDataQuality] = useState<DataQuality | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const days = datePreset === "7d" ? 7 : datePreset === "30d" ? 30 : 90;
  const dateTo = format(new Date(), "yyyy-MM-dd");
  const dateFrom = format(subDays(new Date(), days), "yyyy-MM-dd");

  useEffect(() => {
    Promise.all([
      getAnalyticsOverview(),
      getStatsBySite(),
      getStatsByCamera(),
      getHeatmapTemporal(),
      getClassTrends(days * 2),
      getAnomalyRuns(15),
      getTopZones(15),
      getDailySummary(days),
      getRuns({
        limit: 100,
        date_from: dateFrom,
        date_to: dateTo,
        site_id: drillDownSiteId ?? undefined,
        camera_id: drillDownCameraId ?? undefined,
      }),
      getPredictionsByCamera(),
      getPredictionsBySite(),
      getKpisByHourSlot({
        site_id: drillDownSiteId ?? undefined,
        camera_id: drillDownCameraId ?? undefined,
      }),
      getCongestionVsCamera(50),
      getDataQuality(),
    ])
      .then(
        ([
          o,
          sites,
          cameras,
          hm,
          ct,
          anom,
          zones,
          d,
          runsRes,
          predCam,
          predSite,
          kpisSlot,
          congestion,
          quality,
        ]) => {
          setOverview(o);
          setBySite(sites);
          setByCamera(cameras);
          setHeatmap(hm);
          setClassTrends(ct);
          setAnomalies(anom);
          setTopZones(zones);
          setDaily(d);
          setRuns(runsRes.runs);
          setTotalRuns(runsRes.total);
          setPredictionsByCamera(predCam);
          setPredictionsBySite(predSite);
          setKpisByHourSlot(kpisSlot);
          setCongestionVsCamera(congestion);
          setDataQuality(quality);
        }
      )
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [dateFrom, dateTo, days, drillDownSiteId, drillDownCameraId]);

  if (loading) {
    return (
      <>
        <Header title="Analytics" subtitle="Inteligencia operativa" />
        <div className="p-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 animate-pulse">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-24 rounded-xl bg-slate-800/50" />
            ))}
          </div>
          <div className="mt-6 h-80 rounded-xl bg-slate-800/50 animate-pulse" />
        </div>
      </>
    );
  }

  if (error) {
    return (
      <>
        <Header title="Analytics" subtitle="Error" />
        <div className="p-6">
          <div className="rounded-xl border border-red-500/30 bg-red-950/20 p-6 text-red-400">
            {error}
          </div>
        </div>
      </>
    );
  }

  const heatmapNivoData = (() => {
    const byDow: Record<number, Array<{ x: string; y: number }>> = {};
    for (let d = 0; d <= 6; d++) {
      byDow[d] = Array.from({ length: 24 }, (_, h) => ({
        x: String(h),
        y: 0,
      }));
    }
    heatmap.forEach((c) => {
      if (byDow[c.dow] && c.hour >= 0 && c.hour <= 23) {
        byDow[c.dow][c.hour] = { x: String(c.hour), y: c.avg_count ?? 0 };
      }
    });
    return {
      data: [0, 1, 2, 3, 4, 5, 6].map((d) => ({
        id: DOW_LABELS[d] ?? "",
        data: byDow[d] ?? [],
      })),
      keys: Array.from({ length: 24 }, (_, i) => String(i)),
    };
  })();

  const dailyChartData = daily
    .slice()
    .reverse()
    .map((d) => ({
      day: d.day ? new Date(d.day).toLocaleDateString("es", { weekday: "short", day: "numeric" }) : "",
      runs: d.runs ?? 0,
      avg: Math.round(d.avg_total_count ?? 0),
      max: d.max_total_count ?? 0,
    }));

  const classTrendsByDay = (() => {
    const byDay: Record<string, Record<string, string | number>> = {};
    classTrends.forEach((t) => {
      const key = t.day ?? "";
      if (!byDay[key]) {
        byDay[key] = {
          day: key ? new Date(key).toLocaleDateString("es", { month: "short", day: "numeric" }) : "",
          _sort: key,
        };
      }
      if (t.class) byDay[key][t.class] = t.avg_count ?? 0;
    });
    return Object.values(byDay)
      .sort((a, b) => ((a._sort as string) || "").localeCompare((b._sort as string) || ""))
      .slice(-30)
      .map(({ _sort, ...rest }) => rest);
  })();

  const trends = (() => {
    if (daily.length < 14) return {};
    const sorted = [...daily].sort((a, b) => (a.day ?? "").localeCompare(b.day ?? ""));
    const half = Math.floor(sorted.length / 2);
    const prev = sorted.slice(0, half);
    const curr = sorted.slice(half);
    const prevRuns = prev.reduce((s, d) => s + (d.runs ?? 0), 0);
    const currRuns = curr.reduce((s, d) => s + (d.runs ?? 0), 0);
    const prevAvg = prev.reduce((s, d) => s + (d.avg_total_count ?? 0), 0) / (prev.length || 1);
    const currAvg = curr.reduce((s, d) => s + (d.avg_total_count ?? 0), 0) / (curr.length || 1);
    const prevMax = Math.max(...prev.map((d) => d.max_total_count ?? 0), 0);
    const currMax = Math.max(...curr.map((d) => d.max_total_count ?? 0), 0);
    const pctRuns = prevRuns > 0 ? Math.round(((currRuns - prevRuns) / prevRuns) * 100) : 0;
    const pctAvg = prevAvg > 0 ? Math.round(((currAvg - prevAvg) / prevAvg) * 100) : 0;
    const pctMax = prevMax > 0 ? Math.round(((currMax - prevMax) / prevMax) * 100) : 0;
    return { runs: pctRuns, avg: pctAvg, max: pctMax };
  })();

  const classDistribution = (() => {
    const sums: Record<string, number> = {};
    classTrends.forEach((t) => {
      if (t.class) sums[t.class] = (sums[t.class] ?? 0) + (t.avg_count ?? 0);
    });
    const total = Object.values(sums).reduce((a, b) => a + b, 0);
    return Object.entries(sums).map(([class_, value]) => ({
      class: class_,
      value,
      name: class_,
    }));
  })();

  const fleetItems = bySite.map((s) => {
    const totalRunsSite = bySite.reduce((a, x) => a + (x.runs ?? 0), 0);
    const pct = totalRunsSite > 0 ? Math.round(((s.runs ?? 0) / totalRunsSite) * 100) : 0;
    return {
      id: s.site_id,
      label: s.site_name,
      count: s.runs ?? 0,
      pct,
    };
  });

  const sortedDailyDesc = [...daily].sort((a, b) => (b.day ?? "").localeCompare(a.day ?? ""));
  const todayRuns = sortedDailyDesc[0]?.runs ?? 0;
  const avgDailyRuns =
    daily.length > 0
      ? Math.round(daily.reduce((a, d) => a + (d.runs ?? 0), 0) / daily.length)
      : 10;
  const goalRuns = Math.max(avgDailyRuns * 1.2, 10);

  const handleExport = () => {
    exportRunsToCsv(runs, `analytics_runs_${dateFrom}_${dateTo}.csv`);
    exportDailyToCsv(daily, `analytics_diario_${dateFrom}_${dateTo}.csv`);
  };

  const breadcrumbs: Array<{ label: string; href?: string }> = [
    { label: "Analytics", href: "/analytics" },
    ...(drillDownSiteId
      ? [
          { label: bySite.find((s) => s.site_id === drillDownSiteId)?.site_name ?? drillDownSiteId },
          ...(drillDownCameraId ? [{ label: byCamera.find((c) => c.camera_id === drillDownCameraId)?.camera_name ?? drillDownCameraId }] : []),
        ]
      : drillDownCameraId ? [{ label: byCamera.find((c) => c.camera_id === drillDownCameraId)?.camera_name ?? drillDownCameraId }] : []),
  ];

  return (
    <>
      <Header
        title="Analytics"
        subtitle={
          drillDownSiteId || drillDownCameraId
            ? `Drill-down: ${drillDownSiteId ? bySite.find((s) => s.site_id === drillDownSiteId)?.site_name : ""} ${drillDownCameraId ? "· " + (byCamera.find((c) => c.camera_id === drillDownCameraId)?.camera_name ?? "") : ""}`
            : "Inteligencia operativa · Tendencias, anomalías y patrones"
        }
        breadcrumbs={breadcrumbs.length > 0 ? breadcrumbs : undefined}
      />
      <div className="p-6 space-y-6">
        {/* Toolbar: date range + export + drill-down badge */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-wrap">
            <DateRangeFilter
              preset={datePreset}
              onPresetChange={setDatePreset}
              showExport
              onExport={handleExport}
            />
            {(drillDownSiteId || drillDownCameraId) && (
              <button
                onClick={() => {
                  setDrillDownSiteId(null);
                  setDrillDownCameraId(null);
                }}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-amber-500/50 bg-amber-500/10 text-amber-400 text-xs font-medium hover:bg-amber-500/20 transition"
              >
                Limpiar filtro · {drillDownSiteId ? bySite.find((s) => s.site_id === drillDownSiteId)?.site_name : byCamera.find((c) => c.camera_id === drillDownCameraId)?.camera_name}
              </button>
            )}
          </div>
        </div>

        {/* Alertas visuales */}
        {anomalies.length > 0 && (
          <AlertBanner
            count={anomalies.length}
            label="runs anómalos (p90+)"
            runIds={anomalies.map((a) => String(a.id)).filter(Boolean)}
            variant="warning"
          />
        )}

        {/* Insights con IA o heurísticos */}
        <InsightsWithAI
          overview={overview}
          daily={daily}
          anomalies={anomalies}
          congestion={congestionVsCamera}
          quality={dataQuality}
        />

        {/* KPI Cards con tendencias */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <KPICard
            title="Total runs"
            value={overview?.total_runs ?? 0}
            icon={Video}
            variant="blue"
            trend={trends.runs != null ? { value: trends.runs, label: "vs período anterior" } : undefined}
          />
          <KPICard
            title="Congestión media"
            value={(overview?.avg_congestion ?? 0).toFixed(1)}
            icon={Activity}
            variant="emerald"
            trend={trends.avg != null ? { value: trends.avg, label: "vs período anterior" } : undefined}
          />
          <KPICard
            title="Pico máx."
            value={overview?.peak_congestion ?? 0}
            icon={TrendingUp}
            variant="amber"
            trend={trends.max != null ? { value: trends.max, label: "vs período anterior" } : undefined}
          />
          <KPICard
            title="Duración total"
            value={formatDuration(overview?.total_duration_sec ?? 0)}
            icon={Clock}
            variant="violet"
          />
          <KPICard
            title="Sitios"
            value={overview?.sites_count ?? 0}
            icon={MapPin}
            variant="cyan"
          />
          <KPICard
            title="Cámaras"
            value={overview?.cameras_count ?? 0}
            icon={Layers}
            variant="rose"
          />
        </div>

        {/* Row: Progress + Donut + Fleet */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <ProgressWidget
            title="Progreso diario (runs)"
            current={todayRuns}
            goal={goalRuns}
            unit=" runs"
            subtitle={`Meta: ${goalRuns} runs/día (120% del promedio)`}
          />
          <DistributionDonut
            data={classDistribution}
            title="Desglose por clase"
            total={`${classDistribution.reduce((a, d) => a + d.value, 0).toFixed(0)} total`}
            emptyMessage="Sin datos por clase"
          />
          <FleetDistribution
            title="Distribución por sitio"
            items={fleetItems.map((f) => ({ ...f, label: f.label || "Sin sitio" }))}
            maxItems={6}
            emptyMessage="Sin datos de sitios"
          />
        </div>

        {/* Row 1: Daily trend + By site */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5">
            <h3 className="text-sm font-medium text-slate-300 mb-4">
              Actividad diaria (últimos 30 días)
            </h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={dailyChartData}>
                  <defs>
                    <linearGradient id="colorRuns" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="day" stroke="#64748b" fontSize={10} />
                  <YAxis stroke="#64748b" fontSize={10} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#1e293b",
                      border: "1px solid #334155",
                      borderRadius: "8px",
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="runs"
                    stroke="#3b82f6"
                    fill="url(#colorRuns)"
                    name="Runs"
                  />
                  <Area
                    type="monotone"
                    dataKey="avg"
                    stroke="#10b981"
                    fillOpacity={0}
                    name="Avg congestión"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5">
            <h3 className="text-sm font-medium text-slate-300 mb-4">
              Congestión por sitio
              {drillDownSiteId && (
                <span className="ml-2 text-xs text-amber-400">· Clic para drill-down</span>
              )}
            </h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={bySite.slice(0, 8).map((s) => ({ ...s, id: s.site_id }))}
                  layout="vertical"
                  margin={{ left: 80 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis type="number" stroke="#64748b" fontSize={10} />
                  <YAxis
                    dataKey="site_name"
                    type="category"
                    stroke="#64748b"
                    fontSize={10}
                    width={75}
                    tickFormatter={(v) => (v.length > 12 ? v.slice(0, 12) + "…" : v)}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#1e293b",
                      border: "1px solid #334155",
                      borderRadius: "8px",
                    }}
                  />
                  <Bar
                    dataKey="max_total_count"
                    name="Máx"
                    fill="#3b82f6"
                    radius={[0, 4, 4, 0]}
                    cursor="pointer"
                    onClick={(data: { site_id?: string }) => {
                      if (data?.site_id) {
                        setDrillDownSiteId(data.site_id);
                        setDrillDownCameraId(null);
                      }
                    }}
                  />
                  <Bar
                    dataKey="avg_total_count"
                    name="Prom"
                    fill="#10b981"
                    radius={[0, 4, 4, 0]}
                    cursor="pointer"
                    onClick={(data: { site_id?: string }) => {
                      if (data?.site_id) {
                        setDrillDownSiteId(data.site_id);
                        setDrillDownCameraId(null);
                      }
                    }}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Row 2: Heatmap temporal + By camera */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5">
            <h3 className="text-sm font-medium text-slate-300 mb-4">
              Patrón temporal: Hora × Día de la semana
            </h3>
            <div className="h-64">
              {heatmap.length > 0 ? (
                <ResponsiveHeatMap
                  data={heatmapNivoData.data}
                  margin={{ top: 20, right: 30, bottom: 50, left: 50 }}
                  axisTop={null}
                  axisRight={null}
                  axisBottom={{
                    tickSize: 0,
                    tickPadding: 6,
                    tickRotation: -45,
                  }}
                  axisLeft={{
                    tickSize: 0,
                    tickPadding: 8,
                  }}
                  colors={{
                    type: "sequential",
                    scheme: "blues",
                    minValue: 0,
                  }}
                  emptyColor="#1e293b"
                  borderWidth={1}
                  borderColor="#334155"
                  enableLabels={false}
                  animate={false}
                />
              ) : (
                <div className="h-full flex items-center justify-center text-slate-500 text-sm">
                  Sin datos para heatmap
                </div>
              )}
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5">
            <h3 className="text-sm font-medium text-slate-300 mb-4">
              Congestión por cámara
              <span className="ml-2 text-xs text-slate-500">· Clic para filtrar</span>
            </h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={byCamera.slice(0, 8)} margin={{ left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis
                    dataKey="camera_name"
                    stroke="#64748b"
                    fontSize={10}
                    tickFormatter={(v) => (v.length > 10 ? v.slice(0, 10) + "…" : v)}
                  />
                  <YAxis stroke="#64748b" fontSize={10} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#1e293b",
                      border: "1px solid #334155",
                      borderRadius: "8px",
                    }}
                  />
                  <Bar
                    dataKey="max_total_count"
                    name="Máx"
                    fill="#8b5cf6"
                    radius={[4, 4, 0, 0]}
                    cursor="pointer"
                    onClick={(data: { camera_id?: string }) => {
                      if (data?.camera_id) {
                        setDrillDownCameraId(data.camera_id);
                        setDrillDownSiteId(null);
                      }
                    }}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* KPIs por franja horaria */}
        <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5">
          <h3 className="text-sm font-medium text-slate-300 mb-4 flex items-center gap-2">
            <Clock className="h-4 w-4 text-blue-400" />
            KPIs por franja horaria
          </h3>
          <KPIsByHourSlotChart
            data={kpisByHourSlot}
            siteId={drillDownSiteId}
            cameraId={drillDownCameraId}
          />
        </div>

        {/* Timeline de runs por cámara */}
        <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5">
          <h3 className="text-sm font-medium text-slate-300 mb-4 flex items-center gap-2">
            <Activity className="h-4 w-4 text-violet-400" />
            Timeline de runs por cámara
          </h3>
          <RunsTimelineByCamera runs={runs} />
        </div>

        {/* Predicciones agregadas por cámara/sitio */}
        <PredictionsAggregated
          byCamera={predictionsByCamera}
          bySite={predictionsBySite}
          onCameraClick={(id) => {
            setDrillDownCameraId(id);
            setDrillDownSiteId(null);
          }}
          onSiteClick={(id) => {
            setDrillDownSiteId(id);
            setDrillDownCameraId(null);
          }}
        />

        {/* Row 3: Class trends stacked + Anomalies */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5">
            <h3 className="text-sm font-medium text-slate-300 mb-4">
              Desglose por clase (personas, vehículos)
            </h3>
            <div className="h-64">
              {classTrendsByDay.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={classTrendsByDay}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                    <XAxis dataKey="day" stroke="#64748b" fontSize={10} />
                    <YAxis stroke="#64748b" fontSize={10} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#1e293b",
                        border: "1px solid #334155",
                        borderRadius: "8px",
                      }}
                    />
                    <Legend />
                    {["person", "car", "bus", "truck", "motorcycle"].map((cls) => (
                      <Area
                        key={cls}
                        type="monotone"
                        dataKey={cls}
                        stackId="1"
                        stroke={CLASS_COLORS[cls] ?? "#64748b"}
                        fill={CLASS_COLORS[cls] ?? "#64748b"}
                        fillOpacity={0.6}
                        name={cls}
                      />
                    ))}
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-slate-500 text-sm">
                  Sin datos por clase
                </div>
              )}
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5">
            <h3 className="text-sm font-medium text-slate-300 mb-4 flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-400" />
              Runs anómalos (p90+)
            </h3>
            <div className="max-h-64 overflow-y-auto space-y-2">
              {anomalies.length > 0 ? (
                anomalies.map((r) => (
                  <Link
                    key={String(r.id)}
                    href={`/runs/${r.id}`}
                    className="flex items-center justify-between py-2 px-3 rounded-lg bg-slate-800/50 border border-slate-700 hover:border-slate-600 transition"
                  >
                    <span className="text-sm text-slate-200 truncate max-w-[180px]">
                      {String(r.id)}
                    </span>
                    <span className="text-xs font-medium text-amber-400 shrink-0">
                      max: {String(r.max_total_count ?? "—")}
                    </span>
                  </Link>
                ))
              ) : (
                <p className="text-slate-500 text-sm">Sin anomalías detectadas</p>
              )}
            </div>
          </div>
        </div>

        {/* Runs table */}
        <RunsTable
          runs={runs}
          total={totalRuns}
          statusFilter={runsFilter}
          onStatusFilterChange={setRunsFilter}
          maxRows={10}
        />

        {/* Top zones */}
        {topZones.length > 0 && (
          <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5">
            <h3 className="text-sm font-medium text-slate-300 mb-4">
              Zonas con mayor actividad
            </h3>
            <div className="flex flex-wrap gap-2">
              {topZones.slice(0, 12).map((z, i) => (
                <div
                  key={`${z.zone}-${z.class}-${i}`}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-sm"
                >
                  <span className="text-slate-300">{z.zone ?? "—"}</span>
                  <span className="text-slate-500 ml-2">({z.class})</span>
                  <span className="text-blue-400 font-medium ml-2">
                    {z.total_count?.toFixed(0)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </>
  );
}

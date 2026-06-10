"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import {
  getDailySummary,
  getAnalyticsOverview,
  getDataQuality,
  getAnomalyRuns,
  getCongestionVsCamera,
  getWeeklyReport,
  getSites,
  getCameras,
  postGenerateInsights,
  type DailySummaryPoint,
  type AnalyticsOverview,
  type DataQuality,
  type CongestionVsCamera,
} from "@/lib/api";
import { Header } from "@/components/Header";
import {
  Video,
  TrendingUp,
  Activity,
  Clock,
  MapPin,
  Layers,
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  Sparkles,
  Loader2,
  FileDown,
} from "lucide-react";
import { KPICard } from "@/components/ui/KPICard";
import { OnboardingCard } from "@/components/OnboardingCard";
import { DateRangeFilter, type DatePreset } from "@/components/ui/DateRangeFilter";
import { SkeletonCard, SkeletonChart } from "@/components/Skeleton";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { ChartTooltipVsYesterday } from "@/components/ui/ChartTooltipVsYesterday";
import { format, subDays } from "date-fns";

function generateInsights(
  overview: AnalyticsOverview | null,
  daily: DailySummaryPoint[],
  anomalies: Array<{ id?: string; max_total_count?: number }>,
  congestion: CongestionVsCamera[],
  quality: DataQuality
): string[] {
  const insights: string[] = [];
  if (!overview || overview.total_runs === 0) {
    insights.push("No hay datos de runs. Ejecuta el tracker y sube a Supabase para comenzar.");
    return insights;
  }

  const sortedDaily = [...daily].sort((a, b) => (a.day ?? "").localeCompare(b.day ?? ""));
  const today = sortedDaily[sortedDaily.length - 1];
  const yesterday = sortedDaily[sortedDaily.length - 2];
  if (today && yesterday && (yesterday.runs ?? 0) > 0) {
    const pct = Math.round(((today.runs ?? 0) - (yesterday.runs ?? 0)) / (yesterday.runs ?? 1) * 100);
    if (pct > 10) insights.push(`Los runs de hoy aumentaron un ${pct}% respecto a ayer.`);
    else if (pct < -10) insights.push(`Los runs de hoy disminuyeron un ${Math.abs(pct)}% respecto a ayer.`);
  }

  if (overview.avg_congestion > 10)
    insights.push(`La congestión media (${overview.avg_congestion.toFixed(1)}) supera el umbral típico — revisar posibles cuellos de botella.`);

  if (anomalies.length > 0)
    insights.push(`${anomalies.length} runs superaron el percentil 90 de congestión — posibles picos de tráfico.`);

  const aboveAvg = congestion.filter((c) => (c.pct_vs_camera_avg ?? 0) > 20);
  if (aboveAvg.length > 0)
    insights.push(`${aboveAvg.length} runs estuvieron >20% por encima del promedio histórico de su cámara.`);

  const pctComplete = quality.pct_with_camera ?? 0;
  if (pctComplete < 80 && quality.total_runs > 5)
    insights.push(`Completitud de datos: ${pctComplete}% de runs tienen cámara asignada. Considera enriquecer metadatos.`);

  if (insights.length === 0)
    insights.push("Todo dentro de parámetros normales. Sin anomalías detectadas.");

  return insights;
}

export default function OverviewPage() {
  const [datePreset, setDatePreset] = useState<DatePreset>("30d");
  const days = datePreset === "7d" ? 7 : datePreset === "30d" ? 30 : 90;
  const dateTo = format(new Date(), "yyyy-MM-dd");
  const dateFrom = format(subDays(new Date(), days), "yyyy-MM-dd");

  const { data: daily = [], isLoading: loadingDaily } = useQuery({
    queryKey: ["daily", days],
    queryFn: () => getDailySummary(days),
  });
  const { data: overview = null, isLoading: loadingOverview } = useQuery({
    queryKey: ["overview"],
    queryFn: () => getAnalyticsOverview(),
  });
  const { data: quality, isLoading: loadingQuality } = useQuery({
    queryKey: ["dataQuality"],
    queryFn: () => getDataQuality(),
  });
  const { data: anomalies = [] } = useQuery({
    queryKey: ["anomalies"],
    queryFn: () => getAnomalyRuns(5),
  });
  const { data: congestion = [] } = useQuery({
    queryKey: ["congestionVsCamera"],
    queryFn: () => getCongestionVsCamera(50),
  });
  const { data: sites = [] } = useQuery({ queryKey: ["sites"], queryFn: getSites });
  const { data: cameras = [] } = useQuery({ queryKey: ["cameras"], queryFn: () => getCameras() });

  const [aiInsights, setAiInsights] = useState<string[] | null>(null);
  const [aiSource, setAiSource] = useState<"openai" | "ollama" | "heuristic" | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [weeklyReportLoading, setWeeklyReportLoading] = useState(false);
  const [reportSiteId, setReportSiteId] = useState<string>("");
  const [reportCameraId, setReportCameraId] = useState<string>("");

  const generateRef = useRef<() => Promise<void>>(null!);

  const handleGenerateAiInsights = useCallback(async () => {
    const qualityFallback: DataQuality = {
      total_runs: 0, runs_with_site: 0, runs_with_camera: 0, runs_with_coords: 0, runs_high_reliability: 0,
    };
    setAiLoading(true);
    setAiError(null);
    try {
      const res = await postGenerateInsights({
        overview: overview ?? undefined,
        daily_summary: daily.map((d) => ({ day: d.day, runs: d.runs, avg_total_count: d.avg_total_count })),
        anomalies: anomalies.map((a) => ({ id: a.id, max_total_count: a.max_total_count })),
        congestion_vs_camera: congestion.slice(0, 30).map((c) => ({ pct_vs_camera_avg: c.pct_vs_camera_avg })),
        data_quality: quality ?? qualityFallback,
      });
      setAiInsights(res.insights);
      setAiSource(res.source);
    } catch (e) {
      setAiError(e instanceof Error ? e.message : "Error al generar");
      setAiSource(null);
    } finally {
      setAiLoading(false);
    }
  }, [overview, daily, anomalies, congestion, quality]);

  generateRef.current = handleGenerateAiInsights;

  const handleDownloadWeeklyReport = useCallback(async () => {
    setWeeklyReportLoading(true);
    try {
      const blob = await getWeeklyReport({
        date_from: dateFrom,
        date_to: dateTo,
        site_id: reportSiteId || undefined,
        camera_id: reportCameraId || undefined,
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `reporte-ejecutivo-${dateFrom}-${dateTo}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error("Error descargando reporte semanal:", e);
    } finally {
      setWeeklyReportLoading(false);
    }
  }, [dateFrom, dateTo, reportSiteId, reportCameraId]);

  // Auto-regenerar con debounce al cambiar rango de fechas
  const prevDatePreset = useRef(datePreset);
  useEffect(() => {
    if (prevDatePreset.current !== datePreset) {
      prevDatePreset.current = datePreset;
      setAiInsights(null);
      setAiSource(null);
      setAiError(null);
      const t = setTimeout(() => {
        if (overview?.total_runs && generateRef.current) {
          generateRef.current();
        }
      }, 2000);
      return () => clearTimeout(t);
    }
  }, [datePreset, overview?.total_runs]);

  const loading = loadingDaily || loadingOverview;
  const chartData = daily
    .slice()
    .reverse()
    .map((d) => ({
      day: d.day ? new Date(d.day).toLocaleDateString("es", { weekday: "short", day: "numeric" }) : "",
      runs: d.runs ?? 0,
      avg: Math.round(d.avg_total_count ?? 0),
      max: d.max_total_count ?? 0,
    }));
  const yesterdayMap: Record<string, { runs: number; avg: number }> = {};
  chartData.forEach((d, i) => {
    if (i > 0 && d.day) {
      const prev = chartData[i - 1];
      yesterdayMap[d.day] = { runs: prev.runs ?? 0, avg: prev.avg ?? 0 };
    }
  });

  const sortedDailyDesc = [...daily].sort((a, b) => (b.day ?? "").localeCompare(a.day ?? ""));
  const todayRuns = sortedDailyDesc[0]?.runs ?? 0;
  const yesterdayRuns = sortedDailyDesc[1]?.runs ?? 0;
  const avgDailyRuns = daily.length > 0 ? Math.round(daily.reduce((a, d) => a + (d.runs ?? 0), 0) / daily.length) : 10;
  const goalRuns = Math.max(avgDailyRuns * 1.2, 10);

  const qualitySafe: DataQuality = quality ?? {
    total_runs: 0, runs_with_site: 0, runs_with_camera: 0, runs_with_coords: 0, runs_high_reliability: 0,
  };
  const heuristicInsights = generateInsights(overview, daily, anomalies, congestion, qualitySafe);
  const insights = aiInsights ?? heuristicInsights;
  const pctComplete = qualitySafe.pct_with_camera ?? 0;
  const qualityStatus = pctComplete >= 90 ? "good" : pctComplete >= 70 ? "fair" : "low";

  if (loading) {
    return (
      <>
        <Header title="Overview" subtitle="Monitoreo de tráfico · Vista general" />
        <div className="p-6 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => <SkeletonCard key={i} />)}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <SkeletonChart height={192} />
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Header
        title="Overview"
        subtitle="Centro de mando · Monitoreo de tráfico y toma de decisiones"
        breadcrumbs={[{ label: "Overview" }]}
      />
      <div className="p-6 space-y-8">
        <OnboardingCard
          totalRuns={overview?.total_runs ?? 0}
          sitesCount={overview?.sites_count ?? 0}
          camerasCount={overview?.cameras_count ?? 0}
        />

        <div className="flex flex-wrap items-center justify-between gap-4">
          <DateRangeFilter preset={datePreset} onPresetChange={setDatePreset} />
          <div className="flex items-center gap-2">
            <select
              value={reportSiteId}
              onChange={(e) => {
                setReportSiteId(e.target.value);
                setReportCameraId("");
              }}
              className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-elevated)] px-2 py-1.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
            >
              <option value="">Todos los sitios</option>
              {sites.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
            <select
              value={reportCameraId}
              onChange={(e) => setReportCameraId(e.target.value)}
              disabled={!reportSiteId}
              className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-elevated)] px-2 py-1.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none disabled:opacity-50"
            >
              <option value="">Todas las cámaras</option>
              {cameras
                .filter((c) => !reportSiteId || c.site_id === reportSiteId)
                .map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
            </select>
            <button
              onClick={handleDownloadWeeklyReport}
              disabled={weeklyReportLoading}
              className="flex items-center gap-2 px-3 py-2 rounded-lg border border-[var(--border-default)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent-primary)] disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium transition"
            >
              {weeklyReportLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <FileDown className="h-4 w-4" />
              )}
              {weeklyReportLoading ? "Generando…" : "Reporte semanal (PDF)"}
            </button>
          </div>
        </div>

        {/* KPI Cards - diseño Palantir */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          <KPICard
            title="Total runs"
            value={overview?.total_runs ?? 0}
            icon={Video}
            variant="blue"
          />
          <KPICard
            title="Congestión media"
            value={(overview?.avg_congestion ?? 0).toFixed(1)}
            icon={TrendingUp}
            variant="emerald"
          />
          <KPICard
            title="Pico máximo"
            value={overview?.peak_congestion ?? 0}
            icon={Activity}
            variant="amber"
          />
          <KPICard
            title="Runs hoy"
            value={todayRuns}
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

        {/* Calidad de datos + Insights (Dashboard story) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-elevated)] p-6 shadow-sm">
            <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-4 flex items-center gap-2 tracking-wide">
              <CheckCircle2 className="h-4 w-4 text-[var(--accent-emerald)]" />
              Calidad de datos
            </h3>
            <div className="flex flex-wrap gap-4">
              <div className={`px-3 py-2 rounded-lg ${qualityStatus === "good" ? "bg-[var(--accent-emerald-muted)]" : qualityStatus === "fair" ? "bg-[var(--accent-amber-muted)]" : "bg-[var(--accent-rose-muted)]"}`}>
                <span className="text-xs text-[var(--text-muted)]">Con cámara</span>
                <p className="text-lg font-semibold text-[var(--text-primary)]">{pctComplete}%</p>
              </div>
              <div className="px-3 py-2 rounded-lg bg-[var(--bg-muted)]">
                <span className="text-xs text-[var(--text-muted)]">Con coords</span>
                <p className="text-lg font-semibold text-[var(--text-primary)]">{qualitySafe.pct_with_coords ?? 0}%</p>
              </div>
              <div className="px-3 py-2 rounded-lg bg-[var(--bg-muted)]">
                <span className="text-xs text-[var(--text-muted)]">Alta fiabilidad</span>
                <p className="text-lg font-semibold text-[var(--text-primary)]">
                  {qualitySafe.total_runs ? Math.round(((qualitySafe.runs_high_reliability ?? 0) / qualitySafe.total_runs) * 100) : 0}%
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-elevated)] p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-[var(--text-primary)] flex items-center gap-2 tracking-wide">
                <AlertTriangle className="h-4 w-4 text-[var(--accent-amber)]" />
                Insights
                {aiSource === "openai" && (
                  <span className="text-xs px-2 py-0.5 rounded bg-[var(--accent-violet-muted)] text-[var(--accent-violet)]">
                    Generado por IA (OpenAI)
                  </span>
                )}
                {aiSource === "ollama" && (
                  <span className="text-xs px-2 py-0.5 rounded bg-[var(--accent-emerald-muted)] text-[var(--accent-emerald)]">
                    Generado por IA (Ollama)
                  </span>
                )}
                {(aiSource === "heuristic" || (!aiSource && !aiInsights)) && (
                  <span className="text-xs px-2 py-0.5 rounded bg-[var(--bg-muted)] text-[var(--text-muted)]">
                    Insights heurísticos
                  </span>
                )}
              </h3>
              <button
                onClick={handleGenerateAiInsights}
                disabled={aiLoading || !overview?.total_runs}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[var(--accent-violet-muted)] text-[var(--accent-violet)] hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed text-xs font-medium transition"
              >
                {aiLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
                {aiLoading ? "Generando…" : "Generar con IA"}
              </button>
            </div>
            {aiError && (
              <p className="text-xs text-[var(--text-muted)] mb-2">
                {aiError.includes("no configurada")
                  ? "OpenAI no configurada. Usa Ollama local (ollama run llama3.2) o añade OPENAI_API_KEY en .env."
                  : aiError.includes("Ollama no está")
                    ? "Ollama no está ejecutándose. Ejecuta 'ollama serve' y 'ollama run llama3.2' en tu máquina."
                    : aiError.includes("Límite") || aiError.includes("créditos")
                      ? `${aiError} Se muestran insights heurísticos.`
                      : aiError}
              </p>
            )}
            <ul className="space-y-2">
              {insights.slice(0, 5).map((s, i) => (
                <li key={i} className="text-sm text-[var(--text-muted)] flex items-start gap-2">
                  <span className="text-[var(--accent-blue)] mt-0.5">•</span>
                  {s}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Actividad + Accesos rápidos (sin tabla de runs) */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 rounded-xl border border-[var(--border-default)] bg-[var(--bg-elevated)] p-6 shadow-sm">
            <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-4 tracking-wide">
              Actividad (período seleccionado)
              {yesterdayRuns > 0 && (
                <span className="ml-2 text-xs text-[var(--text-muted)]">
                  · Hoy: {todayRuns} · Ayer: {yesterdayRuns}
                  {todayRuns !== yesterdayRuns && (
                    <span className={todayRuns > yesterdayRuns ? " text-[var(--accent-emerald)]" : " text-[var(--accent-rose)]"}>
                      {" "}({todayRuns > yesterdayRuns ? "+" : ""}{todayRuns - yesterdayRuns})
                    </span>
                  )}
                </span>
              )}
            </h3>
            {chartData.length > 0 ? (
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="colorRunsOverview" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="var(--accent-blue)" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="var(--accent-blue)" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" />
                    <XAxis dataKey="day" stroke="var(--text-tertiary)" fontSize={11} />
                    <YAxis stroke="var(--text-tertiary)" fontSize={11} />
                    <Tooltip
                      content={<ChartTooltipVsYesterday yesterdayData={yesterdayMap} />}
                      contentStyle={{
                        backgroundColor: "var(--tooltip-bg)",
                        border: "1px solid var(--tooltip-border)",
                        borderRadius: "var(--radius-md)",
                      }}
                      labelStyle={{ color: "var(--text-muted)" }}
                    />
                    <Area
                      type="monotone"
                      dataKey="runs"
                      stroke="var(--accent-blue)"
                      fillOpacity={1}
                      fill="url(#colorRunsOverview)"
                      name="Runs"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-48 flex items-center justify-center text-[var(--text-muted)] text-sm">
                Sin datos de actividad
              </div>
            )}
          </div>

          <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-elevated)] p-6 shadow-sm">
            <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-4 tracking-wide">Accesos rápidos</h3>
            <div className="space-y-2">
              <Link
                href="/upload"
                className="flex items-center justify-between py-2 px-3 rounded-lg hover:bg-[var(--bg-hover)] transition group"
              >
                <span className="text-sm text-[var(--text-primary)]">Subir video para análisis</span>
                <ChevronRight className="h-4 w-4 text-[var(--text-tertiary)] group-hover:text-[var(--accent-blue)]" />
              </Link>
              <Link
                href="/runs"
                className="flex items-center justify-between py-2 px-3 rounded-lg hover:bg-[var(--bg-hover)] transition group"
              >
                <span className="text-sm text-[var(--text-primary)]">Ver todas las grabaciones</span>
                <ChevronRight className="h-4 w-4 text-[var(--text-tertiary)] group-hover:text-[var(--accent-blue)]" />
              </Link>
              <Link
                href="/analytics"
                className="flex items-center justify-between py-2 px-3 rounded-lg hover:bg-[var(--bg-hover)] transition group"
              >
                <span className="text-sm text-[var(--text-primary)]">Analytics detallado</span>
                <ChevronRight className="h-4 w-4 text-[var(--text-tertiary)] group-hover:text-[var(--accent-blue)]" />
              </Link>
              <Link
                href="/alerts"
                className="flex items-center justify-between py-2 px-3 rounded-lg hover:bg-[var(--bg-hover)] transition group"
              >
                <span className="text-sm text-[var(--text-primary)]">Dashboard de alertas</span>
                <ChevronRight className="h-4 w-4 text-[var(--text-tertiary)] group-hover:text-[var(--accent-blue)]" />
              </Link>
              <Link
                href="/map"
                className="flex items-center justify-between py-2 px-3 rounded-lg hover:bg-[var(--bg-hover)] transition group"
              >
                <span className="text-sm text-[var(--text-primary)]">Mapa de sitios</span>
                <ChevronRight className="h-4 w-4 text-[var(--text-tertiary)] group-hover:text-[var(--accent-blue)]" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

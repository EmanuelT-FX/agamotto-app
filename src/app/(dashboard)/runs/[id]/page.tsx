"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  getRun,
  getRunCounts,
  getRunKpis,
  getRunAlerts,
  getRunIntervals,
  getRunPredictions,
  getRunReport,
  postGenerateRunInsights,
  type Run,
  type CountPoint,
  type KpiPoint,
  type AlertPoint,
  type IntervalPoint,
  type PredictionPoint,
} from "@/lib/api";
import { Header } from "@/components/Header";
import {
  ArrowLeft,
  Play,
  Maximize2,
  Download,
  AlertTriangle,
  BarChart3,
  Image,
  MapPin,
  Clock,
  Activity,
  Zap,
  Film,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { SkeletonRunDetail } from "@/components/Skeleton";
import { VideoPlayer } from "@/components/VideoPlayer";
import { RunLocationMap } from "@/components/RunLocationMap";
import { RunSummaryText } from "@/components/run/RunSummaryText";

const RunCountsChart = dynamic(
  () => import("@/components/run/RunCountsChart").then((m) => ({ default: m.RunCountsChart })),
  { ssr: false }
);

const RunPredictionsChart = dynamic(
  () => import("@/components/run/RunPredictionsChart").then((m) => ({ default: m.RunPredictionsChart })),
  { ssr: false }
);

const RunIntervalsHeatmap = dynamic(
  () => import("@/components/run/RunIntervalsHeatmap").then((m) => ({ default: m.RunIntervalsHeatmap })),
  { ssr: false }
);

const RunKpisBarChart = dynamic(
  () => import("@/components/run/RunKpisBarChart").then((m) => ({ default: m.RunKpisBarChart })),
  { ssr: false }
);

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

export default function RunDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const [run, setRun] = useState<Run | null>(null);
  const [counts, setCounts] = useState<CountPoint[]>([]);
  const [kpis, setKpis] = useState<KpiPoint[]>([]);
  const [alerts, setAlerts] = useState<AlertPoint[]>([]);
  const [intervals, setIntervals] = useState<IntervalPoint[]>([]);
  const [predictions, setPredictions] = useState<PredictionPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [aiInsights, setAiInsights] = useState<string[] | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiSource, setAiSource] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    Promise.all([
      getRun(id),
      getRunCounts(id),
      getRunKpis(id),
      getRunAlerts(id),
      getRunIntervals(id),
      getRunPredictions(id),
    ])
      .then(([r, c, k, a, i, p]) => {
        setRun(r);
        setCounts(c.counts);
        setKpis(k.kpis);
        setAlerts(a.alerts);
        setIntervals(i.intervals);
        setPredictions(p.predictions);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [id]);

  const videoUrl = run?.asset_urls?.["video_url"];
  const heatmapKeys = run?.asset_urls
    ? Object.keys(run.asset_urls).filter(
        (k) => k.startsWith("plots/heatmap_") || k.startsWith("plots/temporal_") || k.startsWith("plots/predictions")
      )
    : [];
  const heatmapUrls = heatmapKeys.map((k) => ({
    key: k,
    url: run!.asset_urls![k],
    label: k.replace("plots/", "").replace("heatmap_", "").replace("temporal_", "temporal ").replace("predictions_plot", "Predicciones"),
  }));

  const chartData = counts.length > 200
    ? counts.filter((_, i) => i % Math.ceil(counts.length / 200) === 0)
    : counts;

  const countCategories = ["total_count", "person_count", "car_count", "bus_count", "truck_count"].filter(
    (key) => chartData.some((d) => (d as unknown as Record<string, unknown>)[key] != null)
  );

  // Datos combinados para gráfico real vs predicciones (por run; luego por cámara)
  const predCategories = ["car_pred", "person_pred", "bus_pred", "truck_pred", "motorcycle_pred"].filter(
    (key) => predictions.some((d) => (d as unknown as Record<string, unknown>)[key] != null)
  );
  const hasPredictions = predictions.length > 0 && predCategories.length > 0;
  const byTime: Record<number, Record<string, number>> = {};
  counts.forEach((c) => {
    const t = c.time_sec;
    if (!byTime[t]) byTime[t] = { time_sec: t };
    if (c.person_count != null) byTime[t].person_count = c.person_count;
    if (c.car_count != null) byTime[t].car_count = c.car_count;
    if (c.bus_count != null) byTime[t].bus_count = c.bus_count;
    if (c.truck_count != null) byTime[t].truck_count = c.truck_count;
    if (c.motorcycle_count != null) byTime[t].motorcycle_count = c.motorcycle_count;
  });
  predictions.forEach((p) => {
    const t = p.time_sec!;
    if (!byTime[t]) byTime[t] = { time_sec: t };
    if (p.person_pred != null) byTime[t].person_pred = p.person_pred;
    if (p.car_pred != null) byTime[t].car_pred = p.car_pred;
    if (p.bus_pred != null) byTime[t].bus_pred = p.bus_pred;
    if (p.truck_pred != null) byTime[t].truck_pred = p.truck_pred;
    if (p.motorcycle_pred != null) byTime[t].motorcycle_pred = p.motorcycle_pred;
  });
  const predictionsChartData = Object.values(byTime).sort((a, b) => a.time_sec - b.time_sec);

  if (loading) {
    return (
      <>
        <Header title="Run" subtitle="Cargando..." />
        <div className="p-6">
          <div className="h-4 w-32 rounded bg-slate-700/50 animate-pulse mb-6" />
          <SkeletonRunDetail />
        </div>
      </>
    );
  }

  if (error || !run) {
    return (
      <>
        <Header title="Error" />
        <div className="p-6">
          <Link href="/" className="inline-flex items-center gap-2 text-blue-400 hover:text-blue-300 text-sm mb-4">
            <ArrowLeft className="h-4 w-4" />
            Volver
          </Link>
          <div className="rounded-xl border border-red-500/30 bg-red-950/20 p-6 text-red-400">
            {error || "Run no encontrado"}
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Header
        title={`Run ${run.id}`}
        subtitle={`${formatDate(run.created_at)} · ${run.site_name || run.camera_name || run.source?.split("/").pop() || "—"}`}
      />
      <div className="p-6 space-y-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-slate-400 hover:text-slate-200 text-sm transition"
        >
          <ArrowLeft className="h-4 w-4" />
          Volver al dashboard
        </Link>

        <RunSummaryText
          run={run}
          kpis={kpis}
          hasPredictions={hasPredictions}
          alertsCount={alerts.length}
        />

        {/* Insights por IA */}
        <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-elevated)] p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-medium text-[var(--text-secondary)] flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[var(--accent-violet)]" />
              Insights del run
              {aiSource && (
                <span className="text-xs px-2 py-0.5 rounded bg-[var(--accent-violet-muted)] text-[var(--accent-violet)]">
                  {aiSource === "openai" ? "OpenAI" : aiSource === "ollama" ? "Ollama" : ""}
                </span>
              )}
            </h3>
            <button
              onClick={async () => {
                setAiLoading(true);
                try {
                  const res = await postGenerateRunInsights(run.id);
                  setAiInsights(res.insights);
                  setAiSource(res.source);
                  toast.success("Insights generados");
                } catch (e) {
                  toast.error(e instanceof Error ? e.message : "Error al generar insights");
                } finally {
                  setAiLoading(false);
                }
              }}
              disabled={aiLoading}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[var(--accent-violet-muted)] text-[var(--accent-violet)] hover:opacity-90 disabled:opacity-50 text-xs font-medium transition"
            >
              {aiLoading ? (
                <>
                  <span className="h-3 w-3 border-2 border-[var(--accent-violet)] border-t-transparent rounded-full animate-spin" />
                  Generando…
                </>
              ) : (
                <>
                  <Sparkles className="h-3.5 w-3.5" />
                  Generar insights con IA
                </>
              )}
            </button>
          </div>
          {aiInsights && aiInsights.length > 0 ? (
            <ul className="space-y-2">
              {aiInsights.map((s, i) => (
                <li key={i} className="text-sm text-[var(--text-muted)] flex items-start gap-2">
                  <span className="text-[var(--accent-blue)] mt-0.5">•</span>
                  {s}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-[var(--text-tertiary)]">
              Haz clic en "Generar insights con IA" para obtener un análisis de este run.
            </p>
          )}
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5">
            <div className="flex items-center gap-2 text-slate-400 text-sm">
              <Clock className="h-4 w-4" />
              Duración
            </div>
            <p className="mt-1 text-xl font-bold text-blue-400">{formatDuration(run.duration_sec)}</p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5">
            <div className="flex items-center gap-2 text-slate-400 text-sm">
              <Activity className="h-4 w-4" />
              Max count
            </div>
            <p className="mt-1 text-xl font-bold text-emerald-400">{run.max_total_count ?? "—"}</p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5">
            <div className="flex items-center gap-2 text-slate-400 text-sm">
              <BarChart3 className="h-4 w-4" />
              Promedio
            </div>
            <p className="mt-1 text-xl font-bold text-amber-400">
              {run.avg_total_count != null ? run.avg_total_count.toFixed(1) : "—"}
            </p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5">
            <div className="flex items-center gap-2 text-slate-400 text-sm">
              <Zap className="h-4 w-4" />
              Frames
            </div>
            <p className="mt-1 text-xl font-bold text-violet-400">{run.total_frames ?? "—"}</p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5">
            <div className="flex items-center gap-2 text-slate-400 text-sm">
              <Activity className="h-4 w-4" />
              P90
            </div>
            <p className="mt-1 text-xl font-bold text-cyan-400">
              {kpis.find((k) => k.class === "total")?.p90 != null
                ? Math.round(kpis.find((k) => k.class === "total")!.p90!)
                : "—"}
            </p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5">
            <div className="flex items-center gap-2 text-slate-400 text-sm">
              <Activity className="h-4 w-4" />
              Fiabilidad
            </div>
            <p className="mt-1 text-xl font-bold text-rose-400">
              {run.reliability_score != null
                ? `${(run.reliability_score * 100).toFixed(0)}%`
                : "—"}
            </p>
          </div>
        </div>

        {/* Video + Map placeholder */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 rounded-xl border border-slate-800 bg-slate-900/50 overflow-hidden">
            <div className="p-4 border-b border-slate-800 flex items-center gap-2">
              <Film className="h-5 w-5 text-blue-400" />
              <span className="font-medium text-slate-200">Grabación</span>
              {videoUrl && (
                <span className="ml-2 text-xs text-emerald-400 bg-emerald-500/20 px-2 py-0.5 rounded">
                  Disponible
                </span>
              )}
            </div>
            <div className="aspect-video bg-slate-900 flex items-center justify-center">
              {videoUrl ? (
                <VideoPlayer url={videoUrl} />
              ) : (
                <div className="text-center p-8">
                  <Play className="h-16 w-16 text-slate-600 mx-auto mb-4" />
                  <p className="text-slate-500 text-sm">
                    Video no subido. Usa <code className="bg-slate-800 px-2 py-1 rounded">--save-video</code> al
                    ejecutar el tracker y <code className="bg-slate-800 px-2 py-1 rounded">--upload-assets</code> al subir.
                  </p>
                </div>
              )}
            </div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/50 overflow-hidden">
            <div className="p-4 border-b border-slate-800 flex items-center gap-2">
              <MapPin className="h-5 w-5 text-blue-400" />
              <span className="font-medium text-slate-200">Ubicación</span>
            </div>
            <div className="p-4 min-h-[280px] flex flex-col">
              <RunLocationMap
                lat={run.camera_lat}
                lng={run.camera_lng}
                cameraName={run.camera_name ?? undefined}
                siteName={run.site_name ?? undefined}
                runId={run.id}
                cameraId={run.camera_id ?? undefined}
                avgTotalCount={run.avg_total_count}
                maxTotalCount={run.max_total_count}
              />
            </div>
          </div>
        </div>

        {/* Conteos en el tiempo (ECharts) */}
        {chartData.length > 0 && (
          <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5">
            <h3 className="text-sm font-medium text-slate-300 mb-4">Conteos en el tiempo</h3>
            <RunCountsChart counts={chartData} categories={countCategories} />
          </div>
        )}

        {/* Predicciones ML (ECharts) */}
        {hasPredictions && predictionsChartData.length > 0 && (
          <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5">
            <div className="flex items-center justify-between flex-wrap gap-2 mb-4">
              <h3 className="text-sm font-medium text-slate-300">
                Predicciones ML · Real vs predicho
                {run.camera_name && (
                  <span className="ml-2 text-xs font-normal text-slate-500">
                    ({run.camera_name}
                    {run.site_name && ` · ${run.site_name}`})
                  </span>
                )}
              </h3>
              <span className="text-xs px-2 py-1 rounded bg-violet-500/20 text-violet-400">
                {run.camera_id ? "Por cámara" : "Por run"}
              </span>
            </div>
            <RunPredictionsChart data={predictionsChartData} />
            <p className="mt-2 text-xs text-slate-500">
              Predicciones específicas de este run. Con cámaras, se agruparán por camera_id.
            </p>
          </div>
        )}

        {/* Heatmap temporal interactivo (desde intervals) */}
        {intervals.length > 0 && (
          <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5">
            <h3 className="text-sm font-medium text-slate-300 mb-4">Congestión por intervalo</h3>
            <RunIntervalsHeatmap intervals={intervals} />
            <p className="mt-2 text-xs text-slate-500">
              Intensidad de color según promedio de conteos en cada intervalo temporal.
            </p>
          </div>
        )}

        {/* Heatmaps from assets */}
        {heatmapUrls.length > 0 && (
          <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5">
            <h3 className="text-sm font-medium text-slate-300 mb-4 flex items-center gap-2">
              <Image className="h-4 w-4" />
              Heatmaps y visualizaciones
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {heatmapUrls.map(({ key, url, label }) => (
                <a
                  key={key}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block rounded-lg overflow-hidden border border-slate-700 hover:border-slate-600 transition group"
                >
                  <img
                    src={url}
                    alt={label}
                    className="w-full aspect-video object-cover group-hover:scale-105 transition duration-200"
                  />
                  <div className="p-2 bg-slate-800/50 text-center text-sm text-slate-300 capitalize">
                    {label}
                  </div>
                </a>
              ))}
            </div>
          </div>
        )}

        {/* KPIs por clase (Tremor) */}
        {kpis.length > 0 && (
          <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5">
            <h3 className="text-sm font-medium text-slate-300 mb-4">KPIs por clase</h3>
            <div className="h-64">
              <RunKpisBarChart
                data={kpis.map((k) => ({
                  class: k.class ?? "unknown",
                  avg: k.avg ?? 0,
                  max: k.max ?? 0,
                }))}
              />
            </div>
            <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {kpis.map((k) => (
                <div
                  key={k.class}
                  className="rounded-lg border border-slate-700 bg-slate-800/30 p-3"
                >
                  <p className="text-xs text-slate-500 capitalize">{k.class}</p>
                  <p className="text-sm font-semibold text-slate-200">
                    avg: {k.avg != null ? Math.round(k.avg) : "—"} · max: {k.max ?? "—"}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Alerts */}
        {alerts.length > 0 && (
          <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5">
            <h3 className="text-sm font-medium text-slate-300 mb-4 flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-400" />
              Alertas ({alerts.length})
            </h3>
            <div className="space-y-2">
              {alerts.slice(0, 10).map((a, i) => (
                <div
                  key={i}
                  className="flex items-center gap-3 py-2 px-3 rounded-lg bg-slate-800/50 border border-slate-700"
                >
                  <span className="text-xs font-medium px-2 py-0.5 rounded bg-amber-500/20 text-amber-400">
                    {a.type || "alerta"}
                  </span>
                  <span className="text-sm text-slate-300">
                    {a.rule || a.zone || a.class || "—"} · {formatDuration(a.duration_sec)}
                  </span>
                </div>
              ))}
              {alerts.length > 10 && (
                <p className="text-sm text-slate-500">+{alerts.length - 10} más</p>
              )}
            </div>
          </div>
        )}

        {/* Links to reports */}
        <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5">
          <h3 className="text-sm font-medium text-slate-300 mb-4">Reportes</h3>
          <div className="flex flex-wrap gap-3">
            {run.dashboard_url && (
              <a
                href={`/api/dashboard?url=${encodeURIComponent(run.dashboard_url)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-500/20 text-blue-400 hover:bg-blue-500/30 transition text-sm"
              >
                <Maximize2 className="h-4 w-4" />
                Dashboard HTML
              </a>
            )}
            {run.report_url ? (
              <>
                <a
                  href={run.report_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-700 text-slate-200 hover:bg-slate-600 transition text-sm"
                >
                  Ver PDF
                </a>
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      const blob = await fetch(run.report_url!).then((r) => r.blob());
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement("a");
                      a.href = url;
                      a.download = `reporte-${run.id}.pdf`;
                      a.click();
                      URL.revokeObjectURL(url);
                      toast.success("PDF descargado");
                    } catch {
                      window.open(run.report_url!, "_blank");
                      toast.info("Abriendo PDF en nueva pestaña");
                    }
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 transition text-sm"
                >
                  <Download className="h-4 w-4" />
                  Exportar PDF
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={async () => {
                  try {
                    const blob = await getRunReport(run.id);
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement("a");
                    a.href = url;
                    a.download = `reporte-${run.id}.pdf`;
                    a.click();
                    URL.revokeObjectURL(url);
                    toast.success("PDF generado y descargado");
                  } catch (e) {
                    toast.error(
                      e instanceof Error ? e.message : "Error al generar el PDF. Verifica que la API esté en ejecución."
                    );
                  }
                }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-violet-500/20 text-violet-400 hover:bg-violet-500/30 transition text-sm"
              >
                <Download className="h-4 w-4" />
                Generar PDF (bajo demanda)
              </button>
            )}
          </div>
          {!run.dashboard_url && !run.report_url && (
            <p className="mt-2 text-xs text-slate-500">
              El PDF se genera a partir de los datos en Supabase. No incluye heatmaps de video.
            </p>
          )}
        </div>
      </div>
    </>
  );
}

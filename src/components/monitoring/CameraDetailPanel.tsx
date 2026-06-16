"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { X, Sparkles, AlertTriangle, ExternalLink } from "lucide-react";
import { VideoPlayer } from "@/components/VideoPlayer";
import {
  getRunAlerts,
  postGenerateRunInsights,
  type CameraPoint,
  type Run,
} from "@/lib/api";
import { congestionFromCount } from "./congestion";

interface CameraDetailPanelProps {
  camera: CameraPoint;
  run: Run | null;
  onClose: () => void;
}

export function CameraDetailPanel({ camera, run, onClose }: CameraDetailPanelProps) {
  const runId = run?.id;
  const videoUrl = run?.asset_urls?.video_url;
  const congestion = congestionFromCount(run?.avg_total_count);

  const { data: alertsResp } = useQuery({
    queryKey: ["run-alerts", runId],
    queryFn: () => getRunAlerts(runId!),
    enabled: !!runId,
  });

  const insights = useMutation({
    mutationFn: () => postGenerateRunInsights(runId!),
  });

  const alerts = alertsResp?.alerts ?? [];

  return (
    <aside className="fixed right-0 top-0 z-50 flex h-screen w-full max-w-md flex-col border-l border-[var(--border-default)] bg-[var(--bg-surface)] shadow-2xl">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[var(--border-default)] px-4 py-3">
        <div className="min-w-0">
          <h2 className="truncate text-sm font-semibold text-[var(--text-primary)]">{camera.name}</h2>
          <p className="truncate text-xs text-[var(--text-muted)]">{camera.site_id}</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="flex-1 space-y-5 overflow-y-auto p-4">
        {!run ? (
          <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-elevated)] p-6 text-center text-sm text-[var(--text-muted)]">
            This camera has no live feed yet.
          </div>
        ) : (
          <>
            {/* Video en vivo */}
            <div className="aspect-video overflow-hidden rounded-lg bg-black">
              {videoUrl ? <VideoPlayer url={videoUrl} /> : null}
            </div>

            {/* Métricas rápidas */}
            <div className="grid grid-cols-3 gap-2">
              <Metric label="Avg" value={Math.round(run.avg_total_count ?? 0)} />
              <Metric label="Peak" value={run.max_total_count ?? 0} />
              <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-elevated)] p-3 text-center">
                <p className={`text-lg font-semibold ${congestion.text}`}>{congestion.label}</p>
                <p className="text-[10px] uppercase tracking-wide text-[var(--text-muted)]">Traffic</p>
              </div>
            </div>

            {/* Eventos / logs */}
            <section>
              <h3 className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                <AlertTriangle className="h-3.5 w-3.5" /> Recent events
              </h3>
              {alerts.length ? (
                <ul className="space-y-1.5">
                  {alerts.slice(0, 8).map((a, i) => (
                    <li
                      key={i}
                      className="flex items-center justify-between rounded-md border border-[var(--border-default)] bg-[var(--bg-elevated)] px-3 py-2 text-xs"
                    >
                      <span className="text-[var(--text-primary)]">
                        {a.type ?? a.rule ?? "event"}
                        {a.zone ? <span className="text-[var(--text-muted)]"> · {a.zone}</span> : null}
                      </span>
                      <span className="font-mono text-[var(--text-muted)]">
                        {a.start_sec != null ? `${Math.round(a.start_sec)}s` : ""}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-[var(--text-muted)]">No events recorded.</p>
              )}
            </section>

            {/* Insights IA */}
            <section>
              <button
                type="button"
                onClick={() => insights.mutate()}
                disabled={insights.isPending}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-[var(--accent-primary-muted)] px-3 py-2 text-sm font-medium text-[var(--accent-primary)] transition hover:opacity-90 disabled:opacity-60"
              >
                <Sparkles className="h-4 w-4" />
                {insights.isPending ? "Analyzing…" : "Generate AI insights"}
              </button>
              {insights.data?.insights?.length ? (
                <ul className="mt-3 space-y-2">
                  {insights.data.insights.map((text, i) => (
                    <li
                      key={i}
                      className="rounded-md border border-[var(--border-default)] bg-[var(--bg-elevated)] p-3 text-xs leading-relaxed text-[var(--text-primary)]"
                    >
                      {text}
                    </li>
                  ))}
                </ul>
              ) : null}
              {insights.isError ? (
                <p className="mt-2 text-xs text-red-400">Could not generate insights.</p>
              ) : null}
            </section>

            {/* Enlace al detalle completo */}
            <a
              href={`/runs/${run.id}`}
              className="flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-sm font-medium text-white transition hover:bg-emerald-500"
            >
              <ExternalLink className="h-4 w-4" /> Open full run detail
            </a>
          </>
        )}
      </div>
    </aside>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-elevated)] p-3 text-center">
      <p className="text-lg font-semibold text-[var(--text-primary)]">{value}</p>
      <p className="text-[10px] uppercase tracking-wide text-[var(--text-muted)]">{label}</p>
    </div>
  );
}

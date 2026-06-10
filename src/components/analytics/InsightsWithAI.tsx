"use client";

import { useCallback, useState } from "react";
import { postGenerateInsights } from "@/lib/api";
import { AlertTriangle, Loader2, Sparkles } from "lucide-react";
import type { AnalyticsOverview } from "@/lib/api";
import type { DailySummaryPoint } from "@/lib/api";
import type { DataQuality } from "@/lib/api";

interface InsightsWithAIProps {
  overview: AnalyticsOverview | null;
  daily: DailySummaryPoint[];
  anomalies: Array<{ id?: string; max_total_count?: number }>;
  congestion: Array<{ pct_vs_camera_avg?: number }>;
  quality: DataQuality | null;
  disabled?: boolean;
  compact?: boolean;
}

export function InsightsWithAI({
  overview,
  daily,
  anomalies,
  congestion,
  quality,
  disabled,
  compact,
}: InsightsWithAIProps) {
  const [aiInsights, setAiInsights] = useState<string[] | null>(null);
  const [aiSource, setAiSource] = useState<"openai" | "ollama" | "heuristic" | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const qualitySafe: DataQuality = quality ?? {
    total_runs: 0, runs_with_site: 0, runs_with_camera: 0, runs_with_coords: 0, runs_high_reliability: 0,
  };

  const handleGenerate = useCallback(async () => {
    setAiLoading(true);
    setAiError(null);
    try {
      const res = await postGenerateInsights({
        overview: overview ?? undefined,
        daily_summary: daily.map((d) => ({ day: d.day, runs: d.runs, avg_total_count: d.avg_total_count })),
        anomalies: anomalies.map((a) => ({ id: a.id, max_total_count: a.max_total_count })),
        congestion_vs_camera: congestion.slice(0, 30).map((c) => ({ pct_vs_camera_avg: c.pct_vs_camera_avg })),
        data_quality: qualitySafe,
      });
      setAiInsights(res.insights);
      setAiSource(res.source);
    } catch (e) {
      setAiError(e instanceof Error ? e.message : "Error generating");
      setAiSource(null);
    } finally {
      setAiLoading(false);
    }
  }, [overview, daily, anomalies, congestion, qualitySafe]);

  const heuristicFallback = (() => {
    const items: string[] = [];
    if (overview && overview.total_runs > 0) {
      if (overview.avg_congestion > 10)
        items.push(`Average congestion ${overview.avg_congestion.toFixed(1)} exceeds typical threshold.`);
      if (anomalies.length > 0) items.push(`${anomalies.length} anomalous runs (p90+).`);
      const above = congestion.filter((c) => (c.pct_vs_camera_avg ?? 0) > 20);
      if (above.length > 0) items.push(`${above.length} runs >20% vs camera average.`);
    }
    if (items.length === 0) items.push("Everything within normal parameters.");
    return items;
  })();

  const insights = aiInsights ?? heuristicFallback;

  return (
    <div className={`rounded-xl border border-slate-800 bg-slate-900/50 p-5 ${compact ? "" : ""}`}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-medium text-slate-300 flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 text-amber-400" />
          Insights
          {aiSource === "openai" && (
            <span className="text-xs px-2 py-0.5 rounded bg-violet-500/20 text-violet-400">AI (OpenAI)</span>
          )}
          {aiSource === "ollama" && (
            <span className="text-xs px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400">AI (Ollama)</span>
          )}
          {(aiSource === "heuristic" || !aiSource) && (
            <span className="text-xs px-2 py-0.5 rounded bg-slate-700 text-slate-400">Heuristic</span>
          )}
        </h3>
        <button
          onClick={handleGenerate}
          disabled={aiLoading || disabled || !overview?.total_runs}
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-violet-500/20 text-violet-400 hover:opacity-90 disabled:opacity-50 text-xs font-medium transition"
        >
          {aiLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
          {aiLoading ? "Generating…" : "Generate with AI"}
        </button>
      </div>
      {aiError && (
        <p className="text-xs text-slate-500 mb-2">{aiError}</p>
      )}
      <ul className="space-y-2">
        {insights.slice(0, 5).map((s, i) => (
          <li key={i} className="text-sm text-slate-400 flex items-start gap-2">
            <span className="text-blue-400 mt-0.5">•</span>
            {s}
          </li>
        ))}
      </ul>
    </div>
  );
}

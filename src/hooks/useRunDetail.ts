"use client";

import { useQuery } from "@tanstack/react-query";
import {
  getRun,
  getRunCounts,
  getRunKpis,
  getRunAlerts,
  getRunIntervals,
  getRunPredictions,
} from "@/lib/api";

/**
 * Carga el detalle de un run (run + counts + kpis + alerts + intervals +
 * predictions) en una sola query cacheada por id. Volver a un run ya visto
 * carga al instante. La página solo se ocupa del render.
 */
export function useRunDetail(id: string) {
  const { data, isLoading: loading, error: queryError } = useQuery({
    queryKey: ["run-detail", id],
    enabled: !!id,
    queryFn: async () => {
      const [r, c, k, a, i, p] = await Promise.all([
        getRun(id),
        getRunCounts(id),
        getRunKpis(id),
        getRunAlerts(id),
        getRunIntervals(id),
        getRunPredictions(id),
      ]);
      return {
        run: r,
        counts: c.counts,
        kpis: k.kpis,
        alerts: a.alerts,
        intervals: i.intervals,
        predictions: p.predictions,
      };
    },
  });

  return {
    run: data?.run ?? null,
    counts: data?.counts ?? [],
    kpis: data?.kpis ?? [],
    alerts: data?.alerts ?? [],
    intervals: data?.intervals ?? [],
    predictions: data?.predictions ?? [],
    loading,
    error: queryError ? (queryError as Error).message : null,
  };
}

"use client";

import { useQuery } from "@tanstack/react-query";
import {
  getDailySummary,
  getAnalyticsOverview,
  getDataQuality,
  getAnomalyRuns,
  getCongestionVsCamera,
  getSites,
  getCameras,
} from "@/lib/api";

/**
 * Carga los datasets del Overview como queries independientes (se resuelven en
 * paralelo y cachean por separado). La página solo arma la UI.
 */
export function useOverviewData(days: number) {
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

  return {
    daily,
    overview,
    quality,
    anomalies,
    congestion,
    sites,
    cameras,
    loadingDaily,
    loadingOverview,
    loadingQuality,
  };
}

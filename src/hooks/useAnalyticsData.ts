"use client";

import { useQuery } from "@tanstack/react-query";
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
} from "@/lib/api";

interface AnalyticsParams {
  days: number;
  dateFrom: string;
  dateTo: string;
  drillDownSiteId: string | null;
  drillDownCameraId: string | null;
}

/**
 * Carga todos los datasets de la página de Analytics en una sola query cacheada
 * (por rango de fechas + drill-down). Devuelve cada dataset con su default y los
 * flags de carga/error, para que la página solo se ocupe del render.
 */
export function useAnalyticsData({
  days,
  dateFrom,
  dateTo,
  drillDownSiteId,
  drillDownCameraId,
}: AnalyticsParams) {
  const { data, isLoading: loading, error: queryError } = useQuery({
    queryKey: ["analytics", dateFrom, dateTo, days, drillDownSiteId, drillDownCameraId],
    queryFn: async () => {
      const [
        overview,
        bySite,
        byCamera,
        heatmap,
        classTrends,
        anomalies,
        topZones,
        daily,
        runsRes,
        predictionsByCamera,
        predictionsBySite,
        kpisByHourSlot,
        congestionVsCamera,
        dataQuality,
      ] = await Promise.all([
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
      ]);
      return {
        overview,
        bySite,
        byCamera,
        heatmap,
        classTrends,
        anomalies,
        topZones,
        daily,
        runs: runsRes.runs,
        totalRuns: runsRes.total,
        predictionsByCamera,
        predictionsBySite,
        kpisByHourSlot,
        congestionVsCamera,
        dataQuality,
      };
    },
  });

  return {
    overview: data?.overview ?? null,
    bySite: data?.bySite ?? [],
    byCamera: data?.byCamera ?? [],
    heatmap: data?.heatmap ?? [],
    classTrends: data?.classTrends ?? [],
    anomalies: data?.anomalies ?? [],
    topZones: data?.topZones ?? [],
    daily: data?.daily ?? [],
    runs: data?.runs ?? [],
    totalRuns: data?.totalRuns ?? 0,
    predictionsByCamera: data?.predictionsByCamera ?? [],
    predictionsBySite: data?.predictionsBySite ?? [],
    kpisByHourSlot: data?.kpisByHourSlot ?? [],
    congestionVsCamera: data?.congestionVsCamera ?? [],
    dataQuality: data?.dataQuality ?? null,
    loading,
    error: queryError ? (queryError as Error).message : null,
  };
}

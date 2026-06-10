import { fetchApi } from "./client";

export interface DailySummaryPoint {
  day?: string;
  runs?: number;
  avg_total_count?: number;
  max_total_count?: number;
}

export interface PeaksPoint {
  hour?: string;
  max_total_count?: number;
}

export async function getDailySummary(limit = 14): Promise<DailySummaryPoint[]> {
  return fetchApi<DailySummaryPoint[]>(`/api/v1/stats/daily?limit=${limit}`);
}

export async function getPeaks(limit = 168): Promise<PeaksPoint[]> {
  return fetchApi<PeaksPoint[]>(`/api/v1/stats/peaks?limit=${limit}`);
}

// --- Analytics ---
export interface AnalyticsOverview {
  total_runs: number;
  avg_congestion: number;
  peak_congestion: number;
  total_duration_sec: number;
  sites_count: number;
  cameras_count: number;
}

export interface StatsBySite {
  site_id: string;
  site_name: string;
  runs: number;
  avg_total_count?: number;
  max_total_count?: number;
  total_duration_sec?: number;
}

export interface StatsByCamera {
  camera_id: string;
  camera_name: string;
  site_id: string;
  site_name: string;
  runs: number;
  avg_total_count?: number;
  max_total_count?: number;
}

export interface HeatmapCell {
  dow: number;
  hour: number;
  avg_count?: number;
  max_count?: number;
  sample_count?: number;
}

export interface ClassTrendPoint {
  day?: string;
  class?: string;
  avg_count?: number;
  max_count?: number;
}

export interface TopZonePoint {
  zone?: string;
  class?: string;
  total_count?: number;
}

export interface PredictionsByCamera {
  camera_id: string;
  camera_name: string;
  site_id: string;
  site_name: string;
  runs_with_predictions: number;
  person_pred_avg?: number;
  person_pred_max?: number;
  car_pred_avg?: number;
  car_pred_max?: number;
  motorcycle_pred_avg?: number;
  motorcycle_pred_max?: number;
  bus_pred_avg?: number;
  bus_pred_max?: number;
  truck_pred_avg?: number;
  truck_pred_max?: number;
  total_pred_avg?: number;
  total_pred_max?: number;
}

export interface PredictionsBySite {
  site_id: string;
  site_name: string;
  runs_with_predictions: number;
  cameras_count: number;
  person_pred_avg?: number;
  person_pred_max?: number;
  car_pred_avg?: number;
  car_pred_max?: number;
  motorcycle_pred_avg?: number;
  motorcycle_pred_max?: number;
  bus_pred_avg?: number;
  bus_pred_max?: number;
  truck_pred_avg?: number;
  truck_pred_max?: number;
  total_pred_avg?: number;
  total_pred_max?: number;
}

export async function getAnalyticsOverview(): Promise<AnalyticsOverview> {
  return fetchApi<AnalyticsOverview>("/api/v1/stats/overview");
}

export async function getPredictionsByCamera(): Promise<PredictionsByCamera[]> {
  return fetchApi<PredictionsByCamera[]>("/api/v1/stats/predictions-by-camera");
}

export async function getPredictionsBySite(): Promise<PredictionsBySite[]> {
  return fetchApi<PredictionsBySite[]>("/api/v1/stats/predictions-by-site");
}

export async function getStatsBySite(): Promise<StatsBySite[]> {
  return fetchApi<StatsBySite[]>("/api/v1/stats/by-site");
}

export async function getStatsByCamera(): Promise<StatsByCamera[]> {
  return fetchApi<StatsByCamera[]>("/api/v1/stats/by-camera");
}

export async function getHeatmapTemporal(): Promise<HeatmapCell[]> {
  return fetchApi<HeatmapCell[]>("/api/v1/stats/heatmap");
}

export async function getClassTrends(limit = 90): Promise<ClassTrendPoint[]> {
  return fetchApi<ClassTrendPoint[]>(`/api/v1/stats/class-trends?limit=${limit}`);
}

export async function getClassTrendsWeekly(limit = 52): Promise<ClassTrendPoint[]> {
  return fetchApi<ClassTrendPoint[]>(`/api/v1/stats/class-trends-weekly?limit=${limit}`);
}

export async function getClassTrendsMonthly(limit = 24): Promise<ClassTrendPoint[]> {
  return fetchApi<ClassTrendPoint[]>(`/api/v1/stats/class-trends-monthly?limit=${limit}`);
}

// --- Métricas derivadas y calidad (nivel Palantir) ---
export interface CongestionVsCamera {
  run_id: string;
  camera_id?: string;
  camera_name?: string;
  site_id?: string;
  site_name?: string;
  avg_total_count?: number;
  max_total_count?: number;
  created_at?: string;
  camera_avg?: number;
  camera_max?: number;
  pct_vs_camera_avg?: number;
  diff_max_vs_camera?: number;
}

export interface KpisByHourSlot {
  hour_slot: string;
  site_id: string;
  site_name: string;
  camera_id: string;
  camera_name: string;
  runs: number;
  avg_total_count?: number;
  max_total_count?: number;
}

export interface DataQuality {
  total_runs: number;
  runs_with_site: number;
  runs_with_camera: number;
  runs_with_coords: number;
  runs_high_reliability: number;
  pct_with_site?: number;
  pct_with_camera?: number;
  pct_with_coords?: number;
  pct_high_reliability?: number;
}

export interface DataQualityDailyPoint {
  day: string;
  total_runs: number;
  pct_with_site?: number;
  pct_with_camera?: number;
  pct_with_coords?: number;
  pct_high_reliability?: number;
}

export interface RunIncomplete {
  id: string;
  source?: string;
  site_id?: string;
  site_name?: string;
  camera_id?: string;
  camera_name?: string;
  camera_lat?: number;
  camera_lng?: number;
  created_at?: string;
}

export interface DataQualityIncomplete {
  runs_missing_site?: RunIncomplete[];
  runs_missing_camera?: RunIncomplete[];
  runs_missing_coords?: RunIncomplete[];
}

export async function getCongestionVsCamera(limit = 100): Promise<CongestionVsCamera[]> {
  return fetchApi<CongestionVsCamera[]>(`/api/v1/stats/congestion-vs-camera?limit=${limit}`);
}

export async function getKpisByHourSlot(params?: {
  site_id?: string;
  camera_id?: string;
}): Promise<KpisByHourSlot[]> {
  const search = new URLSearchParams();
  if (params?.site_id) search.set("site_id", params.site_id);
  if (params?.camera_id) search.set("camera_id", params.camera_id);
  const qs = search.toString();
  return fetchApi<KpisByHourSlot[]>(`/api/v1/stats/kpis-by-hour-slot${qs ? `?${qs}` : ""}`);
}

export async function getDataQuality(): Promise<DataQuality> {
  return fetchApi<DataQuality>("/api/v1/stats/data-quality");
}

export async function getDataQualityDaily(limit = 30): Promise<DataQualityDailyPoint[]> {
  return fetchApi<DataQualityDailyPoint[]>(`/api/v1/stats/data-quality-daily?limit=${limit}`);
}

export async function getDataQualityIncomplete(): Promise<DataQualityIncomplete> {
  return fetchApi<DataQualityIncomplete>("/api/v1/stats/data-quality-incomplete?missing=all&limit=100");
}

// --- Insights con IA (OpenAI / Ollama) ---

export async function getAnomalyRuns(limit = 20): Promise<Array<{ id?: string; max_total_count?: number }>> {
  return fetchApi<Array<{ id?: string; max_total_count?: number }>>(`/api/v1/stats/anomalies?limit=${limit}`);
}

export async function getTopZones(limit = 20): Promise<TopZonePoint[]> {
  return fetchApi<TopZonePoint[]>(`/api/v1/stats/top-zones?limit=${limit}`);
}

// --- Alerts Dashboard (Fase 2) ---

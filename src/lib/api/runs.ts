import { fetchApi } from "./client";

export interface Run {
  id: string;
  source?: string;
  site_id?: string;
  site_name?: string;
  camera_id?: string;
  camera_name?: string;
  camera_lat?: number;
  camera_lng?: number;
  timezone?: string;
  fps_used?: number;
  fps_effective?: number;
  reliability_score?: number;
  total_frames?: number;
  duration_sec?: number;
  avg_total_count?: number;
  max_total_count?: number;
  peak_interval_start_sec?: number;
  peak_interval_end_sec?: number;
  peak_interval_total_max?: number;
  dashboard_url?: string;
  report_url?: string;
  asset_urls?: Record<string, string>;
  created_at?: string;
}

export interface RunListResponse {
  runs: Run[];
  total: number;
}

export interface CountPoint {
  run_id: string;
  time_sec: number;
  total_count?: number;
  total_unique?: number;
  person_count?: number;
  car_count?: number;
  motorcycle_count?: number;
  bus_count?: number;
  truck_count?: number;
}

export interface CountsResponse {
  run_id: string;
  counts: CountPoint[];
}

export interface KpiPoint {
  run_id: string;
  class?: string;
  avg?: number;
  max?: number;
  p90?: number;
  p95?: number;
}

export interface KpisResponse {
  run_id: string;
  kpis: KpiPoint[];
}

export interface AlertPoint {
  run_id: string;
  start_sec?: number;
  end_sec?: number;
  duration_sec?: number;
  type?: string;
  rule?: string;
  class?: string;
  zone?: string;
  threshold?: number;
}

export interface AlertsResponse {
  run_id: string;
  alerts: AlertPoint[];
}


export async function getRuns(params?: {
  limit?: number;
  offset?: number;
  site_id?: string;
  camera_id?: string;
  date_from?: string;
  date_to?: string;
}): Promise<RunListResponse> {
  const search = new URLSearchParams();
  if (params?.limit) search.set("limit", String(params.limit));
  if (params?.offset) search.set("offset", String(params.offset));
  if (params?.site_id) search.set("site_id", params.site_id);
  if (params?.camera_id) search.set("camera_id", params.camera_id);
  if (params?.date_from) search.set("date_from", params.date_from);
  if (params?.date_to) search.set("date_to", params.date_to);
  const qs = search.toString();
  return fetchApi<RunListResponse>(`/api/v1/runs${qs ? `?${qs}` : ""}`);
}

export async function getRun(id: string): Promise<Run> {
  return fetchApi<Run>(`/api/v1/runs/${id}`);
}

export async function getRunCounts(id: string, limit = 5000): Promise<CountsResponse> {
  return fetchApi<CountsResponse>(`/api/v1/runs/${id}/counts?limit=${limit}`);
}

export async function getRunKpis(id: string): Promise<KpisResponse> {
  return fetchApi<KpisResponse>(`/api/v1/runs/${id}/kpis`);
}

export async function getRunAlerts(id: string): Promise<AlertsResponse> {
  return fetchApi<AlertsResponse>(`/api/v1/runs/${id}/alerts`);
}

export interface IntervalPoint {
  run_id: string;
  interval_start_sec?: number;
  interval_end_sec?: number;
  total_count_avg?: number;
  total_count_max?: number;
  person_avg?: number;
  person_max?: number;
  car_avg?: number;
  car_max?: number;
  motorcycle_avg?: number;
  motorcycle_max?: number;
  bus_avg?: number;
  bus_max?: number;
  truck_avg?: number;
  truck_max?: number;
}

export interface IntervalsResponse {
  run_id: string;
  intervals: IntervalPoint[];
}

export async function getRunIntervals(id: string, limit = 200): Promise<IntervalsResponse> {
  return fetchApi<IntervalsResponse>(`/api/v1/runs/${id}/intervals?limit=${limit}`);
}

export interface PredictionPoint {
  run_id: string;
  time_sec?: number;
  person_pred?: number;
  car_pred?: number;
  motorcycle_pred?: number;
  bus_pred?: number;
  truck_pred?: number;
}

export interface PredictionsResponse {
  run_id: string;
  predictions: PredictionPoint[];
}

export async function getRunPredictions(id: string, limit = 500): Promise<PredictionsResponse> {
  return fetchApi<PredictionsResponse>(`/api/v1/runs/${id}/predictions?limit=${limit}`);
}


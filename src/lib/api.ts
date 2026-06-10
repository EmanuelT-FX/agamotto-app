/**
 * Cliente API para Agamotto.
 * Requiere NEXT_PUBLIC_API_URL en .env.local (default: http://localhost:8000)
 * Si auth está configurado, añade el token JWT a las peticiones.
 */

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

async function getAuthHeaders(): Promise<Record<string, string>> {
  try {
    const { getAccessToken } = await import("@/lib/auth");
    const token = await getAccessToken();
    if (token) return { Authorization: `Bearer ${token}` };
  } catch {}
  return {};
}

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

async function fetchApi<T>(path: string, options?: RequestInit): Promise<T> {
  const authHeaders = await getAuthHeaders();
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...authHeaders,
      ...options?.headers,
    },
  });
  if (!res.ok) {
    const text = await res.text();
    if (res.status === 401) {
      if (typeof window !== "undefined") window.location.href = "/login";
      throw new Error("Sesión expirada. Redirigiendo al login.");
    }
    throw new Error(`API error ${res.status}: ${text}`);
  }
  if (res.status === 204) return undefined as T;
  return res.json();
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
export interface InsightsContext {
  overview?: object | null;
  daily_summary?: object[];
  anomalies?: object[];
  congestion_vs_camera?: object[];
  data_quality?: object | null;
}

export interface InsightsResponse {
  insights: string[];
  source: "openai" | "ollama" | "heuristic";
  model: string;
}

export async function postGenerateInsights(ctx: InsightsContext): Promise<InsightsResponse> {
  return fetchApi<InsightsResponse>("/api/v1/insights/generate", {
    method: "POST",
    body: JSON.stringify(ctx),
  });
}

export async function postGenerateRunInsights(runId: string): Promise<InsightsResponse> {
  const res = await fetchApi<InsightsResponse>("/api/v1/insights/generate-run", {
    method: "POST",
    body: JSON.stringify({ run_id: runId }),
  });
  return res;
}

export async function getAnomalyRuns(limit = 20): Promise<Array<{ id?: string; max_total_count?: number }>> {
  return fetchApi<Array<{ id?: string; max_total_count?: number }>>(`/api/v1/stats/anomalies?limit=${limit}`);
}

export async function getTopZones(limit = 20): Promise<TopZonePoint[]> {
  return fetchApi<TopZonePoint[]>(`/api/v1/stats/top-zones?limit=${limit}`);
}

// --- Alerts Dashboard (Fase 2) ---
export interface AlertWithRun {
  run_id: string;
  start_sec?: number;
  end_sec?: number;
  duration_sec?: number;
  type?: string;
  rule?: string;
  class?: string;
  zone?: string;
  threshold?: number;
  site_id?: string;
  site_name?: string;
  camera_id?: string;
  camera_name?: string;
  created_at?: string;
}

export interface AlertsDashboardParams {
  limit?: number;
  run_id?: string;
  site_id?: string;
  camera_id?: string;
  type?: string;
  date_from?: string;
  date_to?: string;
}

export async function getAlertsDashboard(
  params?: AlertsDashboardParams
): Promise<AlertWithRun[]> {
  const search = new URLSearchParams();
  if (params?.limit) search.set("limit", String(params.limit));
  if (params?.run_id) search.set("run_id", params.run_id);
  if (params?.site_id) search.set("site_id", params.site_id);
  if (params?.camera_id) search.set("camera_id", params.camera_id);
  if (params?.type) search.set("type", params.type);
  if (params?.date_from) search.set("date_from", params.date_from);
  if (params?.date_to) search.set("date_to", params.date_to);
  const qs = search.toString();
  return fetchApi<AlertWithRun[]>(`/api/v1/alerts/dashboard${qs ? `?${qs}` : ""}`);
}

// --- Reportes PDF ---
const API_URL_FOR_FETCH = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

/** Descarga el PDF de un run con retry (3 intentos, backoff 1s, 2s, 4s). */
export async function getRunReport(runId: string): Promise<Blob> {
  const url = `${API_URL_FOR_FETCH}/api/v1/runs/${runId}/report`;
  const authHeaders = await getAuthHeaders();
  let lastError: Error | null = null;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(url, { headers: authHeaders });
      if (!res.ok) {
        const text = await res.text();
        let msg = text;
        try {
          const j = JSON.parse(text);
          if (j?.detail) msg = typeof j.detail === "string" ? j.detail : JSON.stringify(j.detail);
        } catch {}
        throw new Error(msg || `Error ${res.status}`);
      }
      return await res.blob();
    } catch (e) {
      lastError = e instanceof Error ? e : new Error(String(e));
      if (attempt < 2) {
        await new Promise((r) => setTimeout(r, Math.pow(2, attempt) * 1000));
      }
    }
  }
  throw lastError ?? new Error("Error al descargar el PDF");
}

// --- Compare runs (Fase 2) ---
const MAX_PDF_RETRIES = 3;
const RETRY_DELAYS = [1000, 2000, 4000];

async function fetchWithRetry(
  url: string,
  options: RequestInit,
  retries = MAX_PDF_RETRIES
): Promise<Blob> {
  let lastError: Error | null = null;
  for (let i = 0; i < retries; i++) {
    try {
      const res = await fetch(url, options);
      if (!res.ok) throw new Error(await res.text());
      return await res.blob();
    } catch (e) {
      lastError = e instanceof Error ? e : new Error(String(e));
      if (i < retries - 1) await new Promise((r) => setTimeout(r, RETRY_DELAYS[i]));
    }
  }
  throw lastError ?? new Error("Error al descargar");
}

export async function postCompareRuns(runIds: string[]): Promise<Blob> {
  const authHeaders = await getAuthHeaders();
  return fetchWithRetry(`${API_URL_FOR_FETCH}/api/v1/reports/compare`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...authHeaders },
    body: JSON.stringify({ run_ids: runIds }),
  });
}

export interface WeeklyReportParams {
  date_from?: string;
  date_to?: string;
  site_id?: string;
  camera_id?: string;
}

/** Descarga el reporte ejecutivo semanal en PDF (por defecto últimos 7 días). */
export async function getWeeklyReport(params?: WeeklyReportParams): Promise<Blob> {
  const search = new URLSearchParams();
  if (params?.date_from) search.set("date_from", params.date_from);
  if (params?.date_to) search.set("date_to", params.date_to);
  if (params?.site_id) search.set("site_id", params.site_id);
  if (params?.camera_id) search.set("camera_id", params.camera_id);
  const qs = search.toString();
  const authHeaders = await getAuthHeaders();
  return fetchWithRetry(`${API_URL_FOR_FETCH}/api/v1/reports/weekly${qs ? `?${qs}` : ""}`, {
    method: "GET",
    headers: authHeaders,
  });
}

// --- Map ---
export interface SitePoint {
  id: string;
  name: string;
  lat: number;
  lng: number;
  address?: string;
  timezone?: string;
}

export interface CameraPoint {
  id: string;
  site_id: string;
  name: string;
  lat: number;
  lng: number;
  orientation?: string;
}

export interface MapPoint {
  run_id: string;
  lat: number;
  lng: number;
  avg_total_count: number;
  max_total_count: number;
  camera_id: string;
  camera_name: string;
  site_id: string;
  site_name: string;
  created_at?: string;
}

export interface MapDataResponse {
  sites: SitePoint[];
  cameras: CameraPoint[];
  map_points: MapPoint[];
}

export async function getSites(): Promise<SitePoint[]> {
  return fetchApi<SitePoint[]>("/api/v1/map/sites");
}

export async function getCameras(siteId?: string): Promise<CameraPoint[]> {
  const qs = siteId ? `?site_id=${encodeURIComponent(siteId)}` : "";
  return fetchApi<CameraPoint[]>(`/api/v1/map/cameras${qs}`);
}

// CRUD Sitios
export interface CreateSiteParams {
  id?: string;
  name: string;
  lat: number;
  lng: number;
  address?: string;
  timezone?: string;
}

export interface UpdateSiteParams {
  name?: string;
  lat?: number;
  lng?: number;
  address?: string;
  timezone?: string;
}

export async function createSite(params: CreateSiteParams): Promise<SitePoint> {
  return fetchApi<SitePoint>("/api/v1/map/sites", {
    method: "POST",
    body: JSON.stringify(params),
  });
}

export async function updateSite(siteId: string, params: UpdateSiteParams): Promise<SitePoint> {
  return fetchApi<SitePoint>(`/api/v1/map/sites/${encodeURIComponent(siteId)}`, {
    method: "PATCH",
    body: JSON.stringify(params),
  });
}

export async function deleteSite(siteId: string): Promise<void> {
  await fetchApi(`/api/v1/map/sites/${encodeURIComponent(siteId)}`, {
    method: "DELETE",
  });
}

// CRUD Cámaras
export interface CreateCameraParams {
  id?: string;
  site_id: string;
  name: string;
  lat: number;
  lng: number;
  orientation?: string;
}

export interface UpdateCameraParams {
  site_id?: string;
  name?: string;
  lat?: number;
  lng?: number;
  orientation?: string;
}

export async function createCamera(params: CreateCameraParams): Promise<CameraPoint> {
  return fetchApi<CameraPoint>("/api/v1/map/cameras", {
    method: "POST",
    body: JSON.stringify(params),
  });
}

export async function updateCamera(
  cameraId: string,
  params: UpdateCameraParams
): Promise<CameraPoint> {
  return fetchApi<CameraPoint>(`/api/v1/map/cameras/${encodeURIComponent(cameraId)}`, {
    method: "PATCH",
    body: JSON.stringify(params),
  });
}

export async function deleteCamera(cameraId: string): Promise<void> {
  await fetchApi(`/api/v1/map/cameras/${encodeURIComponent(cameraId)}`, {
    method: "DELETE",
  });
}

export interface MapDataFilters {
  limit?: number;
  site_id?: string;
  camera_id?: string;
  date_from?: string;
  date_to?: string;
  run_id?: string;
  min_avg_count?: number;
}

/** Obtiene config del servidor Next.js (token Mapbox leído desde .env.local) */
export async function getClientConfig(): Promise<{ mapboxToken: string }> {
  const res = await fetch("/api/config");
  return res.json();
}

// --- Upload video ---
export interface UploadVideoParams {
  file: File;
  site_id?: string;
  site_name?: string;
  camera_id?: string;
  camera_name?: string;
}

export async function postUploadVideo(params: UploadVideoParams): Promise<{ job_id: string }> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
  const authHeaders = await getAuthHeaders();
  const form = new FormData();
  form.append("file", params.file);
  if (params.site_id) form.append("site_id", params.site_id);
  if (params.site_name) form.append("site_name", params.site_name);
  if (params.camera_id) form.append("camera_id", params.camera_id);
  if (params.camera_name) form.append("camera_name", params.camera_name);
  const res = await fetch(`${apiUrl}/api/v1/upload/video`, {
    method: "POST",
    headers: authHeaders,
    body: form,
  });
  if (!res.ok) {
    const t = await res.text();
    let msg = t;
    try {
      const j = JSON.parse(t);
      if (j?.detail) msg = j.detail;
    } catch {}
    throw new Error(msg);
  }
  return res.json();
}

export interface UploadJobStatus {
  status: "processing" | "done" | "error";
  run_id?: string | null;
  error?: string | null;
  created_at?: string;
}

export async function getUploadJobStatus(jobId: string): Promise<UploadJobStatus> {
  return fetchApi<UploadJobStatus>(`/api/v1/upload/jobs/${jobId}`);
}

// --- Configuración / Settings ---
export interface NotificationStatus {
  configured: boolean;
}

export async function getNotificationStatus(): Promise<NotificationStatus> {
  return fetchApi<NotificationStatus>("/api/v1/settings/notifications");
}

export async function sendTestNotification(): Promise<{ ok: boolean; message: string }> {
  return fetchApi<{ ok: boolean; message: string }>("/api/v1/settings/notifications/test", {
    method: "POST",
  });
}

export interface NotificationFilters {
  enabled: boolean;
  filter_site_ids: string[];
  filter_camera_ids: string[];
  filter_alert_types: string[];
}

export async function getNotificationFilters(): Promise<NotificationFilters> {
  return fetchApi<NotificationFilters>("/api/v1/settings/notifications/filters");
}

export async function updateNotificationFilters(filters: Partial<NotificationFilters>): Promise<NotificationFilters> {
  return fetchApi<NotificationFilters>("/api/v1/settings/notifications/filters", {
    method: "PATCH",
    body: JSON.stringify(filters),
  });
}

export async function getMapData(
  limit = 200,
  filters?: MapDataFilters
): Promise<MapDataResponse> {
  const params = new URLSearchParams({ limit: String(limit) });
  if (filters?.site_id) params.set("site_id", filters.site_id);
  if (filters?.camera_id) params.set("camera_id", filters.camera_id);
  if (filters?.date_from) params.set("date_from", filters.date_from);
  if (filters?.date_to) params.set("date_to", filters.date_to);
  if (filters?.run_id) params.set("run_id", filters.run_id);
  if (filters?.min_avg_count != null) params.set("min_avg_count", String(filters.min_avg_count));
  return fetchApi<MapDataResponse>(`/api/v1/map/data?${params.toString()}`);
}

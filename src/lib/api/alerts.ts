import { fetchApi } from "./client";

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

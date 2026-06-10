import { fetchApi } from "./client";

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

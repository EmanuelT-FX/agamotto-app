"use client";

import { useQuery } from "@tanstack/react-query";
import { getCameras, getRuns, type CameraPoint, type Run } from "@/lib/api";

/**
 * Frecuencia de refresco del "live wall". Hoy releemos los runs ya almacenados
 * en Supabase; cuando exista el worker de ingesta continua (flush incremental),
 * esta misma query recogerá los datos frescos sin tocar la UI. La fuente está
 * aislada aquí a propósito.
 */
const LIVE_REFRESH_MS = 15_000;

export interface CameraFeed {
  camera: CameraPoint;
  /** Run más reciente con video anotado disponible; null = cámara sin feed. */
  latestRun: Run | null;
}

/**
 * Empareja cada run con su cámara quedándose con el más reciente que tenga
 * video anotado. Un único pase O(n); no asume orden de la API.
 */
function latestRunsByCamera(runs: Run[]): Map<string, Run> {
  const byCamera = new Map<string, Run>();
  for (const run of runs) {
    if (!run.camera_id || !run.asset_urls?.video_url) continue;
    const current = byCamera.get(run.camera_id);
    if (!current || (run.created_at ?? "") > (current.created_at ?? "")) {
      byCamera.set(run.camera_id, run);
    }
  }
  return byCamera;
}

/**
 * Datos del Centro de Monitoreo: cámaras registradas + su feed más reciente,
 * refrescados en vivo. La página solo arma la UI.
 */
export function useMonitoringData() {
  const { data: cameras = [], isLoading: loadingCameras } = useQuery({
    queryKey: ["cameras"],
    queryFn: () => getCameras(),
  });

  const {
    data: runsResp,
    isLoading: loadingRuns,
    dataUpdatedAt,
  } = useQuery({
    queryKey: ["monitoring-runs"],
    queryFn: () => getRuns({ limit: 200 }),
    refetchInterval: LIVE_REFRESH_MS,
  });

  const byCamera = latestRunsByCamera(runsResp?.runs ?? []);
  const feeds: CameraFeed[] = cameras.map((camera) => ({
    camera,
    latestRun: byCamera.get(camera.id) ?? null,
  }));

  const onlineCount = feeds.reduce((n, f) => n + (f.latestRun ? 1 : 0), 0);

  return {
    feeds,
    onlineCount,
    loading: loadingCameras || loadingRuns,
    dataUpdatedAt,
  };
}

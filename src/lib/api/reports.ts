import { getAuthHeaders } from "./client";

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

import { fetchApi, getAuthHeaders } from "./client";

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

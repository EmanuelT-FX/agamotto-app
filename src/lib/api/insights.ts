import { fetchApi } from "./client";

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


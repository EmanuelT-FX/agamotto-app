/**
 * Cliente API para Agamotto.
 * Requiere NEXT_PUBLIC_API_URL en .env.local (default: http://localhost:8000)
 * Si auth está configurado, añade el token JWT a las peticiones.
 */

export const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export async function getAuthHeaders(): Promise<Record<string, string>> {
  try {
    const { getAccessToken } = await import("@/lib/auth");
    const token = await getAccessToken();
    if (token) return { Authorization: `Bearer ${token}` };
  } catch {}
  return {};
}

export async function fetchApi<T>(path: string, options?: RequestInit): Promise<T> {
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
      throw new Error("Session expired. Redirecting to login.");
    }
    throw new Error(`API error ${res.status}: ${text}`);
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}


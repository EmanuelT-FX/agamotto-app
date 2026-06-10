import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q");
  if (!q || q.trim().length < 2) {
    return NextResponse.json({ runs: [], sites: [], cameras: [] });
  }
  const term = q.trim().toLowerCase();
  try {
    const res = await fetch(
      `${API_URL}/api/v1/runs?limit=100`,
      { cache: "no-store" }
    );
    if (!res.ok) throw new Error("API error");
    const data = await res.json();
    const runs = (data.runs || []).filter(
      (r: { id?: string; site_name?: string; camera_name?: string; source?: string }) => {
        const id = (r.id || "").toLowerCase();
        const site = (r.site_name || "").toLowerCase();
        const cam = (r.camera_name || "").toLowerCase();
        const src = (r.source || "").toLowerCase();
        return id.includes(term) || site.includes(term) || cam.includes(term) || src.includes(term);
      }
    ).slice(0, 20);
    const sites = Array.from(new Set(runs.map((r: { site_name?: string }) => r.site_name).filter(Boolean)));
    const cameras = Array.from(new Set(runs.map((r: { camera_name?: string }) => r.camera_name).filter(Boolean)));
    return NextResponse.json({ runs, sites, cameras });
  } catch {
    return NextResponse.json({ runs: [], sites: [], cameras: [] });
  }
}

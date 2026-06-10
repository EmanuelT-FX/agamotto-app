"use client";

import { useMemo, useState, useEffect } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ExternalLink, Map, Box } from "lucide-react";
import { getClientConfig } from "@/lib/api";

const DEMO_LAT = 25.1972;
const DEMO_LNG = 55.2744;

const RunLocationMapInner = dynamic(() => import("./RunLocationMapInner"), { ssr: false });
const RunLocationMap3D = dynamic(() => import("./RunLocationMap3D").then((m) => m.RunLocationMap3D), {
  ssr: false,
});

export function RunLocationMap({
  lat,
  lng,
  cameraName,
  siteName,
  runId,
  cameraId,
  avgTotalCount,
  maxTotalCount,
}: {
  lat?: number | null;
  lng?: number | null;
  cameraName?: string;
  siteName?: string;
  runId: string;
  cameraId?: string;
  avgTotalCount?: number;
  maxTotalCount?: number;
}) {
  const [mapboxToken, setMapboxToken] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"2d" | "3d">("2d");

  useEffect(() => {
    getClientConfig()
      .then((c) => setMapboxToken(c.mapboxToken?.trim() || null))
      .catch(() => setMapboxToken(null));
  }, []);

  const center = useMemo(() => {
    const a = lat ?? DEMO_LAT;
    const b = lng ?? DEMO_LNG;
    return [a, b] as [number, number];
  }, [lat, lng]);

  const hasRealCoords = lat != null && lng != null;
  const mapUrl = useMemo(() => {
    const params = new URLSearchParams();
    if (runId) params.set("run_id", runId);
    if (cameraId) params.set("camera_id", cameraId);
    return `/map${params.toString() ? `?${params.toString()}` : ""}`;
  }, [runId, cameraId]);

  return (
    <div className="flex flex-col h-full">
      {/* Toggle 2D/3D si hay token Mapbox */}
      {mapboxToken && (
        <div className="flex rounded-lg border border-slate-700 overflow-hidden mb-3 w-fit">
          <button
            type="button"
            onClick={() => setViewMode("2d")}
            className={`flex items-center gap-2 px-3 py-1.5 text-xs font-medium transition ${
              viewMode === "2d"
                ? "bg-blue-500/30 text-blue-300"
                : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
            }`}
          >
            <Map className="h-3.5 w-3.5" />
            2D
          </button>
          <button
            type="button"
            onClick={() => setViewMode("3d")}
            className={`flex items-center gap-2 px-3 py-1.5 text-xs font-medium transition ${
              viewMode === "3d"
                ? "bg-blue-500/30 text-blue-300"
                : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
            }`}
          >
            <Box className="h-3.5 w-3.5" />
            3D
          </button>
        </div>
      )}
      <div className="flex-1 min-h-[180px] rounded-lg overflow-hidden border border-slate-700">
        {viewMode === "3d" && mapboxToken ? (
          <RunLocationMap3D
            lat={center[0]}
            lng={center[1]}
            cameraName={cameraName}
            siteName={siteName}
            runId={runId}
            avgTotalCount={avgTotalCount}
            maxTotalCount={maxTotalCount}
            mapboxToken={mapboxToken}
          />
        ) : (
          <RunLocationMapInner center={center} />
        )}
      </div>
      <div className="mt-3 space-y-1 shrink-0">
        {cameraName && <p className="text-sm text-slate-300">{cameraName}</p>}
        {siteName && <p className="text-xs text-slate-500">{siteName}</p>}
        {(avgTotalCount != null || maxTotalCount != null) && (
          <p className="text-xs text-slate-500">
            Prom: {avgTotalCount ?? "—"} · Max: {maxTotalCount ?? "—"}
          </p>
        )}
        {!hasRealCoords && (
          <p className="text-xs text-amber-500/90">
            Ubicación demo (procesa con --camera-lat / --camera-lng)
          </p>
        )}
        <Link
          href={mapUrl}
          className="inline-flex items-center gap-1.5 text-xs text-blue-400 hover:text-blue-300 mt-2"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          Ver en mapa general
        </Link>
      </div>
    </div>
  );
}

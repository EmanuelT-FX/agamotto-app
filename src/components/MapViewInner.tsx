"use client";

import { useEffect, useMemo } from "react";
import Link from "next/link";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import type { MapDataResponse } from "@/lib/api";

// Leaflet.heat extiende L con L.heatLayer (requiere L global)
if (typeof window !== "undefined") {
  (window as unknown as { L?: typeof L }).L = L;
}
require("leaflet.heat");

// Fix ícono por defecto en Next.js
if (typeof window !== "undefined") {
  delete (L.Icon.Default.prototype as unknown as { _getIconUrl?: unknown })._getIconUrl;
  L.Icon.Default.mergeOptions({
    iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
    iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
    shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
  });
}

function HeatmapOverlay({
  points,
  maxCount,
}: {
  points: { lat: number; lng: number; avg_total_count: number }[];
  maxCount: number;
}) {
  const map = useMap();
  useEffect(() => {
    const LWithHeat = L as typeof L & { heatLayer?: (d: [number, number, number][], o?: object) => L.Layer };
    if (!map || !LWithHeat.heatLayer || points.length === 0) return;
    const heatData: [number, number, number][] = points.map((p) => [
      p.lat,
      p.lng,
      maxCount > 0 ? Math.min(p.avg_total_count / maxCount, 1) : 0.5,
    ]);
    const heat = LWithHeat.heatLayer(
      heatData,
      {
        radius: 40,
        blur: 25,
        maxZoom: 17,
        gradient: { 0.2: "blue", 0.5: "lime", 0.75: "yellow", 1: "red" },
      }
    );
    heat.addTo(map);
    return () => {
      map.removeLayer(heat);
    };
  }, [map, points, maxCount]);
  return null;
}

export function MapViewInner({ data }: { data: MapDataResponse }) {
  const markersByLocation = useMemo(() => {
    const groups = new Map<string, typeof data.map_points>();
    for (const p of data.map_points) {
      const key = `${p.lat.toFixed(5)},${p.lng.toFixed(5)}`;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key)!.push(p);
    }
    return Array.from(groups.entries()).map(([key, points]) => {
      const [lat, lng] = key.split(",").map(Number);
      return { lat, lng, points };
    });
  }, [data.map_points]);

  const maxCount = useMemo(() => {
    if (data.map_points.length === 0) return 1;
    return Math.max(...data.map_points.map((p) => p.avg_total_count), 1);
  }, [data.map_points]);

  return (
    <div className="h-full w-full rounded-xl overflow-hidden border border-slate-800">
      <MapContainer
        center={[25.1972, 55.2744]}
        zoom={13}
        className="h-full w-full z-0"
        style={{ background: "#1e293b" }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <HeatmapOverlay points={data.map_points} maxCount={maxCount} />
        {markersByLocation.map(({ lat, lng, points }) => {
          const main = points[0]!;
          return (
            <Marker key={`${lat}-${lng}`} position={[lat, lng]}>
              <Popup>
                <div className="min-w-[220px] text-slate-800">
                  <p className="font-semibold text-slate-900">{main.camera_name}</p>
                  <p className="text-sm text-slate-600">{main.site_name}</p>
                  <p className="text-xs text-slate-500 mt-1">
                    {points.length} run{points.length > 1 ? "s" : ""} · Prom:{" "}
                    {(points.reduce((a, p) => a + p.avg_total_count, 0) / points.length).toFixed(1)}
                  </p>
                  <ul className="mt-2 space-y-1 max-h-36 overflow-y-auto">
                    {points.slice(0, 5).map((p) => (
                      <li key={p.run_id}>
                        <Link
                          href={`/runs/${p.run_id}`}
                          className="text-blue-600 hover:underline text-sm"
                        >
                          {p.run_id}
                        </Link>{" "}
                        <span className="text-slate-500">(max: {p.max_total_count})</span>
                      </li>
                    ))}
                    {points.length > 5 && (
                      <li className="text-slate-500 text-xs">+{points.length - 5} more</li>
                    )}
                  </ul>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}

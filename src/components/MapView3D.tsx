"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import Link from "next/link";
import MapboxMap, {
  Marker,
  Popup,
  NavigationControl,
  FullscreenControl,
  type MapRef,
} from "react-map-gl/mapbox";
import "mapbox-gl/dist/mapbox-gl.css";
import type { MapDataResponse } from "@/lib/api";

const DEFAULT_CENTER = { lat: 25.1972, lng: 55.2744 };

export function MapView3D({ data, mapboxToken }: { data: MapDataResponse; mapboxToken?: string }) {
  const mapRef = useRef<MapRef>(null);
  const [popupInfo, setPopupInfo] = useState<{
    lat: number;
    lng: number;
    cameraName: string;
    siteName: string;
    points: typeof data.map_points;
  } | null>(null);

  const token = mapboxToken ?? process.env.NEXT_PUBLIC_MAPBOX_TOKEN;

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

  const center = useMemo(() => {
    if (markersByLocation.length === 0) return DEFAULT_CENTER;
    const first = markersByLocation[0]!;
    return { lat: first.lat, lng: first.lng };
  }, [markersByLocation]);

  const onMarkerClick = useCallback(
    (info: { lat: number; lng: number; cameraName: string; siteName: string; points: typeof data.map_points }) => {
      setPopupInfo(info);
    },
    []
  );

  if (!token || token.trim() === "") {
    return (
      <div className="h-full w-full rounded-xl border border-slate-800 bg-slate-900/50 flex flex-col items-center justify-center gap-4 p-8">
        <p className="text-slate-400 text-center">
          Vista 3D requiere un token de Mapbox.
        </p>
        <p className="text-sm text-slate-500 max-w-md text-center">
          Añade a <code className="bg-slate-800 px-1 rounded">.env.local</code> en{" "}
          <code className="bg-slate-800 px-1 rounded">agamotto-app</code>:
        </p>
        <code className="text-xs bg-slate-800 px-3 py-2 rounded text-amber-300 block text-center">
          NEXT_PUBLIC_MAPBOX_TOKEN=pk.eyJ1...
        </code>
        <p className="text-xs text-slate-600 max-w-md text-center">
          Luego borra la carpeta <code className="bg-slate-800 px-1 rounded">.next</code>, reinicia
          el servidor (npm run dev) y recarga la página.
        </p>
        <p className="text-xs text-slate-600 max-w-md text-center">
          Si usas restricciones de URL en Mapbox, incluye <code className="bg-slate-800 px-1 rounded">http://localhost:3000</code>.
        </p>
      </div>
    );
  }

  return (
    <div className="h-full w-full rounded-xl overflow-hidden border border-slate-800 relative">
      <MapboxMap
        ref={mapRef}
        mapboxAccessToken={token}
        initialViewState={{
          longitude: center.lng,
          latitude: center.lat,
          zoom: 15,
          pitch: 60,
          bearing: 0,
        }}
        style={{ width: "100%", height: "100%" }}
        mapStyle="mapbox://styles/mapbox/standard"
        config={{
          basemap: {
            lightPreset: "night",
            show3dObjects: true,
            show3dBuildings: true,
          },
        }}
        onLoad={(e) => {
          const map = e.target;
          // Mapbox Standard incluye terreno; asegurar preset nocturno para tema oscuro
          try {
            if (map.setConfigProperty) {
              map.setConfigProperty("basemap", "lightPreset", "night");
              map.setConfigProperty("basemap", "show3dObjects", true);
            }
          } catch {
            // Fallback si la API de config no está disponible
          }
        }}
      >
        <NavigationControl position="top-left" />
        <FullscreenControl position="top-left" />

        {markersByLocation.map(({ lat, lng, points }) => {
          const main = points[0]!;
          return (
            <Marker
              key={`${lat}-${lng}`}
              longitude={lng}
              latitude={lat}
              anchor="bottom"
              onClick={() =>
                onMarkerClick({
                  lat,
                  lng,
                  cameraName: main.camera_name,
                  siteName: main.site_name,
                  points,
                })
              }
              style={{ cursor: "pointer" }}
            >
              <div className="w-6 h-8 bg-blue-500 rounded-t-full border-2 border-white shadow-lg -translate-y-2" />
            </Marker>
          );
        })}

        {popupInfo && (
          <Popup
            longitude={popupInfo.lng}
            latitude={popupInfo.lat}
            anchor="top"
            onClose={() => setPopupInfo(null)}
            closeButton={true}
          >
            <div className="min-w-[200px] text-slate-800">
              <p className="font-semibold text-slate-900">{popupInfo.cameraName}</p>
              <p className="text-sm text-slate-600">{popupInfo.siteName}</p>
              <p className="text-xs text-slate-500 mt-1">
                {popupInfo.points.length} run{popupInfo.points.length > 1 ? "s" : ""}
              </p>
              <ul className="mt-2 space-y-1 max-h-28 overflow-y-auto">
                {popupInfo.points.slice(0, 4).map((p) => (
                  <li key={p.run_id}>
                    <Link
                      href={`/runs/${p.run_id}`}
                      className="text-blue-600 hover:underline text-sm"
                    >
                      {p.run_id}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </Popup>
        )}
      </MapboxMap>
    </div>
  );
}

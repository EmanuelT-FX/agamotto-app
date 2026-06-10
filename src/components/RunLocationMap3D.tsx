"use client";

import { useRef } from "react";
import MapboxMap, { Marker, Popup, NavigationControl } from "react-map-gl/mapbox";
import "mapbox-gl/dist/mapbox-gl.css";

interface RunLocationMap3DProps {
  lat: number;
  lng: number;
  cameraName?: string;
  siteName?: string;
  runId: string;
  avgTotalCount?: number;
  maxTotalCount?: number;
  mapboxToken: string;
}

export function RunLocationMap3D({
  lat,
  lng,
  cameraName,
  siteName,
  runId,
  avgTotalCount,
  maxTotalCount,
  mapboxToken,
}: RunLocationMap3DProps) {
  const mapRef = useRef(null);

  return (
    <div className="h-full w-full min-h-[200px] rounded-lg overflow-hidden border border-slate-700">
      <MapboxMap
        ref={mapRef}
        mapboxAccessToken={mapboxToken}
        initialViewState={{
          longitude: lng,
          latitude: lat,
          zoom: 15,
          pitch: 55,
          bearing: 0,
        }}
        style={{ width: "100%", height: "100%", minHeight: 200 }}
        mapStyle="mapbox://styles/mapbox/standard"
        config={{ basemap: { lightPreset: "night", show3dObjects: true } }}
      >
        <NavigationControl position="top-left" />
        <Marker longitude={lng} latitude={lat} anchor="bottom">
          <div className="w-6 h-8 bg-blue-500 rounded-t-full border-2 border-white shadow-lg -translate-y-2" />
        </Marker>
        <Popup longitude={lng} latitude={lat} anchor="top" closeButton>
          <div className="min-w-[180px] text-slate-800">
            {cameraName && <p className="font-semibold text-slate-900">{cameraName}</p>}
            {siteName && <p className="text-sm text-slate-600">{siteName}</p>}
            {(avgTotalCount != null || maxTotalCount != null) && (
              <p className="text-xs text-slate-500 mt-1">
                Prom: {avgTotalCount ?? "—"} · Max: {maxTotalCount ?? "—"}
              </p>
            )}
            <a
              href={`/runs/${runId}`}
              className="text-blue-600 hover:underline text-sm mt-1 inline-block"
            >
              Ver run {runId}
            </a>
          </div>
        </Popup>
      </MapboxMap>
    </div>
  );
}

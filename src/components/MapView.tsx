"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import dynamic from "next/dynamic";
import { getClientConfig, type MapDataResponse, type MapDataFilters } from "@/lib/api";
import { Filter, Calendar, Map, Box, ChevronDown, ChevronUp, Search } from "lucide-react";

import "leaflet/dist/leaflet.css";

const LoadableMap2D = dynamic(() => import("./MapViewInner").then((m) => m.MapViewInner), {
  ssr: false,
  loading: () => (
    <div className="h-[65vh] rounded-xl border border-slate-800 bg-slate-900/50 flex items-center justify-center">
      <p className="text-slate-400">Cargando mapa 2D...</p>
    </div>
  ),
});

const LoadableMap3D = dynamic(() => import("./MapView3D").then((m) => m.MapView3D), {
  ssr: false,
  loading: () => (
    <div className="h-[65vh] rounded-xl border border-slate-800 bg-slate-900/50 flex items-center justify-center">
      <p className="text-slate-400">Cargando mapa 3D...</p>
    </div>
  ),
});

function formatDateForInput(d: Date) {
  return d.toISOString().slice(0, 10);
}

const DATE_PRESETS = [
  { label: "Todo", days: 0 },
  { label: "Últimos 7 días", days: 7 },
  { label: "Últimos 30 días", days: 30 },
  { label: "Últimos 90 días", days: 90 },
];

export function MapView() {
  const searchParams = useSearchParams();
  const [mapboxToken, setMapboxToken] = useState<string | null>(null);
  const [data, setData] = useState<MapDataResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<MapDataFilters>({});

  useEffect(() => {
    const runId = searchParams.get("run_id") || undefined;
    const cameraId = searchParams.get("camera_id") || undefined;
    if (runId || cameraId) {
      setFilters((f) => ({
        ...f,
        run_id: runId ?? f.run_id,
        camera_id: cameraId ?? f.camera_id,
      }));
      if (runId) setRunIdSearch(runId);
    }
  }, [searchParams]);
  const [datePreset, setDatePreset] = useState(0);
  const [viewMode, setViewMode] = useState<"2d" | "3d">("2d");
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [runIdSearch, setRunIdSearch] = useState("");
  const [minAvgCount, setMinAvgCount] = useState<number | "">("");
  const [customDateFrom, setCustomDateFrom] = useState("");
  const [customDateTo, setCustomDateTo] = useState("");

  useEffect(() => {
    getClientConfig()
      .then((c) => setMapboxToken(c.mapboxToken?.trim() || ""))
      .catch(() => setMapboxToken(""));
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { getMapData } = await import("@/lib/api");
      const res = await getMapData(200, filters);
      setData(res);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error al cargar datos del mapa");
    } finally {
      setLoading(false);
    }
  }, [
    filters.site_id,
    filters.camera_id,
    filters.date_from,
    filters.date_to,
    filters.run_id,
    filters.min_avg_count,
  ]);

  useEffect(() => {
    load();
  }, [load]);

  const camerasForSite = useMemo(() => {
    if (!data) return [];
    if (!filters.site_id) return data.cameras;
    return data.cameras.filter((c) => c.site_id === filters.site_id);
  }, [data, filters.site_id]);

  const applyDatePreset = (days: number) => {
    setDatePreset(days);
    if (days === 0) {
      setFilters((f) => ({ ...f, date_from: undefined, date_to: undefined }));
      setCustomDateFrom("");
      setCustomDateTo("");
    } else {
      const to = new Date();
      const from = new Date();
      from.setDate(from.getDate() - days);
      const fromStr = formatDateForInput(from);
      const toStr = formatDateForInput(to);
      setFilters((f) => ({ ...f, date_from: fromStr, date_to: toStr }));
      setCustomDateFrom(fromStr);
      setCustomDateTo(toStr);
    }
  };

  const applyRunIdSearch = () => {
    const v = runIdSearch.trim() || undefined;
    setFilters((f) => ({ ...f, run_id: v, camera_id: v ? f.camera_id : undefined }));
  };

  const applyMinAvgCount = () => {
    const v = minAvgCount === "" ? undefined : Number(minAvgCount);
    setFilters((f) => ({ ...f, min_avg_count: v }));
  };

  const applyCustomDates = () => {
    const from = customDateFrom || undefined;
    const to = customDateTo || undefined;
    if (from || to) setDatePreset(-1);
    setFilters((f) => ({ ...f, date_from: from, date_to: to }));
  };

  const clearFilters = () => {
    setFilters({});
    setDatePreset(0);
    setRunIdSearch("");
    setMinAvgCount("");
    setCustomDateFrom("");
    setCustomDateTo("");
  };

  const hasActiveFilters =
    !!filters.site_id ||
    !!filters.camera_id ||
    !!filters.date_from ||
    !!filters.run_id ||
    filters.min_avg_count != null;

  if (loading && !data) {
    return (
      <div className="h-[60vh] rounded-xl border border-slate-800 bg-slate-900/50 flex items-center justify-center">
        <p className="text-slate-400">Cargando datos del mapa...</p>
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="h-[60vh] rounded-xl border border-slate-800 bg-slate-900/50 flex flex-col items-center justify-center gap-4">
        <p className="text-red-400">{error}</p>
        <p className="text-sm text-slate-500 max-w-md text-center">
          Asegúrate de que la API esté corriendo (puerto 8000) y que hayas ejecutado la migración
          <code className="block mt-2 bg-slate-800 px-2 py-1 rounded text-xs">
            supabase_migration_sites_cameras.sql
          </code>
          en Supabase.
        </p>
        <button
          onClick={load}
          className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm"
        >
          Reintentar
        </button>
      </div>
    );
  }

  if (!data || (data.map_points.length === 0 && data.cameras.length === 0)) {
    return (
      <div className="h-[60vh] rounded-xl border border-slate-800 bg-slate-900/50 flex flex-col items-center justify-center gap-4">
        <p className="text-slate-400">No hay datos para mostrar en el mapa.</p>
        <p className="text-sm text-slate-500 max-w-lg text-center">
          {filters.run_id ? (
            <>No se encontró el run <code className="bg-slate-800 px-1 rounded">{filters.run_id}</code>. Prueba otro ID o limpia los filtros.</>
          ) : (
            <>
              Procesa videos con <code className="bg-slate-800 px-1 rounded">--site-id site-demo
              --camera-id camera-demo --camera-lat 25.1972 --camera-lng 55.2744</code> y súbelos a
              Supabase. Los runs sin coordenadas aparecerán en la ubicación demo.
            </>
          )}
        </p>
        <button
          onClick={clearFilters}
          className="px-4 py-2 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-200 text-sm"
        >
          Limpiar filtros
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Filtros básicos */}
      <div className="flex flex-wrap items-center gap-3 p-4 rounded-xl border border-slate-800 bg-slate-900/50">
        <div className="flex items-center gap-2 text-slate-400">
          <Filter className="h-4 w-4" />
          <span className="text-sm font-medium">Filtros</span>
        </div>
        <div className="h-6 w-px bg-slate-700" />
        <select
          className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-sm text-slate-200 focus:border-blue-500 focus:outline-none"
          value={filters.site_id ?? ""}
          onChange={(e) =>
            setFilters((f) => ({
              ...f,
              site_id: e.target.value || undefined,
              camera_id: undefined,
            }))
          }
        >
          <option value="">Todos los sitios</option>
          {data?.sites.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
        <select
          className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-sm text-slate-200 focus:border-blue-500 focus:outline-none"
          value={filters.camera_id ?? ""}
          onChange={(e) =>
            setFilters((f) => ({ ...f, camera_id: e.target.value || undefined }))
          }
        >
          <option value="">Todas las cámaras</option>
          {(filters.site_id ? camerasForSite : data?.cameras ?? []).map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <div className="h-6 w-px bg-slate-700" />
        <div className="flex items-center gap-2">
          <Calendar className="h-4 w-4 text-slate-500" />
          {DATE_PRESETS.map((p) => (
            <button
              key={p.days}
              onClick={() => applyDatePreset(p.days)}
              className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                datePreset === p.days
                  ? "bg-blue-500/30 text-blue-300"
                  : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
        {hasActiveFilters && (
          <>
            <div className="h-6 w-px bg-slate-700" />
            <button
              onClick={clearFilters}
              className="text-xs text-slate-500 hover:text-slate-300"
            >
              Limpiar
            </button>
          </>
        )}
        <button
          onClick={() => setAdvancedOpen((o) => !o)}
          className="ml-auto flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-300"
        >
          {advancedOpen ? (
            <ChevronUp className="h-4 w-4" />
          ) : (
            <ChevronDown className="h-4 w-4" />
          )}
          Filtros avanzados
        </button>
      </div>

      {/* Filtros avanzados */}
      {advancedOpen && (
        <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/30 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs text-slate-500 mb-1.5">
                Buscar por Run ID
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={runIdSearch}
                  onChange={(e) => setRunIdSearch(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && applyRunIdSearch()}
                  placeholder="Ej: run-abc123"
                  className="flex-1 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-sm text-slate-200 placeholder-slate-500 focus:border-blue-500 focus:outline-none"
                />
                <button
                  onClick={applyRunIdSearch}
                  className="rounded-lg bg-blue-600 hover:bg-blue-500 px-3 py-1.5 text-sm text-white"
                >
                  <Search className="h-4 w-4" />
                </button>
              </div>
            </div>
            <div>
              <label className="block text-xs text-slate-500 mb-1.5">
                Congestión mínima (promedio)
              </label>
              <div className="flex gap-2">
                <input
                  type="number"
                  min={0}
                  step={1}
                  value={minAvgCount}
                  onChange={(e) =>
                    setMinAvgCount(e.target.value === "" ? "" : Number(e.target.value))
                  }
                  onKeyDown={(e) => e.key === "Enter" && applyMinAvgCount()}
                  placeholder="0 = todos"
                  className="flex-1 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-sm text-slate-200 placeholder-slate-500 focus:border-blue-500 focus:outline-none"
                />
                <button
                  onClick={applyMinAvgCount}
                  className="rounded-lg bg-slate-700 hover:bg-slate-600 px-3 py-1.5 text-sm text-slate-200"
                >
                  Aplicar
                </button>
              </div>
            </div>
            <div>
              <label className="block text-xs text-slate-500 mb-1.5">
                Fecha desde
              </label>
              <input
                type="date"
                value={customDateFrom}
                onChange={(e) => setCustomDateFrom(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-sm text-slate-200 focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-500 mb-1.5">
                Fecha hasta
              </label>
              <div className="flex gap-2">
                <input
                  type="date"
                  value={customDateTo}
                  onChange={(e) => setCustomDateTo(e.target.value)}
                  className="flex-1 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-sm text-slate-200 focus:border-blue-500 focus:outline-none"
                />
                <button
                  onClick={applyCustomDates}
                  className="rounded-lg bg-slate-700 hover:bg-slate-600 px-3 py-1.5 text-sm text-slate-200 shrink-0"
                >
                  Aplicar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4 text-sm text-slate-500">
          <span>{data.map_points.length} puntos de congestión</span>
          <span>·</span>
          <span>{data.cameras.length} cámaras</span>
        </div>
        <div className="flex rounded-lg border border-slate-700 overflow-hidden">
          <button
            onClick={() => setViewMode("2d")}
            className={`flex items-center gap-2 px-4 py-2 text-sm font-medium transition ${
              viewMode === "2d"
                ? "bg-blue-500/30 text-blue-300"
                : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
            }`}
          >
            <Map className="h-4 w-4" />
            2D
          </button>
          <button
            onClick={() => setViewMode("3d")}
            className={`flex items-center gap-2 px-4 py-2 text-sm font-medium transition ${
              viewMode === "3d"
                ? "bg-blue-500/30 text-blue-300"
                : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
            }`}
          >
            <Box className="h-4 w-4" />
            3D
          </button>
        </div>
      </div>
      <div className="h-[65vh]">
        {viewMode === "2d" ? (
          <LoadableMap2D data={data} />
        ) : mapboxToken === null ? (
          <div className="h-full rounded-xl border border-slate-800 bg-slate-900/50 flex items-center justify-center">
            <p className="text-slate-400">Cargando vista 3D...</p>
          </div>
        ) : (
          <LoadableMap3D data={data} mapboxToken={mapboxToken} />
        )}
      </div>
    </div>
  );
}

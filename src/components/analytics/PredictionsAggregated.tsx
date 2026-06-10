"use client";

import Link from "next/link";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import type { PredictionsByCamera, PredictionsBySite } from "@/lib/api";

interface PredictionsAggregatedProps {
  byCamera: PredictionsByCamera[];
  bySite: PredictionsBySite[];
  onCameraClick?: (cameraId: string) => void;
  onSiteClick?: (siteId: string) => void;
}

export function PredictionsAggregated({
  byCamera,
  bySite,
  onCameraClick,
  onSiteClick,
}: PredictionsAggregatedProps) {
  const cameraChartData = byCamera.slice(0, 8).map((c) => ({
    id: c.camera_id,
    name: c.camera_name.length > 12 ? `${c.camera_name.slice(0, 12)}…` : c.camera_name,
    total_avg: c.total_pred_avg ?? 0,
    car_avg: c.car_pred_avg ?? 0,
    person_avg: c.person_pred_avg ?? 0,
    truck_avg: c.truck_pred_avg ?? 0,
    bus_avg: c.bus_pred_avg ?? 0,
  }));

  const siteChartData = bySite.slice(0, 8).map((s) => ({
    id: s.site_id,
    name: s.site_name.length > 12 ? `${s.site_name.slice(0, 12)}…` : s.site_name,
    total_avg: s.total_pred_avg ?? 0,
    runs: s.runs_with_predictions,
  }));

  if (byCamera.length === 0 && bySite.length === 0) {
    return (
      <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5">
        <h3 className="text-sm font-medium text-slate-300 mb-4">
          Predicciones agregadas por cámara/sitio
        </h3>
        <p className="text-slate-500 text-sm py-8 text-center">
          Sin predicciones aún. Ejecuta el tracker con predicciones ML.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Por cámara */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5">
        <h3 className="text-sm font-medium text-slate-300 mb-4">
          Predicciones ML por cámara
        </h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={cameraChartData} layout="vertical" margin={{ left: 60 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis type="number" stroke="#64748b" fontSize={10} />
              <YAxis
                dataKey="name"
                type="category"
                stroke="#64748b"
                fontSize={10}
                width={55}
                tickFormatter={(v) => (v.length > 10 ? v.slice(0, 10) + "…" : v)}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#1e293b",
                  border: "1px solid #334155",
                  borderRadius: "8px",
                  fontSize: "12px",
                }}
                formatter={(value: number, name: string) => [
                  value.toFixed(1),
                  name === "total_avg" ? "Total pred (avg)" : name.replace("_avg", ""),
                ]}
                labelFormatter={(label, payload) =>
                  payload?.[0]?.payload
                    ? `${(payload[0].payload as { name: string }).name} · ${(payload[0].payload as { id: string }).id}`
                    : label
                }
              />
              <Legend />
              <Bar
                dataKey="total_avg"
                name="Total pred"
                fill="#3b82f6"
                radius={[0, 4, 4, 0]}
                cursor={onCameraClick ? "pointer" : "default"}
                onClick={onCameraClick ? (data: { id?: string }) => data?.id && onCameraClick(data.id) : undefined}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
        {onCameraClick && (
          <p className="text-xs text-slate-500 mt-2">
            Haz clic en una barra para filtrar runs por cámara
          </p>
        )}
      </div>

      {/* Por sitio */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5">
        <h3 className="text-sm font-medium text-slate-300 mb-4">
          Predicciones ML por sitio
        </h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={siteChartData} layout="vertical" margin={{ left: 60 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis type="number" stroke="#64748b" fontSize={10} />
              <YAxis
                dataKey="name"
                type="category"
                stroke="#64748b"
                fontSize={10}
                width={55}
                tickFormatter={(v) => (v.length > 10 ? v.slice(0, 10) + "…" : v)}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#1e293b",
                  border: "1px solid #334155",
                  borderRadius: "8px",
                }}
                formatter={(value: number, name: string) => [
                  value,
                  name === "runs" ? "Runs con pred" : "Total pred (avg)",
                ]}
              />
              <Bar
                dataKey="total_avg"
                name="Total pred (avg)"
                fill="#10b981"
                radius={[0, 4, 4, 0]}
                cursor={onSiteClick ? "pointer" : "default"}
                onClick={onSiteClick ? (data: { id?: string }) => data?.id && onSiteClick(data.id) : undefined}
              />
              <Bar
                dataKey="runs"
                name="Runs"
                fill="#64748b"
                radius={[0, 4, 4, 0]}
                cursor={onSiteClick ? "pointer" : "default"}
                onClick={onSiteClick ? (data: { id?: string }) => data?.id && onSiteClick(data.id) : undefined}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
        {onSiteClick && (
          <p className="text-xs text-slate-500 mt-2">
            Haz clic en una barra para filtrar runs por sitio
          </p>
        )}
      </div>
    </div>
  );
}

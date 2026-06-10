"use client";

import ReactECharts from "echarts-for-react";
import type { Run } from "@/lib/api";

interface Props {
  runs: Run[];
}

export function RunsTimelineByCamera({ runs }: Props) {
  if (runs.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center text-[var(--text-muted)] text-sm">
        Sin runs para mostrar en el timeline
      </div>
    );
  }

  const cameras = Array.from(new Set(runs.map((r) => r.camera_name || r.site_name || r.id || "—").filter(Boolean))).slice(0, 12);
  const camToIdx: Record<string, number> = {};
  cameras.forEach((c, i) => { camToIdx[c] = i; });

  const scatterData = runs
    .filter((r) => r.created_at && ((r.camera_name || r.site_name || r.id)))
    .slice(0, 200)
    .map((r) => {
      const t = new Date(r.created_at!).getTime();
      const cam = r.camera_name || r.site_name || r.id || "—";
      const yIdx = camToIdx[cam] ?? 0;
      return {
        value: [t, yIdx],
        runId: r.id,
        camera: cam,
        created: r.created_at,
        duration: r.duration_sec ?? 60,
      };
    });

  if (scatterData.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center text-[var(--text-muted)] text-sm">
        Sin runs con timestamp y cámara para el timeline
      </div>
    );
  }

  const option = {
    backgroundColor: "transparent",
    grid: { left: 80, right: 24, top: 24, bottom: 48 },
    xAxis: {
      type: "time",
      axisLine: { lineStyle: { color: "#334155" } },
      axisLabel: { color: "#64748b" },
      splitLine: { show: false },
    },
    yAxis: {
      type: "category",
      data: cameras.length ? cameras : ["Runs"],
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: {
        color: "#64748b",
        fontSize: 10,
        formatter: (v: string) => (v.length > 14 ? v.slice(0, 12) + "…" : v),
      },
      splitLine: { lineStyle: { color: "#334155", opacity: 0.3 } },
    },
    series: [
      {
        type: "scatter",
        symbol: "roundRect",
        symbolSize: 10,
        data: scatterData.map((d) => ({ value: d.value, runId: d.runId, camera: d.camera, created: d.created, duration: d.duration })),
        itemStyle: { color: "#3b82f6", opacity: 0.85 },
      },
    ],
    tooltip: {
      trigger: "item",
      backgroundColor: "#1e293b",
      borderColor: "#334155",
      textStyle: { color: "#e2e8f0" },
      formatter: (params: { data?: { runId?: string; camera?: string; created?: string; duration?: number } }) => {
        const d = params.data;
        if (!d) return "";
        return `<strong>${d.runId ?? "—"}</strong><br/>Cámara: ${d.camera ?? "—"}<br/>Inicio: ${d.created ? new Date(d.created).toLocaleString("es") : "—"}<br/>Duración: ${d.duration ?? "—"}s`;
      },
    },
  };

  return (
    <div className="h-64">
      <ReactECharts option={option} style={{ height: "100%", width: "100%" }} opts={{ renderer: "canvas" }} />
    </div>
  );
}

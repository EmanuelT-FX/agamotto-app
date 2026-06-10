"use client";

import ReactECharts from "echarts-for-react";
import type { IntervalPoint } from "@/lib/api";

interface RunIntervalsHeatmapProps {
  intervals: IntervalPoint[];
}

export function RunIntervalsHeatmap({ intervals }: RunIntervalsHeatmapProps) {
  if (intervals.length === 0) return null;

  const maxVal = Math.max(
    ...intervals.map((i) => i.total_count_max ?? i.total_count_avg ?? 0),
    1
  );

  const heatmapData = intervals.map((inv, idx) => {
    const val = inv.total_count_avg ?? inv.total_count_max ?? 0;
    return [idx, 0, val];
  });

  const option = {
    backgroundColor: "transparent",
    tooltip: {
      position: "top" as const,
      backgroundColor: "#1e293b",
      borderColor: "#334155",
      borderWidth: 1,
      textStyle: { color: "#e2e8f0", fontSize: 12 },
      formatter: (params: { value?: [number, number, number]; data?: number[] }) => {
        const p = params as { value?: [number, number, number]; data?: number[] };
        const idx = p.value?.[0] ?? p.data?.[0] ?? 0;
        const v = p.value?.[2] ?? p.data?.[2];
        const inv = intervals[idx];
        const start = inv?.interval_start_sec ?? 0;
        const end = inv?.interval_end_sec ?? start + 1;
        return `Intervalo: ${start.toFixed(1)}s - ${end.toFixed(1)}s<br/>Promedio: ${v != null ? v.toFixed(1) : "—"}`;
      },
    },
    grid: { left: 60, right: 80, top: 24, bottom: 40 },
    xAxis: {
      type: "category" as const,
      data: intervals.map((i) => {
        const s = i.interval_start_sec ?? 0;
        const e = i.interval_end_sec ?? s + 1;
        return `${s.toFixed(0)}-${e.toFixed(0)}s`;
      }),
      splitArea: { show: false },
      axisLine: { lineStyle: { color: "#334155" } },
      axisLabel: {
        color: "#64748b",
        fontSize: 9,
        interval: 0,
        rotate: 45,
      },
    },
    yAxis: {
      type: "category" as const,
      data: ["Congestión"],
      splitArea: { show: false },
      axisLine: { show: false },
      axisLabel: { color: "#64748b", fontSize: 10 },
    },
    visualMap: {
      min: 0,
      max: maxVal,
      calculable: true,
      orient: "vertical",
      right: 8,
      top: "center",
      inRange: {
        color: ["#0f172a", "#1e40af", "#3b82f6", "#38bdf8", "#fbbf24"],
      },
      textStyle: { color: "#64748b", fontSize: 10 },
    },
    series: [
      {
        name: "Congestión",
        type: "heatmap",
        data: heatmapData,
        label: { show: false },
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowColor: "rgba(0, 0, 0, 0.5)",
          },
        },
      },
    ],
  };

  return (
    <ReactECharts
      option={option}
      style={{ height: 120, width: "100%" }}
      opts={{ renderer: "svg" }}
      notMerge
    />
  );
}

"use client";

import ReactECharts from "echarts-for-react";
import type { CountPoint } from "@/lib/api";

const CLASS_COLORS: Record<string, string> = {
  total_count: "#3b82f6",
  person_count: "#8b5cf6",
  car_count: "#f59e0b",
  motorcycle_count: "#ef4444",
  bus_count: "#10b981",
  truck_count: "#6366f1",
};

const CLASS_NAMES: Record<string, string> = {
  total_count: "Total",
  person_count: "Personas",
  car_count: "Coches",
  motorcycle_count: "Motos",
  bus_count: "Autobuses",
  truck_count: "Camiones",
};

interface RunCountsChartProps {
  counts: CountPoint[];
  categories?: string[];
}

export function RunCountsChart({ counts, categories }: RunCountsChartProps) {
  const keys = categories ?? ["total_count", "person_count", "car_count", "bus_count", "truck_count"];
  const availableKeys = keys.filter((k) =>
    counts.some((d) => (d as unknown as Record<string, number>)[k] != null)
  );

  const xData = counts.map((c) => c.time_sec.toFixed(1));
  const series = availableKeys.map((key) => ({
    name: CLASS_NAMES[key] ?? key.replace("_count", ""),
    type: "line" as const,
    smooth: true,
    symbol: "none",
    areaStyle: {
      opacity: 0.25,
      color: CLASS_COLORS[key] ?? "#3b82f6",
    },
    lineStyle: { width: 2, color: CLASS_COLORS[key] ?? "#3b82f6" },
    data: counts.map((c) => (c as unknown as Record<string, number>)[key] ?? null),
  }));

  const option = {
    backgroundColor: "transparent",
    tooltip: {
      trigger: "axis" as const,
      backgroundColor: "#1e293b",
      borderColor: "#334155",
      borderWidth: 1,
      textStyle: { color: "#e2e8f0", fontSize: 12 },
      formatter: (params: Array<{ seriesName?: string; value?: number; axisValue?: string }>) => {
        const p = params ?? [];
        const time = p[0]?.axisValue ?? "";
        const lines = p.map((item) => `${item.seriesName ?? ""}: ${item.value != null ? item.value.toFixed(1) : "—"}`);
        return `Tiempo: ${time}s<br/>${lines.join("<br/>")}`;
      },
    },
    legend: {
      data: availableKeys.map((k) => CLASS_NAMES[k] ?? k),
      bottom: 0,
      textStyle: { color: "#94a3b8", fontSize: 11 },
      itemWidth: 14,
      itemHeight: 10,
    },
    grid: { left: 48, right: 24, top: 16, bottom: 48 },
    xAxis: {
      type: "category" as const,
      data: xData,
      axisLine: { lineStyle: { color: "#334155" } },
      axisLabel: { color: "#64748b", fontSize: 10 },
      splitLine: { show: false },
      name: "Tiempo (s)",
      nameLocation: "middle",
      nameGap: 28,
      nameTextStyle: { color: "#64748b" },
    },
    yAxis: {
      type: "value" as const,
      name: "Conteo",
      nameTextStyle: { color: "#64748b" },
      axisLine: { show: false },
      axisLabel: { color: "#64748b", fontSize: 10 },
      splitLine: { lineStyle: { color: "#334155", type: "dashed" } },
    },
    dataZoom: [
      { type: "inside", start: 0, end: 100 },
      { type: "slider", start: 0, end: 100, height: 20, bottom: 8 },
    ],
    series,
  };

  return (
    <ReactECharts
      option={option}
      style={{ height: 280, width: "100%" }}
      opts={{ renderer: "svg" }}
      notMerge
    />
  );
}

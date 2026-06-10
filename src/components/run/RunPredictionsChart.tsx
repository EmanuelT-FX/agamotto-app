"use client";

import ReactECharts from "echarts-for-react";

const CLASS_COLORS: Record<string, string> = {
  person: "#8b5cf6",
  car: "#f59e0b",
  motorcycle: "#ef4444",
  bus: "#10b981",
  truck: "#6366f1",
};

interface RunPredictionsChartProps {
  data: Array<Record<string, number | undefined> & { time_sec?: number }>;
  classes?: readonly string[];
}

export function RunPredictionsChart({ data, classes = ["car", "person", "bus", "truck", "motorcycle"] }: RunPredictionsChartProps) {
  const xData = data.map((d) => (d.time_sec ?? 0).toFixed(1));

  interface SeriesItem {
    name: string;
    type: "line";
    smooth?: boolean;
    symbol?: string;
    lineStyle?: { width?: number; color?: string; type?: string };
    data: (number | null)[];
  }
  const series: SeriesItem[] = [];

  for (const cls of classes) {
    const countKey = `${cls}_count`;
    const predKey = `${cls}_pred`;
    const hasCount = data.some((d) => d[countKey] != null);
    const hasPred = data.some((d) => d[predKey] != null);
    const color = CLASS_COLORS[cls] ?? "#3b82f6";

    if (hasCount) {
      series.push({
        name: `${cls} (real)`,
        type: "line",
        smooth: true,
        symbol: "none",
        lineStyle: { width: 2.5, color },
        data: data.map((d) => d[countKey] ?? null),
      });
    }
    if (hasPred) {
      series.push({
        name: `${cls} (pred)`,
        type: "line",
        smooth: true,
        symbol: "none",
        lineStyle: { width: 1.5, color, type: "dashed" },
        data: data.map((d) => d[predKey] ?? null),
      });
    }
  }

  const option = {
    backgroundColor: "transparent",
    tooltip: {
      trigger: "axis" as const,
      backgroundColor: "#1e293b",
      borderColor: "#334155",
      borderWidth: 1,
      textStyle: { color: "#e2e8f0", fontSize: 12 },
    },
    legend: {
      data: series.map((s) => s.name),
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

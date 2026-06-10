"use client";

import ReactECharts from "echarts-for-react";

const BAR_COLORS = { Promedio: "#3b82f6", Máximo: "#10b981" };

interface RunKpisBarChartProps {
  data: Array<{ class: string; avg: number; max: number }>;
}

export function RunKpisBarChart({ data }: RunKpisBarChartProps) {
  const chartData = data.map((d) => ({
    clase: d.class === "total" ? "Total" : d.class.charAt(0).toUpperCase() + d.class.slice(1),
    Promedio: d.avg,
    Máximo: d.max,
  }));

  const classes = chartData.map((d) => d.clase);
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
      data: ["Promedio", "Máximo"],
      top: 0,
      right: 0,
      textStyle: { color: "#e2e8f0", fontSize: 11 },
      itemWidth: 14,
      itemHeight: 10,
    },
    grid: { left: 72, right: 24, top: 32, bottom: 32 },
    xAxis: {
      type: "category" as const,
      data: classes,
      axisLine: { lineStyle: { color: "#64748b" } },
      axisLabel: { color: "#e2e8f0", fontSize: 11 },
      axisTick: { lineStyle: { color: "#64748b" } },
    },
    yAxis: {
      type: "value" as const,
      axisLine: { show: false },
      axisLabel: { color: "#e2e8f0", fontSize: 10 },
      splitLine: { lineStyle: { color: "#334155", type: "dashed" } },
    },
    series: [
      { name: "Promedio", type: "bar", data: chartData.map((d) => d.Promedio), itemStyle: { color: BAR_COLORS.Promedio } },
      { name: "Máximo", type: "bar", data: chartData.map((d) => d.Máximo), itemStyle: { color: BAR_COLORS.Máximo } },
    ],
  };

  return (
    <ReactECharts
      option={option}
      style={{ height: 260, width: "100%" }}
      opts={{ renderer: "svg" }}
      notMerge
    />
  );
}

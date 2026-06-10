"use client";

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts";

const CLASS_COLORS: Record<string, string> = {
  person: "#8b5cf6",
  car: "#f59e0b",
  motorcycle: "#ef4444",
  bus: "#10b981",
  truck: "#6366f1",
};

const CLASS_LABELS: Record<string, string> = {
  person: "Personas",
  car: "Coches",
  motorcycle: "Motos",
  bus: "Autobuses",
  truck: "Camiones",
};

interface DataPoint {
  name: string;
  value: number;
  class: string;
}

interface DistributionDonutProps {
  data: DataPoint[];
  title: string;
  total?: string | number;
  emptyMessage?: string;
}

export function DistributionDonut({
  data,
  title,
  total,
  emptyMessage = "Sin datos",
}: DistributionDonutProps) {
  const filtered = data.filter((d) => d.value > 0);
  const chartData = filtered.map((d) => ({
    ...d,
    name: CLASS_LABELS[d.class] ?? d.class,
  }));

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-medium text-slate-300">{title}</h3>
        {total != null && (
          <span className="text-sm font-semibold text-slate-200">{total}</span>
        )}
      </div>
      <div className="h-56">
        {chartData.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={70}
                paddingAngle={2}
                dataKey="value"
              >
                {chartData.map((entry, i) => (
                  <Cell key={entry.class} fill={CLASS_COLORS[entry.class] ?? "#64748b"} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: "#1e293b",
                  border: "1px solid #334155",
                  borderRadius: "8px",
                  padding: "8px 12px",
                }}
                formatter={(value: number) => [value.toFixed(1), "Promedio"]}
                labelFormatter={(label) => label}
              />
              <Legend
                formatter={(value, entry) => (
                  <span className="text-slate-400 text-xs">{value}</span>
                )}
              />
            </PieChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-full flex items-center justify-center text-slate-500 text-sm">
            {emptyMessage}
          </div>
        )}
      </div>
    </div>
  );
}

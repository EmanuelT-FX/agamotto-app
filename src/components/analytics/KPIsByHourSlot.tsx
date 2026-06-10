"use client";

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
import type { KpisByHourSlot } from "@/lib/api";

const SLOT_LABELS: Record<string, string> = {
  madrugada: "Early morning (0-6h)",
  mañana: "Morning (6-12h)",
  tarde: "Afternoon (12-18h)",
  noche: "Night (18-24h)",
};

interface Props {
  data: KpisByHourSlot[];
  siteId?: string | null;
  cameraId?: string | null;
}

export function KPIsByHourSlotChart({ data, siteId, cameraId }: Props) {
  const aggregated = (() => {
    const bySlot: Record<string, { runs: number; avgSum: number; max: number }> = {};
    data.forEach((r) => {
      const slot = (r.hour_slot || "mañana").toLowerCase();
      if (!bySlot[slot]) bySlot[slot] = { runs: 0, avgSum: 0, max: 0 };
      const runs = r.runs ?? 0;
      bySlot[slot].runs += runs;
      bySlot[slot].avgSum += (r.avg_total_count ?? 0) * runs;
      bySlot[slot].max = Math.max(bySlot[slot].max, r.max_total_count ?? 0);
    });
    return ["madrugada", "mañana", "tarde", "noche"].map((slot) => {
      const v = bySlot[slot];
      return {
        slot: SLOT_LABELS[slot] ?? slot,
        runs: v?.runs ?? 0,
        avg: v?.runs ? Math.round((v.avgSum / v.runs) * 10) / 10 : 0,
        max: v?.max ?? 0,
      };
    });
  })();

  if (aggregated.every((a) => a.runs === 0)) {
    return (
      <div className="h-64 flex items-center justify-center text-[var(--text-muted)] text-sm">
        No data by time slot
      </div>
    );
  }

  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={aggregated}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" />
          <XAxis dataKey="slot" stroke="var(--text-tertiary)" fontSize={10} />
          <YAxis stroke="var(--text-tertiary)" fontSize={10} />
          <Tooltip
            contentStyle={{
              backgroundColor: "var(--tooltip-bg)",
              border: "1px solid var(--tooltip-border)",
              borderRadius: "var(--radius-md)",
            }}
          />
          <Legend />
          <Bar dataKey="runs" name="Runs" fill="var(--accent-blue)" radius={[4, 4, 0, 0]} />
          <Bar dataKey="avg" name="Avg congestion" fill="var(--accent-emerald)" radius={[4, 4, 0, 0]} />
          <Bar dataKey="max" name="Max congestion" fill="var(--accent-amber)" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

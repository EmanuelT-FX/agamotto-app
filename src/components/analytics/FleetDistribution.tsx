"use client";

import { Truck, Car, Bus } from "lucide-react";

interface Item {
  id: string;
  label: string;
  count: number;
  pct: number;
  icon?: "truck" | "car" | "bus" | "default";
}

interface FleetDistributionProps {
  title: string;
  items: Item[];
  maxItems?: number;
  emptyMessage?: string;
}

const ICONS = { truck: Truck, car: Car, bus: Bus, default: Truck };

export function FleetDistribution({
  title,
  items,
  maxItems = 6,
  emptyMessage = "Sin datos",
}: FleetDistributionProps) {
  const display = items.slice(0, maxItems);
  const maxPct = Math.max(...display.map((i) => i.pct), 1);

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5">
      <h3 className="text-sm font-medium text-slate-300 mb-4">{title}</h3>
      {display.length > 0 ? (
        <div className="space-y-4">
          {display.map((item) => {
            const Icon = ICONS[item.icon ?? "default"];
            return (
              <div key={item.id}>
                <div className="flex items-center justify-between text-sm mb-1.5">
                  <div className="flex items-center gap-2 text-slate-300">
                    <Icon className="h-4 w-4 text-slate-500" />
                    <span className="truncate max-w-[140px]">{item.label}</span>
                  </div>
                  <span className="text-slate-500 shrink-0">
                    {item.count} runs · {item.pct}%
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-blue-500/70 transition-all duration-500"
                    style={{ width: `${(item.pct / maxPct) * 100}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <p className="text-slate-500 text-sm py-8 text-center">{emptyMessage}</p>
      )}
    </div>
  );
}

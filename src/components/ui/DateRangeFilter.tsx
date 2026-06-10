"use client";

import { format, subDays } from "date-fns";
import { Calendar, Download } from "lucide-react";

export type DatePreset = "7d" | "30d" | "90d";

interface DateRangeFilterProps {
  preset: DatePreset;
  onPresetChange: (preset: DatePreset) => void;
  showExport?: boolean;
  onExport?: () => void;
}

const PRESETS: { id: DatePreset; label: string; days: number }[] = [
  { id: "7d", label: "7 días", days: 7 },
  { id: "30d", label: "30 días", days: 30 },
  { id: "90d", label: "90 días", days: 90 },
];

export function DateRangeFilter({
  preset,
  onPresetChange,
  showExport,
  onExport,
}: DateRangeFilterProps) {
  const today = new Date();
  const days = PRESETS.find((p) => p.id === preset)?.days ?? 30;
  const from = subDays(today, days);
  const to = today;
  const label = `${format(from, "d MMM")} – ${format(to, "d MMM")}`;

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="flex items-center gap-2 rounded-lg border border-[var(--border-default)] bg-[var(--bg-elevated)] px-3 py-2">
        <Calendar className="h-4 w-4 text-[var(--text-tertiary)]" />
        <span className="text-sm text-[var(--text-secondary)]">{label}</span>
      </div>
      <div className="flex rounded-lg border border-[var(--border-default)] overflow-hidden">
        {PRESETS.map((p) => (
          <button
            key={p.id}
            onClick={() => onPresetChange(p.id)}
            className={`px-3 py-1.5 text-xs font-medium transition ${
              preset === p.id
                ? "bg-[var(--accent-primary-muted)] text-[var(--accent-primary)]"
                : "text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>
      {showExport && onExport && (
        <button
          onClick={onExport}
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[var(--border-default)] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:border-[var(--border-muted)] text-xs font-medium transition"
        >
          <Download className="h-3.5 w-3.5" />
          Exportar
        </button>
      )}
    </div>
  );
}

"use client";

import Link from "next/link";
import { AlertTriangle, ChevronRight } from "lucide-react";

interface AlertBannerProps {
  count: number;
  label?: string;
  runIds?: string[];
  variant?: "warning" | "info";
}

export function AlertBanner({
  count,
  label = "runs anómalos detectados",
  runIds = [],
  variant = "warning",
}: AlertBannerProps) {
  if (count === 0) return null;

  const isWarning = variant === "warning";
  const bg = isWarning ? "bg-amber-500/10 border-amber-500/30" : "bg-blue-500/10 border-blue-500/30";
  const text = isWarning ? "text-amber-400" : "text-blue-400";
  const iconColor = isWarning ? "text-amber-400" : "text-blue-400";

  return (
    <div className={`rounded-xl border ${bg} p-4`}>
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg ${isWarning ? "bg-amber-500/20" : "bg-blue-500/20"}`}>
            <AlertTriangle className={`h-5 w-5 ${iconColor}`} />
          </div>
          <div>
            <p className={`font-medium ${text}`}>
              {count} {label}
            </p>
            {runIds.length > 0 && (
              <p className="text-xs text-slate-500 mt-0.5">
                Runs: {runIds.slice(0, 3).join(", ")}
                {runIds.length > 3 && ` +${runIds.length - 3} más`}
              </p>
            )}
          </div>
        </div>
        {runIds.length > 0 && runIds[0] && (
          <Link
            href={`/runs/${runIds[0]}`}
            className="flex items-center gap-1 text-sm text-slate-400 hover:text-slate-200 transition"
          >
            Ver detalle
            <ChevronRight className="h-4 w-4" />
          </Link>
        )}
      </div>
    </div>
  );
}

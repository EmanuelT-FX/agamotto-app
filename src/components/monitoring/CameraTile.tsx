"use client";

import { VideoOff } from "lucide-react";
import type { CameraFeed } from "@/hooks/useMonitoringData";
import { congestionFromCount } from "./congestion";

interface CameraTileProps {
  feed: CameraFeed;
  selected: boolean;
  onSelect: (feed: CameraFeed) => void;
}

export function CameraTile({ feed, selected, onSelect }: CameraTileProps) {
  const { camera, latestRun } = feed;
  const videoUrl = latestRun?.asset_urls?.video_url;
  const congestion = congestionFromCount(latestRun?.avg_total_count);

  return (
    <button
      type="button"
      onClick={() => onSelect(feed)}
      className={`group relative aspect-video w-full overflow-hidden rounded-lg border bg-black text-left transition ${
        selected
          ? "border-[var(--accent-primary)] ring-2 ring-[var(--accent-primary)]/40"
          : "border-[var(--border-default)] hover:border-[var(--border-strong)]"
      }`}
    >
      {videoUrl ? (
        <video
          src={videoUrl}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          className="h-full w-full object-cover"
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-slate-900/60 text-slate-600">
          <VideoOff className="h-7 w-7" />
          <span className="text-[10px] uppercase tracking-wider">No signal</span>
        </div>
      )}

      {/* Capa superior: nombre + estado */}
      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between gap-2 bg-gradient-to-b from-black/70 to-transparent p-2">
        <span className="truncate text-[11px] font-medium text-white/90">{camera.name}</span>
        {videoUrl ? (
          <span className="flex shrink-0 items-center gap-1 rounded bg-black/40 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-red-400">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-red-500" />
            Live
          </span>
        ) : (
          <span className="shrink-0 rounded bg-black/40 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-slate-500">
            Offline
          </span>
        )}
      </div>

      {/* Capa inferior: congestión */}
      {videoUrl && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 bg-gradient-to-t from-black/70 to-transparent p-2">
          <span className={`rounded px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide ${congestion.bg} ${congestion.text}`}>
            {congestion.label}
          </span>
          <span className="text-[10px] font-mono text-white/80">
            {Math.round(latestRun?.avg_total_count ?? 0)} avg
          </span>
        </div>
      )}
    </button>
  );
}

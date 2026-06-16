"use client";

import { useState } from "react";
import { Cctv } from "lucide-react";
import { useMonitoringData, type CameraFeed } from "@/hooks/useMonitoringData";
import { CameraWall } from "@/components/monitoring/CameraWall";
import { CameraDetailPanel } from "@/components/monitoring/CameraDetailPanel";

export default function MonitoringPage() {
  const { feeds, onlineCount, loading, dataUpdatedAt } = useMonitoringData();
  const [selected, setSelected] = useState<CameraFeed | null>(null);

  return (
    <div className="p-6">
      <header className="mb-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--accent-primary-muted)]">
            <Cctv className="h-5 w-5 text-[var(--accent-primary)]" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-[var(--text-primary)]">Monitoring Center</h1>
            <p className="text-xs text-[var(--text-muted)]">
              {onlineCount} of {feeds.length} cameras live
              {dataUpdatedAt
                ? ` · updated ${new Date(dataUpdatedAt).toLocaleTimeString()}`
                : ""}
            </p>
          </div>
        </div>
        <span className="flex items-center gap-2 rounded-full bg-[var(--bg-elevated)] px-3 py-1 text-xs text-[var(--text-muted)]">
          <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
          Auto-refresh
        </span>
      </header>

      {loading ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {Array.from({ length: 10 }).map((_, i) => (
            <div key={i} className="aspect-video animate-pulse rounded-lg bg-[var(--bg-elevated)]" />
          ))}
        </div>
      ) : (
        <CameraWall
          feeds={feeds}
          selectedId={selected?.camera.id ?? null}
          onSelect={setSelected}
        />
      )}

      {selected && (
        <CameraDetailPanel
          camera={selected.camera}
          run={selected.latestRun}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  );
}

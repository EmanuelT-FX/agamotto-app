"use client";

import type { CameraFeed } from "@/hooks/useMonitoringData";
import { CameraTile } from "./CameraTile";

interface CameraWallProps {
  feeds: CameraFeed[];
  selectedId: string | null;
  onSelect: (feed: CameraFeed) => void;
}

export function CameraWall({ feeds, selectedId, onSelect }: CameraWallProps) {
  if (!feeds.length) {
    return (
      <div className="rounded-lg border border-dashed border-[var(--border-default)] p-12 text-center text-sm text-[var(--text-muted)]">
        No cameras registered yet. Add cameras in Settings to populate the wall.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
      {feeds.map((feed) => (
        <CameraTile
          key={feed.camera.id}
          feed={feed}
          selected={selectedId === feed.camera.id}
          onSelect={onSelect}
        />
      ))}
    </div>
  );
}

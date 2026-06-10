"use client";

import { Suspense } from "react";
import { Header } from "@/components/Header";
import { MapView } from "@/components/MapView";

export default function MapPage() {
  return (
    <>
      <Header title="Map" subtitle="Congestion by zone with heatmaps" />
      <div className="p-6">
        <Suspense fallback={<div className="h-[60vh] rounded-xl border border-slate-800 bg-slate-900/50 flex items-center justify-center"><p className="text-slate-400">Loading map...</p></div>}>
          <MapView />
        </Suspense>
      </div>
    </>
  );
}

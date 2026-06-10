"use client";

export function Skeleton({ className = "", style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <div
      className={`animate-pulse rounded-lg bg-slate-700/50 ${className}`}
      style={style}
      aria-hidden
    />
  );
}

export function SkeletonCard() {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5">
      <Skeleton className="h-4 w-24 mb-3" />
      <Skeleton className="h-8 w-16" />
      <div className="mt-3 flex justify-end">
        <Skeleton className="h-10 w-10 rounded-lg" />
      </div>
    </div>
  );
}

export function SkeletonChart({ height = 192 }: { height?: number }) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5">
      <Skeleton className="h-4 w-40 mb-4" />
      <Skeleton className="w-full rounded-lg" style={{ height }} />
      <div className="mt-4 flex gap-4">
        <Skeleton className="h-3 flex-1" />
        <Skeleton className="h-3 flex-1" />
        <Skeleton className="h-3 flex-1" />
      </div>
    </div>
  );
}

export function SkeletonRunRow({ noBorder }: { noBorder?: boolean } = {}) {
  return (
    <div className={`flex items-center gap-4 px-5 py-4 ${noBorder ? "" : "border-b border-slate-800 last:border-0"}`}>
      <Skeleton className="h-10 w-10 rounded-lg shrink-0" />
      <div className="flex-1 min-w-0 space-y-2">
        <Skeleton className="h-4 w-36" />
        <Skeleton className="h-3 w-24" />
      </div>
      <Skeleton className="h-4 w-24 shrink-0" />
      <Skeleton className="h-4 w-12 shrink-0" />
      <Skeleton className="h-6 w-8 rounded shrink-0" />
    </div>
  );
}

export function SkeletonRunDetail() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-4 w-32" />
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-xl border border-slate-800 bg-slate-900/50 overflow-hidden">
          <div className="p-4 border-b border-slate-800">
            <Skeleton className="h-4 w-24" />
          </div>
          <Skeleton className="aspect-video w-full" />
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900/50 overflow-hidden">
          <div className="p-4 border-b border-slate-800">
            <Skeleton className="h-4 w-20" />
          </div>
          <Skeleton className="aspect-video w-full" />
        </div>
      </div>
      <SkeletonChart height={256} />
    </div>
  );
}

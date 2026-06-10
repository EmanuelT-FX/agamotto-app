import { Loader2 } from "lucide-react";

export default function DashboardLoading() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[50vh] gap-4">
      <Loader2 className="h-10 w-10 animate-spin text-[var(--accent-primary)]" />
      <p className="text-sm text-[var(--text-muted)]">Cargando...</p>
    </div>
  );
}

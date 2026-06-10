"use client";

import { useState } from "react";
import { X, FileDown, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import type { Run } from "@/lib/api";
import { postCompareRuns } from "@/lib/api";

interface CompareRunsModalProps {
  runs: Run[];
  onClose: () => void;
}

export function CompareRunsModal({ runs, onClose }: CompareRunsModalProps) {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggle = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else {
        if (next.size >= 10) return prev;
        next.add(id);
      }
      return next;
    });
  };

  const handleExport = async () => {
    const ids = Array.from(selected);
    if (ids.length < 2) {
      setError("Selecciona al menos 2 runs para comparar.");
      toast.error("Selecciona al menos 2 runs");
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const blob = await postCompareRuns(ids);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `comparativo-${ids.slice(0, 3).join("-")}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("PDF comparativo descargado");
      onClose();
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Error al generar el PDF";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-xl border border-slate-800 bg-slate-900 shadow-2xl">
        <div className="flex items-center justify-between p-4 border-b border-slate-800">
          <h3 className="text-lg font-semibold text-slate-200">Comparar runs</h3>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-slate-200 transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="p-4 space-y-4">
          <p className="text-sm text-slate-400">
            Selecciona 2-10 runs para generar un reporte PDF comparativo con gráficos superpuestos,
            heatmaps lado a lado y tabla de diferencias.
          </p>
          {error && (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-red-950/30 border border-red-500/30 text-red-400 text-sm">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {error}
            </div>
          )}
          <div className="max-h-64 overflow-y-auto space-y-2 border border-slate-800 rounded-lg p-3">
            {runs.slice(0, 50).map((r) => (
              <label
                key={r.id}
                className="flex items-center gap-3 py-2 px-3 rounded-lg hover:bg-slate-800/50 cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={selected.has(r.id)}
                  onChange={() => toggle(r.id)}
                  disabled={selected.size >= 10 && !selected.has(r.id)}
                  className="rounded border-slate-600 bg-slate-800 text-blue-500 focus:ring-blue-500"
                />
                <span className="text-sm text-slate-200 truncate flex-1">{r.id}</span>
                <span className="text-xs text-slate-500 shrink-0">
                  max: {r.max_total_count ?? "—"}
                </span>
              </label>
            ))}
          </div>
          <p className="text-xs text-slate-500">
            {selected.size} seleccionados (mín 2, máx 10)
          </p>
        </div>
        <div className="flex justify-end gap-2 p-4 border-t border-slate-800">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-slate-700 text-slate-300 hover:bg-slate-800 transition"
          >
            Cancelar
          </button>
          <button
            onClick={handleExport}
            disabled={selected.size < 2 || loading}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-500/20 text-blue-400 hover:bg-blue-500/30 disabled:opacity-50 disabled:cursor-not-allowed transition"
          >
            <FileDown className="h-4 w-4" />
            {loading ? "Generando…" : "Generar PDF comparativo"}
          </button>
        </div>
      </div>
    </div>
  );
}

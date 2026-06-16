/**
 * Mapea un conteo de vehículos a un nivel de congestión y su estilo visual.
 * Centralizado para que tiles y panel compartan los mismos umbrales/colores.
 */

export type CongestionLevel = "low" | "medium" | "high";

export interface CongestionStyle {
  level: CongestionLevel;
  label: string;
  /** Color para texto/acento (clase Tailwind). */
  text: string;
  /** Color para fondo/badge (clase Tailwind). */
  bg: string;
  /** Color para barras/bordes (valor hex, para estilos inline). */
  hex: string;
}

const STYLES: Record<CongestionLevel, CongestionStyle> = {
  low: { level: "low", label: "Light", text: "text-emerald-400", bg: "bg-emerald-500/15", hex: "#10b981" },
  medium: { level: "medium", label: "Moderate", text: "text-amber-400", bg: "bg-amber-500/15", hex: "#f59e0b" },
  high: { level: "high", label: "Heavy", text: "text-red-400", bg: "bg-red-500/15", hex: "#ef4444" },
};

/** Umbrales sobre el conteo medio de objetos por frame. */
export function congestionFromCount(avgCount: number | null | undefined): CongestionStyle {
  if (avgCount == null) return STYLES.low;
  if (avgCount >= 40) return STYLES.high;
  if (avgCount >= 15) return STYLES.medium;
  return STYLES.low;
}

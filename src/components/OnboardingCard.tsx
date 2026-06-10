"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Circle, Upload, X } from "lucide-react";

const STORAGE_KEY = "agamotto_onboarding_dismissed";

interface OnboardingCardProps {
  totalRuns: number;
  sitesCount: number;
  camerasCount: number;
  onDismiss?: () => void;
}

export function OnboardingCard({
  totalRuns,
  sitesCount,
  camerasCount,
  onDismiss,
}: OnboardingCardProps) {
  const [dismissed, setDismissed] = useState(() => {
    if (typeof window === "undefined") return false;
    return localStorage.getItem(STORAGE_KEY) === "true";
  });

  const hasSite = sitesCount > 0;
  const hasCamera = camerasCount > 0;
  const hasFirstRun = totalRuns > 0;

  // Solo mostrar si no ha subido su primer video y no han dismissado
  const show = !hasFirstRun && !dismissed;

  const handleDismiss = () => {
    setDismissed(true);
    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_KEY, "true");
    }
    onDismiss?.();
  };

  if (!show) return null;

  return (
    <div className="rounded-xl border border-[var(--accent-primary)]/40 bg-[var(--accent-primary-muted)]/30 p-6 relative">
      <button
        onClick={handleDismiss}
        className="absolute right-3 top-3 p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition"
        aria-label="Cerrar"
      >
        <X className="h-4 w-4" />
      </button>

      <div className="flex flex-col gap-4 max-w-xl">
        <div>
          <h3 className="text-lg font-semibold text-[var(--text-primary)]">
            Bienvenido a Agamotto
          </h3>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            Completa estos pasos para empezar a analizar tráfico con IA.
          </p>
        </div>

        <ol className="space-y-3">
          <li className="flex items-center gap-3">
            {hasSite ? (
              <CheckCircle2 className="h-5 w-5 text-[var(--accent-emerald)] shrink-0" />
            ) : (
              <Circle className="h-5 w-5 text-[var(--text-tertiary)] shrink-0" />
            )}
            <div>
              <span
                className={
                  hasSite
                    ? "text-[var(--text-secondary)] line-through"
                    : "text-[var(--text-primary)]"
                }
              >
                Sitio configurado
              </span>
              {!hasSite && (
                <p className="text-xs text-[var(--text-muted)] mt-0.5">
                  Ejecuta la migración <code className="bg-[var(--bg-muted)] px-1 rounded">supabase_migration_sitio_institucion.sql</code> en Supabase o crea un sitio manualmente.
                </p>
              )}
            </div>
          </li>

          <li className="flex items-center gap-3">
            {hasCamera ? (
              <CheckCircle2 className="h-5 w-5 text-[var(--accent-emerald)] shrink-0" />
            ) : (
              <Circle className="h-5 w-5 text-[var(--text-tertiary)] shrink-0" />
            )}
            <div>
              <span
                className={
                  hasCamera
                    ? "text-[var(--text-secondary)] line-through"
                    : "text-[var(--text-primary)]"
                }
              >
                Cámara configurada
              </span>
              {!hasCamera && (
                <p className="text-xs text-[var(--text-muted)] mt-0.5">
                  Incluida en la misma migración del sitio.
                </p>
              )}
            </div>
          </li>

          <li className="flex items-center gap-3">
            {hasFirstRun ? (
              <CheckCircle2 className="h-5 w-5 text-[var(--accent-emerald)] shrink-0" />
            ) : (
              <Circle className="h-5 w-5 text-[var(--text-tertiary)] shrink-0" />
            )}
            <div>
              <span
                className={
                  hasFirstRun
                    ? "text-[var(--text-secondary)] line-through"
                    : "text-[var(--text-primary)]"
                }
              >
                Sube tu primer video
              </span>
            </div>
          </li>
        </ol>

        <Link
          href="/upload"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[var(--accent-primary)] text-white font-medium hover:opacity-90 transition w-fit"
        >
          <Upload className="h-4 w-4" />
          Ir a Subir video
        </Link>
      </div>
    </div>
  );
}

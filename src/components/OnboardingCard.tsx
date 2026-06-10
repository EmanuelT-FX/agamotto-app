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

  // Only show until the user uploads their first video and hasn't dismissed it.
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
        aria-label="Close"
      >
        <X className="h-4 w-4" />
      </button>

      <div className="flex flex-col gap-4 max-w-xl">
        <div>
          <h3 className="text-lg font-semibold text-[var(--text-primary)]">
            Welcome to Agamotto
          </h3>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            Complete these steps to start analyzing traffic with AI.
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
                Site configured
              </span>
              {!hasSite && (
                <p className="text-xs text-[var(--text-muted)] mt-0.5">
                  Run the <code className="bg-[var(--bg-muted)] px-1 rounded">supabase_migration_sitio_institucion.sql</code> migration in Supabase or create a site manually.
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
                Camera configured
              </span>
              {!hasCamera && (
                <p className="text-xs text-[var(--text-muted)] mt-0.5">
                  Included in the same site migration.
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
                Upload your first video
              </span>
            </div>
          </li>
        </ol>

        <Link
          href="/upload"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[var(--accent-primary)] text-white font-medium hover:opacity-90 transition w-fit"
        >
          <Upload className="h-4 w-4" />
          Go to Upload
        </Link>
      </div>
    </div>
  );
}

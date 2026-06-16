"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { KeyRound, Loader2, CheckCircle2, XCircle } from "lucide-react";

export function ChangePasswordSection() {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(null);

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  const authDisabled = !url || !key;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setResult(null);
    if (password.length < 6) {
      setResult({ ok: false, message: "Password must be at least 6 characters." });
      return;
    }
    if (password !== confirm) {
      setResult({ ok: false, message: "Passwords don't match." });
      return;
    }
    setLoading(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      setResult({ ok: true, message: "Password updated successfully." });
      setPassword("");
      setConfirm("");
    } catch (err) {
      setResult({
        ok: false,
        message: err instanceof Error ? err.message : "Error updating password",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-elevated)] p-6">
      <h2 className="text-base font-semibold text-[var(--text-primary)] flex items-center gap-2 mb-4">
        <KeyRound className="h-5 w-5 text-[var(--accent-primary)]" />
        Change password
      </h2>

      {authDisabled ? (
        <p className="text-sm text-[var(--text-muted)]">
          Authentication is disabled. Configure Supabase to manage your password.
        </p>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4 max-w-sm">
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
              New password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
              className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent-primary)]"
              placeholder="••••••••"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
              Confirm new password
            </label>
            <input
              type="password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              autoComplete="new-password"
              className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent-primary)]"
              placeholder="••••••••"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[var(--accent-primary-muted)] text-[var(--accent-primary)] font-medium hover:opacity-90 disabled:opacity-50 transition"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />}
            {loading ? "Updating…" : "Update password"}
          </button>
          {result && (
            <div
              className={`flex items-start gap-2 p-3 rounded-lg text-sm ${
                result.ok
                  ? "bg-[var(--accent-emerald-muted)] text-[var(--accent-emerald)]"
                  : "bg-[var(--accent-rose-muted)] text-[var(--accent-rose)]"
              }`}
            >
              {result.ok ? (
                <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0" />
              ) : (
                <XCircle className="h-4 w-4 mt-0.5 shrink-0" />
              )}
              <span>{result.message}</span>
            </div>
          )}
        </form>
      )}
    </section>
  );
}

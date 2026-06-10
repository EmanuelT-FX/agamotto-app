"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Loader2 } from "lucide-react";

export default function ResetPasswordPage() {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sessionReady, setSessionReady] = useState<boolean | null>(null);
  const router = useRouter();

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  const authDisabled = !url || !key;

  // El callback (/auth/callback) ya intercambió el code por una sesión y nos
  // mandó acá. Verificamos que la sesión esté activa antes de mostrar el form.
  useEffect(() => {
    if (authDisabled) {
      setSessionReady(false);
      return;
    }
    const supabase = createClient();
    supabase.auth.getSession().then(({ data }) => {
      setSessionReady(!!data.session);
    });
  }, [authDisabled]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) {
      setError("La contraseña debe tener al menos 6 caracteres.");
      return;
    }
    if (password !== confirm) {
      setError("Las contraseñas no coinciden.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const supabase = createClient();
      const { error: updateError } = await supabase.auth.updateUser({
        password,
      });
      if (updateError) throw updateError;
      router.push("/");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al actualizar contraseña");
    } finally {
      setLoading(false);
    }
  };

  if (authDisabled || sessionReady === false) {
    return (
      <div className="w-full max-w-sm rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-8 text-center">
        <h1 className="text-xl font-semibold text-[var(--text-primary)] mb-2">
          Link inválido o expirado
        </h1>
        <p className="text-sm text-[var(--text-muted)] mb-6">
          El link de recuperación expiró o ya fue usado. Pedí uno nuevo.
        </p>
        <Link
          href="/forgot-password"
          className="block w-full text-center py-3 rounded-xl bg-[var(--accent-primary)] text-white font-medium hover:opacity-90 transition"
        >
          Pedir link nuevo
        </Link>
      </div>
    );
  }

  if (sessionReady === null) {
    return (
      <div className="w-full max-w-sm rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-8 text-center">
        <Loader2 className="h-6 w-6 animate-spin text-[var(--accent-primary)] mx-auto" />
      </div>
    );
  }

  return (
    <div className="w-full max-w-sm rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-8 shadow-xl">
      <div className="text-center mb-6">
        <div className="h-10 w-10 mx-auto mb-3 rounded-lg bg-[var(--accent-primary-muted)] flex items-center justify-center">
          <span className="text-[var(--accent-primary)] font-bold text-xl">A</span>
        </div>
        <h1 className="text-xl font-semibold text-[var(--text-primary)] mb-2">
          Nueva contraseña
        </h1>
        <p className="text-sm text-[var(--text-muted)]">
          Elegí una contraseña nueva para tu cuenta.
        </p>
      </div>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="password"
            className="block text-sm font-medium text-[var(--text-secondary)] mb-1"
          >
            Nueva contraseña
          </label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={6}
            autoFocus
            className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-elevated)] px-4 py-2.5 text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:border-[var(--accent-primary)] focus:outline-none focus:ring-1 focus:ring-[var(--accent-primary)]/30"
            placeholder="••••••••"
          />
        </div>
        <div>
          <label
            htmlFor="confirm"
            className="block text-sm font-medium text-[var(--text-secondary)] mb-1"
          >
            Confirmar contraseña
          </label>
          <input
            id="confirm"
            type="password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            required
            minLength={6}
            className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-elevated)] px-4 py-2.5 text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:border-[var(--accent-primary)] focus:outline-none focus:ring-1 focus:ring-[var(--accent-primary)]/30"
            placeholder="••••••••"
          />
        </div>
        {error && <p className="text-sm text-[var(--accent-rose)]">{error}</p>}
        <button
          type="submit"
          disabled={loading}
          className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-[var(--accent-primary)] text-white font-medium hover:opacity-90 disabled:opacity-50 transition"
        >
          {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : "Guardar contraseña"}
        </button>
      </form>
    </div>
  );
}

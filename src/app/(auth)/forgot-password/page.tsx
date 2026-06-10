"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";
import { Loader2 } from "lucide-react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  const authDisabled = !url || !key;
  const supabase = authDisabled ? null : createClient();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setLoading(true);
    setError(null);
    try {
      // Supabase manda el email con un link que pasa por /auth/callback (PKCE)
      // y luego redirige a /reset-password donde la sesión ya está activa.
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(
        email,
        {
          redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
        }
      );
      if (resetError) throw resetError;
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al enviar el email");
    } finally {
      setLoading(false);
    }
  };

  if (authDisabled) {
    return (
      <div className="w-full max-w-sm rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-8 text-center">
        <p className="text-[var(--text-muted)] mb-4">
          Auth no configurado. Añadí las variables de Supabase en .env.local.
        </p>
        <Link href="/login" className="text-[var(--accent-primary)] hover:underline">
          ← Volver al login
        </Link>
      </div>
    );
  }

  if (sent) {
    return (
      <div className="w-full max-w-sm rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-8">
        <div className="text-center mb-6">
          <div className="h-10 w-10 mx-auto mb-3 rounded-lg bg-[var(--accent-primary-muted)] flex items-center justify-center">
            <span className="text-[var(--accent-primary)] font-bold text-xl">A</span>
          </div>
          <h1 className="text-xl font-semibold text-[var(--text-primary)] mb-2">
            Revisá tu email
          </h1>
          <p className="text-sm text-[var(--text-muted)]">
            Si <strong className="text-[var(--text-secondary)]">{email}</strong> está
            registrado, te llegará un email con un link para resetear tu contraseña.
            El link expira en 1 hora.
          </p>
        </div>
        <Link
          href="/login"
          className="block w-full text-center py-3 rounded-xl border border-[var(--border-default)] bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition"
        >
          ← Volver al login
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full max-w-sm rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-8 shadow-xl">
      <div className="text-center mb-6">
        <Link href="/" className="inline-flex items-center gap-2">
          <div className="h-10 w-10 rounded-lg bg-[var(--accent-primary-muted)] flex items-center justify-center">
            <span className="text-[var(--accent-primary)] font-bold text-xl">A</span>
          </div>
          <span className="text-xl font-semibold text-[var(--text-primary)]">
            Agamotto
          </span>
        </Link>
      </div>
      <h1 className="text-xl font-semibold text-[var(--text-primary)] mb-2 text-center">
        Recuperar contraseña
      </h1>
      <p className="text-sm text-[var(--text-muted)] mb-6 text-center">
        Te enviamos un link a tu email para resetearla.
      </p>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="email"
            className="block text-sm font-medium text-[var(--text-secondary)] mb-1"
          >
            Email
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoFocus
            className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-elevated)] px-4 py-2.5 text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:border-[var(--accent-primary)] focus:outline-none focus:ring-1 focus:ring-[var(--accent-primary)]/30"
            placeholder="tu@institucion.edu"
          />
        </div>
        {error && <p className="text-sm text-[var(--accent-rose)]">{error}</p>}
        <button
          type="submit"
          disabled={loading}
          className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-[var(--accent-primary)] text-white font-medium hover:opacity-90 disabled:opacity-50 transition"
        >
          {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : "Enviar link"}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-[var(--text-muted)]">
        <Link href="/login" className="text-[var(--accent-primary)] hover:underline">
          ← Volver al login
        </Link>
      </p>
    </div>
  );
}

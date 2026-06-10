"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Loader2 } from "lucide-react";

/**
 * Mapea códigos de error que Supabase devuelve en el fragment de URL
 * (#error=...&error_code=...) a mensajes legibles en español.
 */
function readableHashError(hash: string): string | null {
  if (!hash || !hash.startsWith("#")) return null;
  const params = new URLSearchParams(hash.slice(1));
  const code = params.get("error_code");
  const description = params.get("error_description");
  if (!code && !description) return null;
  if (code === "otp_expired") {
    return "El link de email caducó. Pedí un link nuevo desde 'Olvidé mi contraseña' o registrate de nuevo.";
  }
  if (code === "access_denied") {
    return "Acceso denegado. Probá pedir un link nuevo.";
  }
  return description ? decodeURIComponent(description.replace(/\+/g, " ")) : code;
}

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [isSignUp, setIsSignUp] = useState(false);
  const router = useRouter();

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  const authDisabled = !url || !key;
  const supabase = authDisabled ? null : createClient();

  // Capturar errores de Supabase que vienen en el fragment de URL (otp_expired, etc.)
  // y limpiar la URL para que no quede el hash colgado.
  useEffect(() => {
    if (typeof window === "undefined") return;
    const msg = readableHashError(window.location.hash);
    if (msg) {
      setError(msg);
      window.history.replaceState(null, "", window.location.pathname);
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setLoading(true);
    setError(null);
    setInfo(null);
    try {
      if (isSignUp) {
        // Crea la cuenta. Si "Confirm email" está desactivado en Supabase
        // Dashboard, signUp devuelve session y entramos directo.
        const { data, error: signUpError } = await supabase.auth.signUp({
          email,
          password,
        });
        if (signUpError) throw signUpError;

        if (data.session) {
          router.push("/");
          router.refresh();
          return;
        }

        // Fallback: si signUp no devolvió session (confirm email aún activo),
        // probamos signin directo. Si Supabase permite login pre-confirm, entra.
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (signInError) {
          setInfo(
            "Cuenta creada, pero Supabase requiere confirmar email. Desactivá 'Confirm email' en Authentication → Providers → Email para entrar sin esperar correo."
          );
          return;
        }
        router.push("/");
        router.refresh();
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (signInError) throw signInError;
        router.push("/");
        router.refresh();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al autenticar");
    } finally {
      setLoading(false);
    }
  };

  if (authDisabled) {
    return (
      <div className="w-full max-w-sm rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-8 text-center">
        <p className="text-[var(--text-muted)] mb-4">
          Auth no configurado. Añadí NEXT_PUBLIC_SUPABASE_URL y
          NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY en .env.local.
        </p>
        <Link href="/" className="text-[var(--accent-primary)] hover:underline">
          Volver al dashboard →
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full max-w-sm rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-8 shadow-xl">
      <div className="text-center mb-8">
        <Link href="/" className="inline-flex items-center gap-2">
          <div className="h-10 w-10 rounded-lg bg-[var(--accent-primary-muted)] flex items-center justify-center">
            <span className="text-[var(--accent-primary)] font-bold text-xl">
              A
            </span>
          </div>
          <span className="text-xl font-semibold text-[var(--text-primary)]">
            Agamotto
          </span>
        </Link>
      </div>
      <h1 className="text-xl font-semibold text-[var(--text-primary)] mb-2 text-center">
        {isSignUp ? "Crear cuenta" : "Iniciar sesión"}
      </h1>
      <p className="text-sm text-[var(--text-muted)] mb-6 text-center">
        Monitoreo de tráfico con IA para instituciones educativas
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
            className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-elevated)] px-4 py-2.5 text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:border-[var(--accent-primary)] focus:outline-none focus:ring-1 focus:ring-[var(--accent-primary)]/30"
            placeholder="tu@institucion.edu"
          />
        </div>
        <div>
          <div className="flex items-center justify-between mb-1">
            <label
              htmlFor="password"
              className="block text-sm font-medium text-[var(--text-secondary)]"
            >
              Contraseña
            </label>
            {!isSignUp && (
              <Link
                href="/forgot-password"
                className="text-xs text-[var(--accent-primary)] hover:underline"
              >
                ¿Olvidaste tu contraseña?
              </Link>
            )}
          </div>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={6}
            className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-elevated)] px-4 py-2.5 text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:border-[var(--accent-primary)] focus:outline-none focus:ring-1 focus:ring-[var(--accent-primary)]/30"
            placeholder="••••••••"
          />
        </div>
        {error && (
          <p className="text-sm text-[var(--accent-rose)]">{error}</p>
        )}
        {info && (
          <p className="text-sm text-[var(--accent-primary)]">{info}</p>
        )}
        <button
          type="submit"
          disabled={loading}
          className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-[var(--accent-primary)] text-white font-medium hover:opacity-90 disabled:opacity-50 transition"
        >
          {loading ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : isSignUp ? (
            "Crear cuenta"
          ) : (
            "Entrar"
          )}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-[var(--text-muted)]">
        {isSignUp ? "¿Ya tienes cuenta?" : "¿No tienes cuenta?"}{" "}
        <button
          type="button"
          onClick={() => {
            setIsSignUp(!isSignUp);
            setError(null);
            setInfo(null);
          }}
          className="text-[var(--accent-primary)] hover:underline"
        >
          {isSignUp ? "Iniciar sesión" : "Crear cuenta"}
        </button>
      </p>
    </div>
  );
}

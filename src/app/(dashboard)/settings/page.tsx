"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  getNotificationStatus,
  sendTestNotification,
} from "@/lib/api";
import { Header } from "@/components/Header";
import { NotificationFiltersSection } from "@/components/settings/NotificationFiltersSection";
import { SitesCamerasSection } from "@/components/settings/SitesCamerasSection";
import { CheckCircle2, XCircle, Mail, Loader2 } from "lucide-react";

export default function SettingsPage() {
  const [testLoading, setTestLoading] = useState(false);
  const [testResult, setTestResult] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  const { data: status, isLoading } = useQuery({
    queryKey: ["notificationStatus"],
    queryFn: getNotificationStatus,
  });

  const handleTestNotification = async () => {
    setTestLoading(true);
    setTestResult(null);
    try {
      const res = await sendTestNotification();
      setTestResult(res);
    } catch (e) {
      setTestResult({
        ok: false,
        message: e instanceof Error ? e.message : "Error desconocido",
      });
    } finally {
      setTestLoading(false);
    }
  };

  const configured = status?.configured ?? false;

  return (
    <>
      <Header
        title="Configuración"
        subtitle="Notificaciones y preferencias"
        breadcrumbs={[{ label: "Configuración" }]}
      />
      <div className="p-6 space-y-8 max-w-3xl">
        <section className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-elevated)] p-6">
          <h2 className="text-base font-semibold text-[var(--text-primary)] flex items-center gap-2 mb-4">
            <Mail className="h-5 w-5 text-[var(--accent-primary)]" />
            Notificaciones por email
          </h2>
          <p className="text-sm text-[var(--text-secondary)] mb-4">
            Cuando un video se procesa y genera alertas (congestión, colas, etc.),
            se envía un correo al operador configurado. Usa Resend (100 emails/día gratis).
          </p>

          {isLoading ? (
            <div className="flex items-center gap-2 text-[var(--text-muted)]">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Verificando configuración…</span>
            </div>
          ) : configured ? (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-[var(--accent-emerald)]">
                <CheckCircle2 className="h-5 w-5" />
                <span className="font-medium">Configurado</span>
              </div>
              <p className="text-xs text-[var(--text-muted)]">
                RESEND_API_KEY y ALERT_NOTIFICATION_EMAIL están definidos en el backend.
              </p>
              <button
                onClick={handleTestNotification}
                disabled={testLoading}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[var(--accent-primary-muted)] text-[var(--accent-primary)] font-medium hover:opacity-90 disabled:opacity-50 transition"
              >
                {testLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Mail className="h-4 w-4" />
                )}
                {testLoading ? "Enviando…" : "Enviar correo de prueba"}
              </button>
              {testResult && (
                <div
                  className={`flex items-start gap-2 p-3 rounded-lg text-sm ${
                    testResult.ok
                      ? "bg-[var(--accent-emerald-muted)] text-[var(--accent-emerald)]"
                      : "bg-[var(--accent-rose-muted)] text-[var(--accent-rose)]"
                  }`}
                >
                  {testResult.ok ? (
                    <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0" />
                  ) : (
                    <XCircle className="h-4 w-4 mt-0.5 shrink-0" />
                  )}
                  <span>{testResult.message}</span>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-[var(--text-muted)]">
                <XCircle className="h-5 w-5" />
                <span className="font-medium">No configurado</span>
              </div>
              <p className="text-sm text-[var(--text-secondary)]">
                Para activar las notificaciones, añade estas variables en el archivo{" "}
                <code className="bg-[var(--bg-muted)] px-1.5 py-0.5 rounded text-xs">
                  agamotto-api/.env
                </code>
                :
              </p>
              <pre className="p-4 rounded-lg bg-[var(--bg-muted)] text-xs text-[var(--text-secondary)] overflow-x-auto">
{`RESEND_API_KEY=re_xxxxx    # API key de resend.com
ALERT_NOTIFICATION_EMAIL=tu@institucion.edu`}
              </pre>
              <p className="text-xs text-[var(--text-muted)]">
                Obtén tu API key en{" "}
                <a
                  href="https://resend.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[var(--accent-primary)] hover:underline"
                >
                  resend.com
                </a>
                . Reinicia el servidor de la API después de modificar el .env.
              </p>
            </div>
          )}
        </section>

        <NotificationFiltersSection />

        <SitesCamerasSection />
      </div>
    </>
  );
}

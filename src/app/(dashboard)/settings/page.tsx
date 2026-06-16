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
import { ChangePasswordSection } from "@/components/settings/ChangePasswordSection";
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
        message: e instanceof Error ? e.message : "Unknown error",
      });
    } finally {
      setTestLoading(false);
    }
  };

  const configured = status?.configured ?? false;

  return (
    <>
      <Header
        title="Settings"
        subtitle="Notifications and preferences"
        breadcrumbs={[{ label: "Settings" }]}
      />
      <div className="p-6 space-y-8 max-w-3xl mx-auto">
        <section className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-elevated)] p-6">
          <h2 className="text-base font-semibold text-[var(--text-primary)] flex items-center gap-2 mb-4">
            <Mail className="h-5 w-5 text-[var(--accent-primary)]" />
            Email notifications
          </h2>
          <p className="text-sm text-[var(--text-secondary)] mb-4">
            When a video is processed and generates alerts (congestion, queues, etc.),
            an email is sent to the configured operator. Uses Resend (100 emails/day free).
          </p>

          {isLoading ? (
            <div className="flex items-center gap-2 text-[var(--text-muted)]">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Checking configuration…</span>
            </div>
          ) : configured ? (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-[var(--accent-emerald)]">
                <CheckCircle2 className="h-5 w-5" />
                <span className="font-medium">Configured</span>
              </div>
              <p className="text-xs text-[var(--text-muted)]">
                RESEND_API_KEY and ALERT_NOTIFICATION_EMAIL are defined in the backend.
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
                {testLoading ? "Sending…" : "Send test email"}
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
                <span className="font-medium">Not configured</span>
              </div>
              <p className="text-sm text-[var(--text-secondary)]">
                To enable notifications, add these variables to the{" "}
                <code className="bg-[var(--bg-muted)] px-1.5 py-0.5 rounded text-xs">
                  agamotto-api/.env
                </code>
                {" "}file:
              </p>
              <pre className="p-4 rounded-lg bg-[var(--bg-muted)] text-xs text-[var(--text-secondary)] overflow-x-auto">
{`RESEND_API_KEY=re_xxxxx    # API key from resend.com
ALERT_NOTIFICATION_EMAIL=you@institution.edu`}
              </pre>
              <p className="text-xs text-[var(--text-muted)]">
                Get your API key at{" "}
                <a
                  href="https://resend.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[var(--accent-primary)] hover:underline"
                >
                  resend.com
                </a>
                . Restart the API server after modifying .env.
              </p>
            </div>
          )}
        </section>

        <NotificationFiltersSection />

        <SitesCamerasSection />

        <ChangePasswordSection />
      </div>
    </>
  );
}

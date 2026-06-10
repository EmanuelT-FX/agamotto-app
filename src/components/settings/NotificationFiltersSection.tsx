"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getNotificationFilters,
  updateNotificationFilters,
  getSites,
  getCameras,
  getAlertsDashboard,
  type NotificationFilters,
} from "@/lib/api";
import { Filter, Loader2 } from "lucide-react";

export function NotificationFiltersSection() {
  const queryClient = useQueryClient();
  const [saving, setSaving] = useState(false);

  const { data: filters, isLoading } = useQuery({
    queryKey: ["notificationFilters"],
    queryFn: getNotificationFilters,
  });

  const { data: sites = [] } = useQuery({ queryKey: ["sites"], queryFn: getSites });
  const { data: cameras = [] } = useQuery({ queryKey: ["cameras"], queryFn: () => getCameras() });
  const { data: alertsSample = [] } = useQuery({
    queryKey: ["alertsSample"],
    queryFn: () => getAlertsDashboard({ limit: 50 }),
  });

  const uniqueTypes = Array.from(new Set(alertsSample.map((a) => a.type).filter(Boolean))) as string[];

  const mutation = useMutation({
    mutationFn: updateNotificationFilters,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notificationFilters"] });
      setSaving(false);
    },
    onSettled: () => setSaving(false),
  });

  const toggleSite = (siteId: string) => {
    const list = filters?.filter_site_ids ?? [];
    const next = list.includes(siteId) ? list.filter((x) => x !== siteId) : [...list, siteId];
    setSaving(true);
    mutation.mutate({ filter_site_ids: next });
  };

  const toggleCamera = (cameraId: string) => {
    const list = filters?.filter_camera_ids ?? [];
    const next = list.includes(cameraId) ? list.filter((x) => x !== cameraId) : [...list, cameraId];
    setSaving(true);
    mutation.mutate({ filter_camera_ids: next });
  };

  const toggleType = (type: string) => {
    const list = filters?.filter_alert_types ?? [];
    const next = list.includes(type) ? list.filter((x) => x !== type) : [...list, type];
    setSaving(true);
    mutation.mutate({ filter_alert_types: next });
  };

  const setEnabled = (enabled: boolean) => {
    setSaving(true);
    mutation.mutate({ enabled });
  };

  if (isLoading || !filters) return null;

  const siteIds = filters.filter_site_ids ?? [];
  const cameraIds = filters.filter_camera_ids ?? [];
  const typeIds = filters.filter_alert_types ?? [];

  return (
    <section className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-elevated)] p-6">
      <h2 className="text-base font-semibold text-[var(--text-primary)] flex items-center gap-2 mb-4">
        <Filter className="h-5 w-5 text-[var(--accent-primary)]" />
        Filtros de notificaciones
      </h2>
      <p className="text-sm text-[var(--text-secondary)] mb-4">
        Elige para qué sitios, cámaras y tipos de alerta enviar email. Si no seleccionas ninguno, se notifica todo.
      </p>

      <div className="space-y-4">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={filters.enabled}
            onChange={(e) => setEnabled(e.target.checked)}
            className="rounded border-[var(--border-default)]"
          />
          <span className="text-sm">Notificaciones activadas</span>
        </label>

        <div>
          <p className="text-xs font-medium text-[var(--text-muted)] mb-2">Solo estos sitios (vacío = todos)</p>
          <div className="flex flex-wrap gap-2">
            {sites.map((s) => (
              <button
                key={s.id}
                onClick={() => toggleSite(s.id)}
                className={`px-2 py-1 rounded text-xs transition ${
                  siteIds.includes(s.id)
                    ? "bg-[var(--accent-primary-muted)] text-[var(--accent-primary)]"
                    : "bg-[var(--bg-muted)] text-[var(--text-muted)]"
                }`}
              >
                {s.name}
              </button>
            ))}
            {sites.length === 0 && (
              <span className="text-xs text-[var(--text-muted)]">Sin sitios configurados</span>
            )}
          </div>
        </div>

        <div>
          <p className="text-xs font-medium text-[var(--text-muted)] mb-2">Solo estas cámaras (vacío = todas)</p>
          <div className="flex flex-wrap gap-2">
            {cameras.map((c) => (
              <button
                key={c.id}
                onClick={() => toggleCamera(c.id)}
                className={`px-2 py-1 rounded text-xs transition ${
                  cameraIds.includes(c.id)
                    ? "bg-[var(--accent-primary-muted)] text-[var(--accent-primary)]"
                    : "bg-[var(--bg-muted)] text-[var(--text-muted)]"
                }`}
              >
                {c.name}
              </button>
            ))}
            {cameras.length === 0 && (
              <span className="text-xs text-[var(--text-muted)]">Sin cámaras configuradas</span>
            )}
          </div>
        </div>

        <div>
          <p className="text-xs font-medium text-[var(--text-muted)] mb-2">Solo estos tipos de alerta (vacío = todos)</p>
          <div className="flex flex-wrap gap-2">
            {uniqueTypes.length > 0 ? (
              uniqueTypes.map((t) => (
                <button
                  key={t}
                  onClick={() => toggleType(t)}
                  className={`px-2 py-1 rounded text-xs transition ${
                    typeIds.includes(t)
                      ? "bg-[var(--accent-primary-muted)] text-[var(--accent-primary)]"
                      : "bg-[var(--bg-muted)] text-[var(--text-muted)]"
                  }`}
                >
                  {t}
                </button>
              ))
            ) : (
              <span className="text-xs text-[var(--text-muted)]">Aún no hay alertas. Los tipos aparecerán aquí.</span>
            )}
          </div>
        </div>

        {saving && (
          <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
            <Loader2 className="h-3 w-3 animate-spin" />
            Guardando…
          </div>
        )}
      </div>
    </section>
  );
}

import { fetchApi } from "./client";

export interface NotificationStatus {
  configured: boolean;
}

export async function getNotificationStatus(): Promise<NotificationStatus> {
  return fetchApi<NotificationStatus>("/api/v1/settings/notifications");
}

export async function sendTestNotification(): Promise<{ ok: boolean; message: string }> {
  return fetchApi<{ ok: boolean; message: string }>("/api/v1/settings/notifications/test", {
    method: "POST",
  });
}

export interface NotificationFilters {
  enabled: boolean;
  filter_site_ids: string[];
  filter_camera_ids: string[];
  filter_alert_types: string[];
}

export async function getNotificationFilters(): Promise<NotificationFilters> {
  return fetchApi<NotificationFilters>("/api/v1/settings/notifications/filters");
}

export async function updateNotificationFilters(filters: Partial<NotificationFilters>): Promise<NotificationFilters> {
  return fetchApi<NotificationFilters>("/api/v1/settings/notifications/filters", {
    method: "PATCH",
    body: JSON.stringify(filters),
  });
}


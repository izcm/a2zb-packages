import { fetchJSON } from "@a2zb/lib";

import type { Notification } from "../types.js";

export const DEFAULT_NOTIFICATIONS_URL = "/api/notifications";

// the app's route must return the notifications for every `?id=…` given
export async function getNotifications(
  notificationIds: string[],
  url: string = DEFAULT_NOTIFICATIONS_URL,
): Promise<Notification[]> {
  const params = new URLSearchParams();
  notificationIds.forEach((id) => params.append("id", id));

  const res = await fetchJSON<Notification[]>(`${url}?${params.toString()}`);

  if (!res.ok) throw new Error(res.error);
  return res.data;
}

import type { NotificationPort } from "./port.js";

// plain functions, no HTTP — each app calls these from its own routes
export function makeNotificationReads<TChannel extends string>(
  notifications: Pick<NotificationPort<TChannel>, "findByKeys">,
) {
  async function getNotificationsByIds(ids: string[]) {
    if (ids.length === 0) return [];

    return notifications.findByKeys(ids);
  }

  return { getNotificationsByIds };
}

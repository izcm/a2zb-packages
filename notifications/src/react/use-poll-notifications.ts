import { useQuery } from "@tanstack/react-query";

import { DEFAULT_NOTIFICATIONS_URL, getNotifications } from "./queries.js";

export type NotificationsUrlOptions = { url?: string };

// asks again every second while any notification is still "queued"
export function usePollNotifications(
  notificationIds: string[],
  { url = DEFAULT_NOTIFICATIONS_URL }: NotificationsUrlOptions = {},
) {
  return useQuery({
    queryKey: ["notifications", url, notificationIds],
    queryFn: () => getNotifications(notificationIds, url),
    enabled: notificationIds.length > 0,
    refetchInterval: (query) =>
      query.state.data?.some((n) => n.status === "queued") ? 1000 : false,
  });
}

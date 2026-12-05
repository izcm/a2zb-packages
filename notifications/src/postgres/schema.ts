import { pgEnum, pgTable, text } from "drizzle-orm/pg-core";

import { timestampColumns } from "@a2zb/postgres";

import { notificationStatuses } from "../types.js";

// The app calls this in its own schema file and exports all three results,
// because drizzle-kit only finds tables and enums exported from the app's
// schema files.
export function makeNotificationsTable<TChannel extends string>({
  channels,
}: {
  channels: readonly [TChannel, ...TChannel[]];
}) {
  const notificationStatusEnum = pgEnum(
    "notification_status",
    notificationStatuses,
  );

  const channelEnum = pgEnum("message_channel", channels);

  const notificationsTable = pgTable("notifications", {
    id: text("id").primaryKey(),
    to: text("to").notNull(),
    channel: channelEnum().notNull(),
    status: notificationStatusEnum().notNull(),
    providerId: text("provider_id"),
    error: text("error"),
    // subjectType + subjectId = what this notification is about (eg. "eu-inspection" + its id).
    // NOTE TO SELF: use these instead of a link table per resource (like eu_inspection_notifications).
    // Simpler, one table, works for any resource. Don't forget, just use this :)
    subjectType: text("subject_type"),
    subjectId: text("subject_id"),
    ...timestampColumns,
  });

  return { notificationsTable, notificationStatusEnum, channelEnum };
}

export type NotificationsTable<TChannel extends string = string> = ReturnType<
  typeof makeNotificationsTable<TChannel>
>["notificationsTable"];

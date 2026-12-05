import { eq } from "drizzle-orm";

import { makeReadRepo } from "@a2zb/postgres";

import type { NewNotification, Notification } from "../types.js";
import type { NotificationPort } from "../server/port.js";
import type { NotificationsTable } from "./schema.js";

// the same db type @a2zb/postgres works with
type Db = Parameters<typeof makeReadRepo>[0];

export function makeNotificationRepo<TChannel extends string>(
  db: Db,
  table: NotificationsTable<TChannel>,
): NotificationPort<TChannel> {
  type NotificationRow = typeof table.$inferSelect;

  const toNotification = (row: NotificationRow): Notification<TChannel> => ({
    id: row.id,
    to: row.to,
    channel: row.channel,
    status: row.status,
    providerId: row.providerId ?? undefined,
    error: row.error ?? undefined,
    subjectType: row.subjectType ?? undefined,
    subjectId: row.subjectId ?? undefined,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  });

  const readRepo = makeReadRepo(
    db,
    table,
    (t, key: string) => eq(t.id, key),
    "id",
    toNotification,
  );

  return {
    ...readRepo,

    save: async function (
      notification: NewNotification<TChannel>,
    ): Promise<{ id: string }> {
      await db.insert(table).values({
        id: notification.id,
        to: notification.to,
        channel: notification.channel,
        subjectType: notification.subjectType,
        subjectId: notification.subjectId,
        status: "queued",
      });

      return { id: notification.id };
    },

    saveBatch: async function (
      batch: NewNotification<TChannel>[],
    ): Promise<{ ids: string[] }> {
      if (batch.length === 0) return { ids: [] };

      await db.insert(table).values(
        batch.map((notification) => ({
          id: notification.id,
          to: notification.to,
          channel: notification.channel,
          subjectType: notification.subjectType,
          subjectId: notification.subjectId,
          status: "queued" as const,
        })),
      );

      return { ids: batch.map((notification) => notification.id) };
    },

    update: async function (
      id: string,
      fields: Partial<Notification<TChannel>>,
    ): Promise<void> {
      await db
        .update(table)
        .set({ ...fields, updatedAt: new Date() })
        .where(eq(table.id, id));
    },
  };
}

import type { ByKey, Countable, Pageable } from "@a2zb/types";

import type { NewNotification, Notification } from "../types.js";

// what the notification storage must do — keyed by notification id
export interface NotificationPort<TChannel extends string = string>
  extends ByKey<Notification<TChannel>, string>,
    Pageable<Notification<TChannel>>,
    Countable {
  /** Insert a new notification record. Returns its id. */
  save(notification: NewNotification<TChannel>): Promise<{ id: string }>;

  /** Insert many at once. Returns their ids, in input order. */
  saveBatch(batch: NewNotification<TChannel>[]): Promise<{ ids: string[] }>;

  /** Patch a notification by id (e.g. mark sent/failed). */
  update(id: string, fields: Partial<Notification<TChannel>>): Promise<void>;
}

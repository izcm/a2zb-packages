import type { GenerateId } from "@a2zb/node";

import type { MessageRequest, NewNotification } from "../types.js";
import type { NotificationPort } from "./port.js";

// sends one message on one channel; throws if sending fails
export type Sender<TChannel extends string> = (
  req: MessageRequest<TChannel>,
) => Promise<void>;

type Deps<TChannel extends string> = {
  notifications: Pick<NotificationPort<TChannel>, "saveBatch" | "update">;
  // runs the callback after the response is sent (eg. Next's `after`)
  later: (cb: () => void) => void;
  generateId: GenerateId;
  // one send function per channel, eg. { email: sendEmail }
  senders: Record<TChannel, Sender<TChannel>>;
  // demo-only: stored as `to` instead of the real recipient when
  // `overrideTo` is used. If not set, the real recipient is stored.
  demoPlaceholderTo?: string;
};

export const makeNotificationActions = <TChannel extends string>({
  notifications,
  later,
  generateId,
  senders,
  demoPlaceholderTo,
}: Deps<TChannel>) => {
  // overrideTo: demo-only — where the message actually goes if set. Never
  // stored (queued below keeps the real recipient, or demoPlaceholderTo),
  // only used when sendMessages actually sends it.
  async function ingestNotificationRequests(
    requests: MessageRequest<TChannel>[],
    overrideTo?: string,
  ) {
    const queued: NewNotification<TChannel>[] = requests.map((req) => ({
      id: generateId(),
      to: overrideTo ? (demoPlaceholderTo ?? req.to) : req.to,
      channel: req.channel,
    }));

    if (queued.length === 0) return [];

    // ids are generated up front, so matching records back never depends
    // on the DB returning rows in insert order.
    await notifications.saveBatch(queued);

    const requestsWithId = requests.map((req, i) => ({
      ...req,
      to: overrideTo ?? req.to,
      // `queued` is built 1:1 from `requests` above, so this index always exists.
      id: queued[i]!.id,
    }));

    later(() => sendMessages(requestsWithId));

    return queued;
  }

  async function sendMessages(
    requests: (MessageRequest<TChannel> & { id: string })[],
  ) {
    await Promise.all(
      requests.map(async ({ id, ...req }) => {
        try {
          await senders[req.channel](req);
          await notifications.update(id, { status: "sent" });
        } catch (err) {
          await notifications.update(id, {
            status: "failed",
            error: err instanceof Error ? err.message : String(err),
          });
        }
      }),
    );
  }

  return { ingestNotificationRequests, sendMessages };
};

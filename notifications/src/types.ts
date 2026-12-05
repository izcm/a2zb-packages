export const notificationStatuses = ["queued", "sent", "failed"] as const;

export type NotificationStatus = (typeof notificationStatuses)[number];

// TChannel = the app's own channel names (eg. "email"), so TypeScript can
// check them. Defaults to plain string.
export type Notification<TChannel extends string = string> = {
  id: string;
  to: string;
  channel: TChannel;
  status: NotificationStatus;
  providerId?: string;
  error?: string;
  // subjectType + subjectId = what this notification is about (eg. "eu-inspection" + its id).
  // NOTE TO SELF: use these instead of a link table per resource (like eu_inspection_notifications).
  // Simpler, one table, works for any resource. Don't forget, just use this :)
  subjectType?: string;
  subjectId?: string;
  createdAt: Date;
  updatedAt: Date;
};

export type NewNotification<TChannel extends string = string> = {
  id: string;
  to: string;
  channel: TChannel;
  subjectType?: string;
  subjectId?: string;
};

// one message to send. `subject` here is the email subject line, not the
// subjectType/subjectId above.
export type MessageRequest<TChannel extends string = string> = {
  to: string;
  channel: TChannel;
  subject: string;
  text: string;
  html?: string;
};

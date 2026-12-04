import nodemailer from "nodemailer";

export type EmailConfig = {
  host: string;
  user: string;
  pass: string;
  from: string; // eg. `My App <noreply@example.com>`
  port?: number;
  secure?: boolean;
};

export type EmailMessage = {
  to: string;
  subject: string;
  text: string;
  html?: string;
};

// `getConfig` is called on first send, not at import — a missing config
// fails the send (catchable upstream) instead of crashing every module that
// imports the sender.
export function makeEmailSender(getConfig: () => EmailConfig) {
  let sender: { transport: nodemailer.Transporter; from: string } | undefined;

  function getSender() {
    if (!sender) {
      const config = getConfig();
      sender = {
        from: config.from,
        transport: nodemailer.createTransport({
          host: config.host,
          port: config.port ?? 465,
          secure: config.secure ?? true,
          auth: {
            user: config.user,
            pass: config.pass,
          },
        }),
      };
    }
    return sender;
  }

  return async function sendEmail({ to, subject, text, html }: EmailMessage) {
    const { transport, from } = getSender();
    await transport.sendMail({ from, to, subject, text, html });
  };
}

import nodemailer from "nodemailer";

export function getTransport() {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || 587);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!host || !user || !pass) {
    // Fallback to a stub transport that logs emails
    return nodemailer.createTransport({
      streamTransport: true,
      newline: "unix",
      buffer: true,
    });
  }

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });
}

export async function sendFriendlyNotification(to: string, subject: string, html: string) {
  const transport = getTransport();
  const info = await transport.sendMail({ from: "BetterVoting <no-reply@bettervoting>", to, subject, html });
  if ("message" in info) {
    // stream transport returns message buffer
    console.log("Email stub:\n", (info as any).message.toString());
  }
  return info;
}
